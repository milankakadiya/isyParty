import { sequelize } from "@src/config/database";
import { user as userType } from "@src/models/user";
import { UserService } from "@src/services/user.service";
import { AuthenticatedRequest } from "@src/shared/authMiddleware";
import {
  addNewUserByAdminSchema,
  addUserRoleSchema,
  changePasswordSchema,
  createAccountSchema,
  createVirtualCardSchema,
  deleteAccountSchema,
  editProfileSchema,
  forgotPasswordSchema,
  getAllUsersSchema,
  getFavoriteServicesSchema,
  getUserDetailsByIdSchema,
  getUserSettingsSchema,
  likeServiceSchema,
  loginUserSchema,
  loginWithSocialAccountSchema,
  requestQuoteSchema,
  resendOtpSchema,
  saveTokenSchema,
  sendPushNotificationsSchema,
  serviceLikeSchema,
  updatePasswordSchema,
  updateUserBasicDetailsSchema,
  updateUserSettingsSchema,
  updateUserStatusSchema,
  updateVirtualCardStatusSchema,
  validateOtpSchema
} from "@src/shared/common/validators/user.validators";
import { Request, Response } from "express";

export class UserController {
  /**
   * @param __service
   */

  public constructor(public __service: UserService) { }
  /**
   *
   * @param req
   * @param res
   * @param next
   */

  public createAccount = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Account successfully created.";
      const data = await createAccountSchema.validateAsync(body);
      const response: any = await this.__service.createAccount(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public loginWithSocialAccount = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      const message = "User successfully login.";
      const data = await loginWithSocialAccountSchema.validateAsync(body);
      const response: any = await this.__service.loginWithSocialAccount(data);
      return res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      return res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public updateUserBasicDetails = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { body, user } = req;
      const data = await updateUserBasicDetailsSchema.validateAsync(body);
      const response = await this.__service.updateUserBasicDetails(data, user as userType);
      return res.status(200).json({
        statusCode: 200,
        message: "User details updated successfully.",
        response
      })
    } catch (error: any) {
      return res.status(400).send({ statusCode: 400, message: error?.message || error })
    }
  };

  public resendOtp = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "OTP resend successfully.";
      const data = await resendOtpSchema.validateAsync(body);
      const response: any = await this.__service.resendOtp(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public validateOtp = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "OTP validated successfully.";
      const data = await validateOtpSchema.validateAsync(body);
      const response: any = await this.__service.validateOtp(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public forgotPassword = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Successfully send forgot pass OTP.";
      const data = await forgotPasswordSchema.validateAsync(body);
      const response: any = await this.__service.forgotPassword(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public changePassword = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { body, user } = req;
      if (!user?.id) throw new Error("User not found.")
      let message = "Password reset successfully.";
      const data = await changePasswordSchema.validateAsync(body);
      const response: any = await this.__service.changePassword(user!.id, data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public updatePassword = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Password updated successfully.";
      const data = await updatePasswordSchema.validateAsync(body);
      const response: any = await this.__service.updatePassword(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public getAllUsers = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      let message = "Users fetched successfully.";
      const data = await getAllUsersSchema.validateAsync(query);
      const response: any = await this.__service.getAllUsers(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public getUserDetailsById = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      let message = "User details fetched successfully.";
      const data = await getUserDetailsByIdSchema.validateAsync(query);
      const response: any = await this.__service.getUserDetailsById(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public addNewUserByAdmin = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "User created successfully.";
      const data = await addNewUserByAdminSchema.validateAsync(body);
      const response: any = await this.__service.addNewUserByAdmin(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public addUserRole = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Successfully added.";
      const data = await addUserRoleSchema.validateAsync(body);
      const response: any = await this.__service.addUserRole(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public loginUser = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Successfully Login.";
      const data = await loginUserSchema.validateAsync(body);
      const response: any = await this.__service.loginUser(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: 'Incorrect email or password',
      });
    }
  };

  public editProfile = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Profile updated successfully.";
      const data = await editProfileSchema.validateAsync(body);
      const response: any = await this.__service.editProfile(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public updateUserSettings = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Settings updated successfully.";
      const data = await updateUserSettingsSchema.validateAsync(body);
      const response: any = await this.__service.updateUserSettings(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public getUserSettings = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      let message = "Settings fetched successfully.";
      const data = await getUserSettingsSchema.validateAsync(query);
      const response: any = await this.__service.getUserSettings(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public deleteAccount = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      let message = "Account deleted successfully.";
      const data = await deleteAccountSchema.validateAsync(query);
      const response: any = await this.__service.deleteAccount(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public serviceLike = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Service like function executed successfully.";
      const data = await serviceLikeSchema.validateAsync(body);
      const response: any = await this.__service.serviceLike(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public requestQuote = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Quote request has been successfully initiated.";
      const data = await requestQuoteSchema.validateAsync(body);
      const response: any = await this.__service.requestQuote(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public likeService = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      // let message = "Like added successfully.";
      const data = await likeServiceSchema.validateAsync(body);
      const response: any = await this.__service.likeService(data);

      res.status(200).json({
        statusCode: 200,
        // message,
        ...response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public getFavoriteServices = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      let message = "Favorite services fetched successfully.";
      const data = await getFavoriteServicesSchema.validateAsync(query);
      const response: any = await this.__service.getFavoriteServices(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public createVirtualCard = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Successfully created.";
      const data = await createVirtualCardSchema.validateAsync(body);
      const response: any = await this.__service.createVirtualCard(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public getAllVirtualCards = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      let message = "Virtual Cards fetched successfully.";
      const response: any = await this.__service.getAllVirtualCards(query);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public updateVirtualCardStatus = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Virtual card updated successfully.";
      const data = await updateVirtualCardStatusSchema.validateAsync(body);
      const response: any = await this.__service.updateVirtualCardStatus(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  }

  public getAllRooms = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      let message = "Room data fetched successfully.";
      const response: any = await this.__service.getAllRooms(query);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public updateUserStatus = async (req: Request, res: Response) => {
    try {
      const transaction = await sequelize.transaction();
      try {
        const { body } = req;
        let message = "User profile status updated successfully.";
        const data = await updateUserStatusSchema.validateAsync(body);
        const response: any = await this.__service.updateUserStatus(
          data,
          transaction
        );
        await transaction.commit();
        res.status(200).json({
          statusCode: 200,
          message,
          response,
        });
      } catch (error: any) {
        if (transaction) {
          transaction.rollback();
        }
        res.status(400).send({
          statusCode: 400,
          message: error.message,
        });
      }
    } catch (error: any) {
      console.log(error);
      res.status(400).send({
        statusCode: 400,
        message: error?.message,
      });
    }
  };

  public saveToken = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Data saved successfully.";
      const data = await saveTokenSchema.validateAsync(body);
      const response: any = await this.__service.saveToken(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public sendPushNotifications = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Data sent successfully.";
      const data = await sendPushNotificationsSchema.validateAsync(body);
      const response: any = await this.__service.sendPushNotifications(data);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public getAllPushNotifications = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      let message = "Data fetched successfully.";
      const response: any = await this.__service.getAllPushNotifications(query);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };
  public getLoggedInUserNotification = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).send({
          statusCode: 401,
          message: "Unauthorized",
        });
      }
      const message = "Data fetched successfully.";
      const response: any = await this.__service.getLoggedInUserNotification(user.id);

      return res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public getAllCombineUsers = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      const message = "Data fetched successfully.";
      const response: any = await this.__service.getAllCombineUsers(query);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public getDashboardInfo = async (req: Request, res: Response) => {
    try {
      const { query } = req;
      let message = "Data fetched successfully.";
      const response: any = await this.__service.getDashboardInfo(query);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public addSubsInfo = async (req: Request, res: Response) => {
    try {
      const { body } = req;
      let message = "Data updated successfully.";
      const response: any = await this.__service.addSubsInfo(body);

      res.status(200).json({
        statusCode: 200,
        message,
        response,
      });
    } catch (error: any) {
      res.status(400).send({
        statusCode: 400,
        message: error.message,
      });
    }
  };

  public purchaseSubscription = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { body, user } = req;
      const response = await this.__service.purchaseSubscription(body, user as userType)
      return res.status(200).json({
        statusCode: 200,
        message: "Subscription purchased successfully.",
        response
      })
    } catch (error: any) {
      return res.status(400).send({ statusCode: 400, message: error?.message || error })
    }
  }

  public purchaseBoost = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { body, user } = req;
      const response = await this.__service.purchaseBoost(body, user as userType)
      return res.status(200).json({
        statusCode: 200,
        message: "Boost purchased successfully.",
        response
      })
    } catch (error: any) {
      return res.status(400).send({ statusCode: 400, message: error?.message || error })
    }
  }

  public giftSubscription = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { body } = req;
      const response = await this.__service.giftSubscription(body)
      return res.status(200).json({
        statusCode: 200,
        message: "Subscription gifted successfully.",
        response
      })
    } catch (error: any) {
      return res.status(400).send({ statusCode: 400, message: error?.message || error })
    }
  }

  public getLoggedInUserDetails = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { user } = req;
      const response = await this.__service.getLoggedInUserDetails(user as userType)
      return res.status(200).json({
        statusCode: 200,
        message: "Data fetched successfully.",
        response
      })
    } catch (error: any) {
      return res.status(400).send({ statusCode: 400, message: error?.message || error })
    }
  }

  public deleteUserNotification = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { user, params: { notificationId } } = req;
      const response = await this.__service.deleteUserNotification(notificationId, user as userType)
      return res.status(200).json({
        statusCode: 200,
        message: "Notification deleted successfully.",
        response
      })
    } catch (error: any) {
      return res.status(400).send({ statusCode: 400, message: error?.message || error })
    }
  }

  public deleteMe = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { user } = req;
      const response = await this.__service.deleteMe(user!.id)
      return res.status(200).json({
        statusCode: 200,
        message: "User deleted successfully.",
        response
      })
    } catch (error: any) {
      return res.status(400).send({ statusCode: 400, message: error?.message || error })
    }
  }
}
