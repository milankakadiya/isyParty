import { likes } from "@src/models/likes";
import { pushNotification } from "@src/models/pushNotification";
import { quotes } from "@src/models/quotes";
import { reviews } from "@src/models/reviews";
import { room } from "@src/models/room";
import { service } from "@src/models/service";
import { serviceLikes } from "@src/models/serviceLikes";
import { user } from "@src/models/user";
import { vendorBoost } from "@src/models/vendorBoosts";
import { vendorProfile } from "@src/models/vendorProfile";
import { vendorSubscription } from "@src/models/vendorSubscriptions";
import { virtualCard } from "@src/models/virtualCard";
import { virtualCardCategories } from "@src/models/virtualCardCategories";
import FirebasService from "@src/utils/pushNotification";
import { resolveServiceLimit } from "@src/utils/subscriptionLimit";
import { sendEmail } from "@src/utils/sendEmail";
import axios from "axios";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Op, Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import jwkToPem from "jwk-to-pem";
import { OAuth2Client } from "google-auth-library";
import { v4 as uuidV4 } from 'uuid';

export class UserService {
  public createAccount = async (data: any): Promise<any> => {
    const { email, password, confirmPassword } = data;
    const isUserExist: any = await user.findOne({ where: { email } });
    if (isUserExist) {
      throw new Error("Email already exists.");
    }

    if (password != confirmPassword) {
      throw new Error("Password and Confirm password field should be same.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const OTP = generateOTP();

    const isEmailSend: any = await sendEmail({
      from: String(process.env.EMAIL),
      to: email,
      subject: "Benvenuto su IsyParty! Ecco il tuo codice di verifica",
      html: getOTPEmailHtml(OTP)
    });

    if (!isEmailSend) {
      throw new Error("Error while sending mail.");
    }

    const userObj = {
      ...data,
      password: hashedPassword,
      OTP,
      otpCreatedAt: new Date(),
      statusId: 1,
    };

    let response: any = await user.create(userObj);
    const res = {
      id: response?.id,
      email: response?.email,
      emailVerified: response?.emailVerified,
      isActive: response?.isActive,
    };
    return res;
  };

  public loginWithSocialAccount = async (data: any): Promise<any> => {
    const { loginType, fullName, identityToken } = data;

    if (!loginType || !["google", "apple"].includes(loginType)) {
      throw new Error("Invalid login type.");
    }

    if (!identityToken) {
      throw new Error("Identity Token not found.");
    }

    const { email, socialId } = loginType === 'apple' ? await this.handleAppleLogin(identityToken) : await this.handleGoogleLogin(identityToken);

    let existingUser = await user.findOne({ where: { email } });

    if (!existingUser) {
      existingUser = await user.create({
        email,
        socialId,
        loginType,
        fullName,
        statusId: 1,
        emailVerified: true,
      })
    }

    if (existingUser?.socialId !== socialId && existingUser?.loginType !== loginType) throw new Error("Invalid login attempt. You might have used other login method please try with that.")

    if (["suspend", "reject", "deleted"].includes(existingUser?.statusName || "")) throw new Error("Your account is suspended or inactivated please contact support.")

    const token = jwt.sign({ id: existingUser.id }, process.env.SECRET_KEY ?? "", { expiresIn: "20D" })
    return {
      id: existingUser.id,
      email: existingUser.email,
      fullName: existingUser.fullName,
      emailVerified: existingUser.emailVerified ? 1 : 0,
      roleId: existingUser.roleId,
      loginType: existingUser.loginType,
      phone: existingUser.phone,
      token
    }
  };

  private handleAppleLogin = async (idToken: string) => {
    try {
      const decodedToken: any = jwt.decode(idToken, { complete: true });
      if (!decodedToken) throw new Error("Invalid Apple token");

      const { data: appleKeysResponse } = await axios.get("https://appleid.apple.com/auth/keys");

      const key = appleKeysResponse.keys.find((k: any) => k.kid === decodedToken.header.kid);
      if (!key) throw new Error("Something went wrong while authentication, Please try again.");

      const pem = jwkToPem(key);
      const verifiedToken: any = jwt.verify(idToken, pem, { algorithms: ["RS256"] });
      if (!verifiedToken?.sub) throw new Error("Something went wrong while authentication, Please try again.");

      return {
        email: verifiedToken?.email,
        socialId: verifiedToken.sub,
      }
    } catch (error: any) {
      console.error("Apple Auth Error:", error.response?.data || error.message);
      throw new Error(error?.response?.data || error?.message || error);
    }
  }

  private handleGoogleLogin = async (idToken: string) => {
    try {
      const client = new OAuth2Client()

      const ticket = await client.verifyIdToken({ idToken })
      const payload = ticket.getPayload()
      if (!payload) throw new Error("Something went wrong while authentication, Please try again.")

      return {
        email: payload?.email,
        socialId: payload.sub,
      }
    } catch (error: any) {
      console.error("Google Auth Error:", error);
      throw new Error("Something went wrong while login with google. Please try again.");
    }
  }

  public updateUserBasicDetails = async (data: any, userData: any): Promise<any> => {
    const { fullName, phone } = data
    const { id } = userData

    const updateFields: any = { phone };
    if (fullName) updateFields.fullName = fullName;

    await user.update(
      updateFields,
      { where: { id } }
    );

    const userInfo = await user.findOne({
      where: { id },
      attributes: ['id', 'fullName', 'email', 'phone', 'roleId', 'emailVerified', 'loginType'],
      raw: true
    });
    const response: any = { ...userInfo }
    if (!userInfo) throw new Error('User not found.')
    response['token'] = userInfo ? jwt.sign({ id: userInfo.id }, process.env.SECRET_KEY ?? "", { expiresIn: "20D" }) : null

    return response;
  };

  public resendOtp = async (data: any): Promise<any> => {
    const { userId, atLogin } = data;
    let usersObj: any;

    let userExist: any = await user.findOne({
      where: { id: userId },
    });

    if (!userExist) {
      throw new Error("User not found. Please check your data and try again.");
    }

    if (
      isWithinTimeLimit(
        atLogin ? userExist.otpCreatedAt : userExist.forgotPassOtpCreatedAt,
        2
      )
    ) {
      const remainingTime = await calculateRemainingTime(
        atLogin ? userExist.otpCreatedAt : userExist.forgotPassOtpCreatedAt,
        2
      );
      throw new Error(`Try Again after ${remainingTime}`);
    }

    let emailWelcome = "Benvenuto su IsyParty! Ecco il tuo codice di verifica";
    let forgotPassWelcome = "isyparty: Reset your Password.";
    let emailMessage =
      "Thank you for signing up with our app! To verify your email address and activate your account, please use this OTP:";
    let forgotPassMessage = "To reset your password, please use this OTP:";

    const OTP = generateOTP();
    const emailContent: any = {
      from: String(process.env.EMAIL),
      to: userExist.email,
      subject: `${atLogin ? emailWelcome : forgotPassWelcome}`,
    }
    if (atLogin) {
      emailContent['html'] = getOTPEmailHtml(OTP)
    } else {
      emailContent['text'] = `Hi,

        ${forgotPassMessage}
  
        ${OTP}
    
        Sincerely,
  
        The isyparty Team`
    }
    const isEmailSend: any = await sendEmail(emailContent);

    if (!isEmailSend) {
      throw new Error("Error while sending mail.");
    }

    if (atLogin) {
      usersObj = {
        OTP: OTP,
        isOtpUsed: false,
        otpCreatedAt: new Date(),
      };
    } else {
      usersObj = {
        forgotPassOTP: OTP,
        isForgotPassOtpUsed: false,
        forgotPassOtpCreatedAt: new Date(),
      };
    }

    const userResponse: any = await user.update(
      { ...usersObj, updatedAt: new Date() },
      {
        where: {
          id: userId,
        },
      }
    );

    return {
      id: userExist.id,
      //   roleId: userExist.roleId,
      email: userExist.email,
    };
  };

  public validateOtp = async (data: any): Promise<any> => {
    const { userId, OTP, atLogin } = data;
    let userExist: any;
    let userResponse: any;
    let token: any;
    let response: any;
    const secret = process.env.SECRET_KEY as string;

    userExist = await user.findOne({
      where: { id: userId },
    });

    if (!userExist) {
      throw new Error("User not found. Please check your data and try again.");
    }

    if (atLogin) {
      const isOTPValid =
        OTP === userExist.OTP &&
        isWithinTimeLimit(userExist.otpCreatedAt, 2) &&
        !userExist.isOtpUsed;
      if (!isOTPValid) {
        throw new Error("OTP is invalid or expired.");
      }

      var usersObj: any = {
        emailVerified: true,
        isOtpUsed: true,
      };
    } else {
      const isOTPValid =
        OTP === userExist.forgotPassOTP &&
        isWithinTimeLimit(userExist.forgotPassOtpCreatedAt, 10) &&
        !userExist.isForgotPassOtpUsed;
      if (!isOTPValid) {
        throw new Error("OTP is invalid or expired.");
      }

      var usersObj: any = {
        isForgotPassOtpUsed: true,
      };
    }

    token = jwt.sign(
      {
        id: userExist.id,
      },
      secret,
      { expiresIn: "20D" }
    );

    await user.update(
      { ...usersObj, updatedAt: new Date() },
      { where: { id: userId } }
    );

    userResponse = await user.findOne({
      where: { id: userId },
      attributes: ["id", "email", "emailVerified", "roleId"],
      raw: true,
    });

    response = {
      ...userResponse,
      token: token,
    };

    return response;
  };

  public forgotPassword = async (data: any): Promise<any> => {
    const { email } = data;
    let userUpdateResponse: any;
    const userData: any = await user.findOne({ where: { email }, raw: true });
    if (!userData) {
      throw new Error("User not found. Please check your data and try again.");
    }

    const OTP = generateOTP();
    const isEmailSend: any = await sendEmail({
      from: String(process.env.EMAIL),
      to: email,
      subject: "IsyParty: Reimposta la tua password.",
      html: `
      <!DOCTYPE html>
      <html>
        <body>
          <p>Ciao,</p>
          <p>Per reimpostare la password, utilizza questo OTP:</p>
          <p style="font-size: 20px; font-weight: bold;">
            ${OTP}
          </p>
          <p>👉 Il codice è valido per 10 minuti. Se non hai richiesto la, puoi ignorare questo messaggio.</p>
          <p>Hai bisogno di aiuto? Il nostro team è sempre a disposizione.</p>
          <p>A presto,<br /><strong>Il team di IsyParty</strong></p>
        </body>
      </html>
      `
    });

    if (!isEmailSend) {
      throw new Error("Error while sending mail.");
    }

    userUpdateResponse = await user.update(
      {
        forgotPassOTP: Number(OTP),
        isForgotPassOtpUsed: false,
        forgotPassOtpCreatedAt: new Date(),
        updatedAt: new Date(),
      },
      {
        where: {
          id: userData.id,
        },
      }
    );

    if (!userUpdateResponse) {
      throw new Error("Error while updating model.");
    }

    return { id: userData.id, email: userData.email, roleId: userData.roleId };
  };

  public changePassword = async (userId: number, data: any): Promise<any> => {
    const { password, confirmPassword } = data;
    const userData: any = await user.findByPk(userId);

    if (!userData) {
      throw new Error("User not found. Please check your data and try again.");
    }

    if (password != confirmPassword) {
      throw new Error("Password and Confirm password field must be same.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userUpdate = await user.update(
      { password: hashedPassword, updatedAt: new Date() },
      { where: { id: userId } }
    );
    if (!userUpdate) {
      throw new Error("Error while updating password.");
    }
    return { success: true };
  };

  public updatePassword = async (data: any): Promise<any> => {
    const { id, password, newPassword } = data;

    const userData = await user.findByPk(id);
    if (!userData) {
      throw new Error("User not found. Please check your data and try again.");
    }

    if (!(await bcrypt.compare(password, userData.password))) {
      throw new Error("Current password is incorrect.");
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    const [userUpdate] = await user.update(
      { password: newHashedPassword, updatedAt: new Date() },
      { where: { id } }
    );

    if (!userUpdate) {
      throw new Error("Error while updating password.");
    }

    return;
  };

  public getAllUsers = async (data: any): Promise<any> => {
    const { roleId, filter } = data;

    const whereClause: any = {
      roleId,
    };

    if (filter) {
      whereClause[Op.or] = [
        { fullName: { [Op.like]: `%${filter}%` } },
        { email: { [Op.like]: `%${filter}%` } },
        { phone: { [Op.like]: `%${filter}%` } },
        { address: { [Op.like]: `%${filter}%` } },
      ];
    }

    const currentISODate = new Date()
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    const User = await user.findAndCountAll({
      where: whereClause,
      attributes: [
        "id",
        "fullName",
        "email",
        "phone",
        "address",
        "profile",
        "statusId",
        "createdAt",
        [
          Sequelize.literal(
            `(SELECT business 
          FROM vendorProfile AS vp 
          WHERE vp.userId = user.id AND vp.deletedAt IS NULL LIMIT 1)`
          ),
          "businessName"
        ],
        [
          Sequelize.literal(
            `(SELECT id FROM vendorSubscriptions as vs WHERE vs.userId=user.id AND vs.expiryDate > '${currentISODate}' ORDER BY vs.createdAt DESC LIMIT 1)`
          ),
          "subscriptionId",
        ],
        [
          Sequelize.literal(
            `(SELECT expiryDate FROM vendorSubscriptions as vs WHERE vs.userId=user.id AND vs.expiryDate > '${currentISODate}' ORDER BY vs.createdAt DESC LIMIT 1)`
          ),
          "subscriptionExpiryDate",
        ],
      ],
      order: [['createdAt', "DESC"]]
    });

    if (User.count === 0) {
      throw new Error("Users don't exist");
    }

    return User;
  };

  public getUserDetailsById = async (data: any): Promise<any> => {
    const { userId, roleId } = data;
    let roundedOverallRating: any = 0;
    let roundedProfessionalismRating: any = 0;
    let roundedWorkOnTimeRating: any = 0;
    let roundedCommunicationRating: any = 0;
    let reviewRes: any = null;

    const attributes = [
      "id",
      "fullName",
      "email",
      "phone",
      "address",
      "profile",
      "statusId",
    ];

    const userDetails = await user.findByPk(userId, {
      attributes,
    });

    if (!userDetails) {
      throw new Error("Error fetching details!");
    }

    const vendorProfileDetail = await vendorProfile.findOne({
      where: { userId },
      attributes: {
        include: [
          [
            Sequelize.literal(
              `(SELECT name FROM cities as ct WHERE ct.id = vendorProfile.city AND ct.isActive = true)`
            ),
            "city",
          ],
        ]
      }
    });

    const quotesDetail = await quotes.findAndCountAll({
      where: {
        [Op.or]: [
          { customerId: userId },
          { vendorId: userId },
        ]
      },
      include: [
        {
          as: "customer",
          model: user,
          attributes: ["id", "profile", "fullName"]
        },
        {
          as: "vendor",
          model: user,
          attributes: ["id", "profile", "fullName"],
          include: [{
            as: "vendorProfile",
            model: vendorProfile,
            attributes: ["id", "business", "city", "zipCode"]
          }]
        }
      ]
    });

    if (roleId !== 1) {
      const vendorServices = await service.findAll({
        where: { userId },
        attributes: ["id", "title", "media"],
      });
      const serviceIds = vendorServices.map((service) => service.id);
      console.log(serviceIds);


      if (serviceIds.length > 0) {
        console.log("here");

        const reviewData = await reviews.findAndCountAll({
          where: {
            serviceId: {
              [Op.or]: serviceIds,
            },
            statusId: 1
          },
          attributes: { exclude: ["updatedAt", "deletedAt"] },
          include: [{
            as: "customerData",
            model: user,
            attributes: ["id", "fullName", "profile"]
          }]
        });

        const ratingDistribution: any = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

        if (reviewData.rows.length) {
          const ratings = reviewData.rows.map((review) => review.review);

          const overallRating =
            ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
          roundedOverallRating = Math.round(overallRating * 100) / 100;

          ratings.forEach((rating) => {
            if (rating >= 1 && rating <= 5) {
              ratingDistribution[rating]++;
            }
          });

          const professionalismRatings = reviewData.rows.map(
            (review) => review.professionalism
          );
          const workOnTimeRatings = reviewData.rows.map(
            (review) => review.workOnTime
          );
          const communicationRatings = reviewData.rows.map(
            (review) => review.communication
          );

          // Calculate averages for professionalism, workOnTime, and communication
          const professionalismAverage =
            professionalismRatings.reduce((sum, rating) => sum + rating, 0) /
            professionalismRatings.length;
          const workOnTimeAverage =
            workOnTimeRatings.reduce((sum, rating) => sum + rating, 0) /
            workOnTimeRatings.length;
          const communicationAverage =
            communicationRatings.reduce((sum, rating) => sum + rating, 0) /
            communicationRatings.length;

          // Round these averages to 2 decimal places
          roundedProfessionalismRating = Math.round(professionalismAverage * 100) / 100;
          roundedWorkOnTimeRating = Math.round(workOnTimeAverage * 100) / 100;
          roundedCommunicationRating = Math.round(communicationAverage * 100) / 100;
          reviewRes = {
            overallRating: roundedOverallRating,
            professionalismRating: roundedProfessionalismRating,
            workOnTimeRating: roundedWorkOnTimeRating,
            communicationRating: roundedCommunicationRating,
            ratingDistribution,
            ...reviewData
          };
        }
      }

      return { userDetails, vendorServices, vendorProfileDetail, quotesDetail, reviewRes };
    }

    return { userDetails, vendorProfileDetail, quotesDetail };
  };

  public addNewUserByAdmin = async (data: any): Promise<any> => {
    const existingUser = await user.findOne({ where: { email: data.email } });
    if (existingUser) {
      throw new Error("User already exists.");
    }
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const { roleId, password, ...userData } = data;
    const roleSetting =
      roleId == 1 ? { roleId: 1, statusId: 2 } : { roleId: 2, statusId: 2 };

    const newUser = await user.create({
      ...userData,
      password: hashedPassword,
      ...roleSetting,
    });
    if (!newUser) {
      throw new Error("Error while creating user.");
    }

    const res = {
      id: newUser?.id,
      email: newUser?.email,
    };

    return res;
  };

  public addUserRole = async (data: any): Promise<any> => {
    const { id, roleId } = data;
    let userData: any = await user.findByPk(id);
    // let statusId = roleId == 1 ? 2 : 1

    if (!userData) {
      throw new Error("User not found. Please check your data and try again.");
    }

    const userUpdate = await user.update(
      { roleId, updatedAt: new Date(), statusId: 2 },
      { where: { id: id } }
    );
    if (!userUpdate) {
      throw new Error("Error while updation.");
    }
    return;
  };

  public loginUser = async (data: any): Promise<any> => {
    const { email, password } = data;

    const isUser: any = await user.findOne({
      where: { email: email },
      attributes: {
        exclude: [
          "OTP",
          "forgotPassOTP",
          "isOtpUsed",
          "isForgotPassOtpUsed",
          "otpCreatedAt",
          "forgotPassOtpCreatedAt",
          "deletedAt",
          "updatedAt",
        ],
      },
      raw: true,
    });
    if (!isUser) {
      throw new Error("User not found. Please check your data and try again.");
    }

    const isMatched = await bcrypt.compare(password, isUser.password);
    if (!isMatched) {
      throw new Error(
        "Oops! Those credentials don’t seem right. Try again?"
      );
    }
    delete isUser.password;

    const token = jwt.sign(
      {
        id: isUser.id,
        roleId: isUser.roleId,
        role: isUser.roleName,
      },
      process.env.SECRET_KEY || ""
    );

    if (isUser.roleId == 3) {
      return { ...isUser, token };
    }

    delete isUser.password;

    if (!isUser.emailVerified) {
      const OTP = generateOTP();
      const isEmailSend: any = await sendEmail({
        from: String(process.env.EMAIL),
        to: email,
        subject: "Benvenuto su IsyParty! Ecco il tuo codice di verifica",
        html: getOTPEmailHtml(OTP)
      });

      if (!isEmailSend) {
        throw new Error("Error while sending mail.");
      }

      const usersObj: any = {
        OTP: OTP,
        isOtpUsed: false,
        otpCreatedAt: new Date(),
        updatedAt: new Date(),
      };

      const userResponse: any = await user.update(
        { ...usersObj },
        {
          where: {
            email,
          },
        }
      );
    }

    const subscription = await vendorSubscription.findOne({
      where: {
        userId: isUser.id,
        purchasedAt: { [Op.lte]: new Date() },
        expiryDate: { [Op.gt]: new Date() }
      }
    })
    return { ...isUser, token, subscription, plan: subscription?.subscriptionType || null };
  };

  public editProfile = async (data: any): Promise<any> => {
    const { userId } = data;
    const [isUpdate]: any = await user.update(
      { ...data },
      {
        where: {
          id: userId,
        },
      }
    );

    if (!isUpdate) {
      throw new Error("Error while updating the profile.");
    }
    return { userId };
  };

  public updateUserSettings = async (data: any): Promise<any> => {
    const { userId } = data;
    const [isUpdate]: any = await user.update(
      { ...data },
      {
        where: {
          id: userId,
        },
      }
    );
    console.log(isUpdate);

    if (!isUpdate) {
      throw new Error("Error while updating the settings.");
    }
    return { userId };
  };

  public getUserSettings = async (data: any): Promise<any> => {
    const { userId } = data;
    const userSettings = await user.findByPk(userId);

    if (!userSettings) {
      throw new Error("User doesn't exist.");
    }

    return {
      userId: userSettings.id,
      receiveNotifications: userSettings.receiveNotifications,
      allowLocationAccess: userSettings.allowLocationAccess,
    };
  };

  public deleteAccount = async (data: any): Promise<any> => {
    const { userId } = data;
    const User = await user.findByPk(userId);
    if (!User) {
      throw new Error("Account doesn't exist.");
    }
    User.statusId = 5;
    User.save();

    await User.destroy();

    await service.destroy({ where: { userId } })
    return { userId };
  };

  public serviceLike = async (data: any): Promise<any> => {
    const { userId, serviceId } = data;

    const isUserExist: any = await user.findOne({ where: { id: userId } });
    if (!isUserExist) {
      throw new Error("User doesn't exist.");
    }

    const isServiceLiked = await likes.findOne({
      where: { customerId: userId, serviceId },
    });

    if (isServiceLiked) {
      await serviceLikes.destroy({ where: { userId, serviceId } });
      return { message: "Service unliked successfully" };
    } else {
      await serviceLikes.create({ userId, serviceId });
      return { message: "Service liked successfully" };
    }
  };

  public updateUserStatus = async (
    data: any,
    transaction: Transaction
  ): Promise<any> => {
    const { userId, days, isSuspend } = data;
    const todayDate = new Date();

    if (isSuspend == true) {
      await user.update(
        { statusId: 3, suspendedOn: todayDate, suspendedDays: days },
        { where: { id: userId }, transaction }
      );
      await service.update({ statusId: 4 }, { where: { userId, statusId: { [Op.not]: 5 } }, transaction })
    } else if (isSuspend == false) {
      await user.update(
        { statusId: 2, suspendedDays: undefined, suspendedOn: undefined },
        { where: { id: userId }, transaction }
      );
      await service.update({ statusId: 2 }, { where: { userId, statusId: { [Op.not]: 5 } }, transaction })
    }
    return;
  };

  public requestQuote = async (data: any): Promise<any> => {
    const { customerId, vendorId } = data;
    const isCreate = await quotes.create({ ...data });
    if (!isCreate) {
      throw new Error("Error while requesting a quote.");
    }
    return isCreate;
  };

  public likeService = async (data: any): Promise<any> => {
    const { customerId, isLike, serviceId } = data;
    const checkExists = await likes.findOne({ where: { customerId, serviceId } })
    if (isLike && checkExists) {
      return { response: checkExists, message: 'Like added successfully.' };
    }
    if (isLike) {
      const isLikeCreate: any = await likes.create({ ...data });
      if (!isLikeCreate) {
        throw new Error("Error while adding like to a service.");
      }
      return { response: isLikeCreate, message: 'Like added successfully.' };
    } else {
      await likes.destroy({ where: { customerId, serviceId } });
      return { resonse: null, message: 'Like removed successfully.' }
    }
  };

  public getFavoriteServices = async (data: any): Promise<any> => {
    const { customerId, categoryId } = data;

    const whereClause: any = {
      customerId,
    };

    if (categoryId) {
      whereClause[Op.or] = [{ "$service.serviceCategoryId$": { [Op.like]: `%${categoryId}%` } }]
    }

    const currentISODate = new Date()
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    const result = await likes.findAndCountAll({
      where: whereClause,
      include: [
        {
          as: "service",
          model: service,
          required: true,
          where: { statusId: { [Op.in]: [1, 2] } },
          attributes: {
            include: [
              [
                Sequelize.literal(
                  `(SELECT ROUND(AVG(r.review)) 
                      FROM reviews AS r 
                      WHERE r.serviceId = service.id AND r.statusId = 1)`
                ),
                "overallRating"
              ],
              [
                Sequelize.literal(
                  `(SELECT COUNT(*) 
                      FROM reviews AS r 
                      WHERE r.serviceId = service.id AND r.statusId = 1)`
                ),
                "ratingCount"
              ],
              [
                Sequelize.literal(
                  `(SELECT COUNT(*) FROM vendorBoosts as vb WHERE vb.vendorId = service.vendorId AND vb.serviceId = service.id AND vb.startDate <= '${currentISODate}' AND vb.endDate >= '${currentISODate}')`
                ),
                "hasActiveBoost",
              ],
              [
                Sequelize.literal(
                  `(SELECT purchasedAt FROM vendorBoosts as vb WHERE vb.vendorId = service.vendorId AND vb.serviceId = service.id AND vb.startDate <= '${currentISODate}' AND vb.endDate >= '${currentISODate}')`
                ),
                "boostPurchasedAt",
              ],
              [
                Sequelize.literal(
                  `(SELECT startDate FROM vendorBoosts as vb WHERE vb.vendorId = service.vendorId AND vb.serviceId = service.id AND vb.startDate <= '${currentISODate}' AND vb.endDate >= '${currentISODate}')`
                ),
                "boostStartDate",
              ],
              [
                Sequelize.literal(
                  `(SELECT endDate FROM vendorBoosts as vb WHERE vb.vendorId = service.vendorId AND vb.serviceId = service.id AND vb.startDate <= '${currentISODate}' AND vb.endDate >= '${currentISODate}')`
                ),
                "boostEndDate",
              ],
            ]
          }
        },
      ],
      order: [
        ['createdAt', 'DESC']
      ]
    });
    return {
      count: result.count,
      rows: result.rows.map((elem: any) => {
        elem['service']['rating'] = elem.service?.dataValues.overallRating ? parseInt(elem.service?.dataValues.overallRating) : 0
        return elem
      })
    }
  };

  public createVirtualCard = async (data: any): Promise<any> => {
    return await virtualCard.create({ ...data })
  }

  public getAllVirtualCards = async (data: any): Promise<any> => {
    const { categoryId } = data;
    const whereClause: any = {
      statusId: 1,
    };

    if (categoryId) {
      whereClause.virtualCardCategoryId = {
        // [Op.like]: `%${categoryId}%`,
        [Op.eq]: Number(categoryId)
      };
    }
    console.log(whereClause);


    return await virtualCard.findAndCountAll({
      where: { ...whereClause },
      include: [
        {
          as: "virtualCardCategories",
          model: virtualCardCategories,
          attributes: ["id", "name", "statusId"],
        },
      ]
    })
  }

  public updateVirtualCardStatus = async (data: any): Promise<any> => {
    const { id, isDelete } = data
    return await virtualCard.update({ statusId: 2 }, { where: { id } })
  }

  public getAllRooms = async (data: any): Promise<any> => {
    const { userId } = data
    return await room.findAndCountAll({
      where: {
        [Op.or]: [
          { customerId: userId },
          { vendorId: userId },
        ]
      },
      include: [
        {
          as: "vendorData",
          model: user,
          attributes: ["id", "fullName", "profile"],
          required: false,
        },
        {
          as: "customerData",
          model: user,
          attributes: ["id", "fullName", "profile"],
          required: false,
        },
        {
          as: "serviceData",
          model: service,
          attributes: ["id", "Title", "media"]
        }
      ],
      attributes: {
        include: [
          [
            Sequelize.literal(`(
              SELECT message
              FROM messages
              WHERE messages.roomId = room.id
              ORDER BY messages.createdAt DESC
              LIMIT 1
            )`),
            "lastMessageContent",
          ],
          [
            Sequelize.literal(`(
              SELECT createdAt
              FROM messages
              WHERE messages.roomId = room.id
              ORDER BY messages.createdAt DESC
              LIMIT 1
            )`),
            "lastMessageTime",
          ],
        ],
      },
    })

  }

  public saveToken = async (data: any): Promise<any> => {
    const { token, userId } = data;
    await user.update(
      { fcmToken: token },
      { where: { id: userId } }
    );
  };

  public sendPushNotifications = async (data: any): Promise<any> => {
    const { title, body, sendTo, isSendToAll, image } = data;
    console.log("image", image);


    let allFcmTokens: string[] = [];
    const allUserIds: number[] = []

    if (isSendToAll) {
      // Fetch all users and employee data when sending to all
      const UserData: any = await user.findAll({
        attributes: ["id", "fcmToken"],
      });

      // Combine all tokens from users and employees
      allFcmTokens.push(...UserData.map((u: any) => u.fcmToken))
      allUserIds.push(...UserData.map((u: any) => u.id))

    } else {
      // Loop over each entry in sendTo array
      const userData = await user.findAll({
        where: { id: { [Op.in]: (sendTo || []).map((elem: any) => elem.id) } },
        attributes: ["id", "fcmToken"],
      });
      allFcmTokens.push(...userData.map((u: any) => u.fcmToken).filter(elem => elem))
      allUserIds.push(...userData.map((u: any) => u.id))
    }

    // Send the push notification to all collected FCM tokens
    const pushRes = await FirebasService.sendPushNotification(allFcmTokens, {
      title,
      body,
      image: !image ? undefined : image
    })
    const groupCode = uuidV4()

    const notificationData = allUserIds.map(elem => ({
      title,
      details: body,
      imageUrl: !image ? undefined : image,
      userId: elem,
      groupCode
    }))
    return await pushNotification.bulkCreate(notificationData)
  };

  public getAllPushNotifications = async (data: any): Promise<any> => {
    return await pushNotification.findAndCountAll({
      attributes: { exclude: ["deletedAt", "updatedAt"] },
      order: [["createdAt", "DESC"]],

    });
  };

  public getLoggedInUserNotification = async (userId: any): Promise<any> => {
    return await pushNotification.findAndCountAll({
      where: { userId },
      attributes: { exclude: ["deletedAt", "updatedAt"] },
      order: [["createdAt", "DESC"]],

    });
  };

  public getAllCombineUsers = async (query: any): Promise<any> => {
    const whereClause: any = { statusId: 2, fcmToken: { [Op.ne]: null } }
    if (query.userType) {
      whereClause['roleId'] = query.userType === 'user' ? 1 : 2;
    }

    return await user.findAndCountAll({ where: whereClause, attributes: ["id", "roleId", "fullName", "profile"] })
  }

  public getDashboardInfo = async (data: any): Promise<any> => {
    const { userId } = data;
    const query: any = { deletedAt: { [Op.is]: null } }
    const [serviceCount, quoteCount] = await Promise.all([
      service.count({ where: { userId, ...query } }),
      quotes.count({ where: { vendorId: userId, ...query } }),
    ]);

    const activeSubscription: any = await vendorSubscription.findOne({
      where: {
        userId,
        purchasedAt: { [Op.lte]: new Date() },
        expiryDate: { [Op.gt]: new Date() },
      },
      order: [["createdAt", "DESC"]],
      raw: true,
    });
    const serviceLimit = await resolveServiceLimit(activeSubscription?.subscriptionPlanId);

    return { serviceCount, quoteCount, serviceLimit };
  }

  public addSubsInfo = async (data: any): Promise<any> => {
    const { userId, plan, isActive, purchaseDate } = data;
    const userData: any = await user.findOne({ where: { id: userId }, attributes: ["id", "plan", "isActive", "purchaseDate"] })
    if (!userData) {
      throw new Error("User doesn't exist.")
    }
    userData.plan = plan;
    userData.isActive = isActive;
    userData.purchaseDate = purchaseDate;
    await userData.save()
    return userData
  }

  public purchaseSubscription = async (data: any, user: user): Promise<any> => {
    // TODO: add body validations
    const { subscriptionType, subscriptionPlanId, purchasedAt, expiryDate } = data;
    const vendor = await vendorProfile.findOne({
      where: { userId: user.id },
      attributes: ["id"],
    });
    if (!vendor) {
      throw new Error("Store not found for this user.")
    }
    const vendorSub = await vendorSubscription.findOne({ where: { userId: user.id, expiryDate: { [Op.gte]: new Date() } } })
    let result = null
    if (vendorSub) {
      vendorSub.subscriptionType = subscriptionType
      vendorSub.subscriptionPlanId = subscriptionPlanId
      vendorSub.expiryDate = expiryDate
      vendorSub.purchasedAt = purchasedAt
      result = await vendorSub.save()
    } else {
      result = await vendorSubscription.create({
        ...data,
        userId: user.id,
        vendorId: vendor!.id,
      })
    }
    await FirebasService.sendPushNotificationToUser(user.id, {
      body: '🎉 Abbonamento confermato: è il momento di far brillare il tuo business! ✨',
      title: '🎉 Abbonamento confermato: è il momento di far brillare il tuo business! ✨'
    })
    return result
  };

  public purchaseBoost = async (data: any, user: user): Promise<any> => {
    const { purchasedAt = new Date(), boostDays, serviceId } = data;

    if (!boostDays) throw new Error("Invalid boost days provided.")

    const vendor = await vendorProfile.findOne({
      where: { userId: user.id },
      attributes: ["id"],
    });
    if (!vendor) throw new Error("Store not found for this user.");

    const serviceData = await service.findOne({
      where: { userId: user.id, vendorId: vendor.id, id: serviceId },
      attributes: ["id"],
    });
    if (!serviceData) throw new Error("Service is not associated with this user.");

    const existingBoost = await vendorBoost.findOne({
      where: {
        userId: user.id,
        vendorId: vendor.id,
        serviceId,
        startDate: { [Op.lte]: new Date() },
        endDate: { [Op.gt]: new Date() },
      },
      order: [["endDate", "DESC"]],
    });
    const payloadToCreate = { ...data, userId: user.id, vendorId: vendor.id, purchasedAt }
    delete payloadToCreate.boostDays;
    if (!existingBoost) {
      const endDate = new Date(new Date().setDate(new Date().getDate() + boostDays))
      // startDate: new Date(), endDate
      payloadToCreate["startDate"] = new Date()
      payloadToCreate["endDate"] = endDate
      const newBoost = await vendorBoost.create(payloadToCreate)
      return newBoost
    }
    const upcomingBoosts = await vendorBoost.findOne({
      where: {
        userId: user.id,
        vendorId: vendor.id,
        serviceId,
        endDate: { [Op.gt]: new Date() },
      },
      order: [["endDate", "DESC"]],
    });

    payloadToCreate["startDate"] = new Date(upcomingBoosts?.endDate || new Date())
    const startDate = new Date(upcomingBoosts?.endDate || new Date())
    const endDate = new Date(startDate.setDate(startDate.getDate() + boostDays))
    payloadToCreate["endDate"] = endDate
    const newBoost = await vendorBoost.create(payloadToCreate)
    await FirebasService.sendPushNotificationToUser(user.id, {
      body: '🚀 Boost attivo! Il tuo servizio è ora in cima alla lista. Fatti notare!',
      title: '🚀 Boost attivo! Il tuo servizio è ora in cima alla lista. Fatti notare!'
    })
    return newBoost

  }

  public giftSubscription = async (data: any): Promise<any> => {
    const { planDuration, planType, userId } = data;
    const dataToUpdate: any = {
      userId,
      purchasedAt: new Date()
    }
    if (planDuration === 'monthly' && planType === 'base') {
      dataToUpdate['subscriptionType'] = 'base_access'
      dataToUpdate['subscriptionPlanId'] = 'isyparty_base_monthly'
      dataToUpdate['expiryDate'] = new Date(new Date().setDate(new Date().getDate() + 30))
    } else if (planDuration === 'yearly' && planType === 'base') {
      dataToUpdate['subscriptionType'] = 'base_access'
      dataToUpdate['subscriptionPlanId'] = 'isyparty_base_yearly'
      dataToUpdate['expiryDate'] = new Date(new Date().setDate(new Date().getDate() + 365))
    } else if (planDuration === 'monthly' && planType === 'premium') {
      dataToUpdate['subscriptionType'] = 'premium_access'
      dataToUpdate['subscriptionPlanId'] = 'isyparty_premium_monthly'
      dataToUpdate['expiryDate'] = new Date(new Date().setDate(new Date().getDate() + 30))
    } else if (planDuration === 'yearly' && planType === 'premium') {
      dataToUpdate['subscriptionType'] = 'premium_access'
      dataToUpdate['subscriptionPlanId'] = 'isyparty_premium_yearly'
      dataToUpdate['expiryDate'] = new Date(new Date().setDate(new Date().getDate() + 365))
    } else {
      throw new Error("Please select appropriate subscription option.")
    }
    const planDays = planDuration === 'yearly' ? 365 : 30;

    const existVendor = await vendorProfile.findOne({
      where: { userId },
      attributes: ["id"],
    });
    if (!existVendor) throw new Error("Vendor not found.")

    const existVendorSub = await vendorSubscription.findOne({ where: { userId, vendorId: existVendor.id, expiryDate: { [Op.gte]: new Date() } } })
    let result = null
    if (existVendorSub) {
      existVendorSub.subscriptionType = dataToUpdate.subscriptionType
      existVendorSub.subscriptionPlanId = dataToUpdate.subscriptionPlanId
      existVendorSub.expiryDate = dataToUpdate.expiryDate
      existVendorSub.purchasedAt = dataToUpdate.purchasedAt
      result = await existVendorSub.save()
    } else {
      result = await vendorSubscription.create({ ...dataToUpdate, vendorId: existVendor.id })
    }
    await FirebasService.sendPushNotificationToUser(userId, {
      body: 'Un regalo per te: ${planDays} giorni full access su IsyParty 🎉',
      title: `Un regalo per te: ${planDays} giorni full access su IsyParty 🎉`,
    }, true)
    return result
  };

  public getLoggedInUserDetails = async (userData: user): Promise<any> => {
    const userInfo: any = await user.findOne({
      where: { id: userData.id, statusId: { [Op.notIn]: [3, 4, 5] } },
      include: [
        {
          model: vendorProfile,
          as: "vendorProfile",
          required: false,
        },
        {
          required: false,
          model: vendorSubscription,
          as: "subscription",
          where: {
            purchasedAt: { [Op.lte]: new Date() },
            expiryDate: { [Op.gt]: new Date() }
          }
        }
      ],
      attributes: {
        exclude: [
          "OTP",
          "forgotPassOTP",
          "isOtpUsed",
          "isForgotPassOtpUsed",
          "otpCreatedAt",
          "forgotPassOtpCreatedAt",
          "deletedAt",
          "updatedAt",
          "password",
        ],
      },
    });
    userInfo["plan"] = userInfo?.subscription?.subscriptionType || null

    if (userInfo?.vendorProfile?.id) {
      const serviceLimit = await resolveServiceLimit(userInfo?.subscription?.subscriptionPlanId);
      const serviceCountWhere: any = { vendorId: userInfo.vendorProfile.id, statusId: { [Op.in]: [1, 2] }, deletedAt: { [Op.is]: null } };
      const serviceCount: number = await service.count({ where: serviceCountWhere });
      userInfo["serviceLimit"] = serviceLimit;
      userInfo["serviceCount"] = serviceCount;
    }

    return userInfo
  }

  public deleteUserNotification = async (notificationId: string, user: user) => {
    const { id } = user;
    await pushNotification.destroy({
      where: {
        userId: id,
        id: notificationId
      },
    })
    return {
      success: true
    }
  }

  public deleteMe = async (userId: number) => {
    const userData = await user.findOne({ where: { id: userId } })
    if (!userData) throw new Error("User doesn't exist.")
    userData.statusId = 5;
    userData.save();
    await userData.destroy();
    await service.destroy({ where: { userId } })
    return { userId }
  }
}

const getOTPEmailHtml = (otp: string | number) => {
  return `
  <!DOCTYPE html>
<html>
  <body style="font-family: Arial, sans-serif; color: #000;">
    <p>Ciao,</p>
    <p>
      Grazie per esserti registrato su <strong>IsyParty</strong>, la piattaforma che rende ogni evento più semplice da organizzare e più bello da vivere! ✨
    </p>
    <p>
      Per completare la registrazione, inserisci questo <strong>codice OTP</strong> nell'app:
    </p>
    <p style="font-size: 20px; font-weight: bold;">
      ${otp}
    </p>
    <p>👉 Il codice è valido per 10 minuti. Se non hai richiesto la registrazione, puoi ignorare questo messaggio.</p>
    <p>Hai bisogno di aiuto? Il nostro team è sempre a disposizione.</p>
    <br />
    <p>A presto,<br /><strong>Il team di IsyParty</strong></p>
  </body>
</html>
`
}

const generateOTP = () => {
  return (Math.floor(Math.random() * 900000) + 100000).toString().slice(-6);
};

const isWithinTimeLimit = (timestamp: any, minutes: any) => {
  const expirationTime = new Date(timestamp);
  expirationTime.setMinutes(expirationTime.getMinutes() + minutes);
  return new Date() < expirationTime;
};

const calculateRemainingTime = (timestamp: any, minutes: any) => {
  const expirationTime: any = new Date(timestamp);
  expirationTime.setMinutes(expirationTime.getMinutes() + minutes);
  const nowTime: any = new Date();
  const remainingTime: any = expirationTime - nowTime;

  const seconds = Math.floor((remainingTime % (1000 * 60)) / 1000);
  const minutesLeft = Math.floor(
    (remainingTime % (1000 * 60 * 60)) / (1000 * 60)
  );

  return `${minutesLeft} minute(s) and ${seconds} second(s)`;
};