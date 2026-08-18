import { cities } from "@src/models/cities";
import { likes } from "@src/models/likes";
import { reports } from "@src/models/reports";
import { reviews } from "@src/models/reviews";
import { service } from "@src/models/service";
import { updateService } from "@src/models/updateService";
import { user, UserI } from "@src/models/user";
import { vendorProfile } from "@src/models/vendorProfile";
import { vendorSubscription } from "@src/models/vendorSubscriptions";
import { resolveServiceLimit } from "@src/utils/subscriptionLimit";
import { Op } from "sequelize";
import { Sequelize } from "sequelize-typescript";

export class Services {
  public createService = async (data: any): Promise<any> => {

    const userData = await user.findOne({ where: { id: data.userId }, attributes: ['id', 'statusId'], raw: true })
    if (!userData) throw new Error("User not found.")

    const vendorData = await vendorProfile.findOne({ where: { userId: data.userId }, attributes: ['id', 'statusId'], raw: true })
    if (!vendorData) throw new Error("User not found.")

    const activeSubscription: any = await vendorSubscription.findOne({
      where: {
        vendorId: vendorData.id,
        purchasedAt: { [Op.lte]: new Date() },
        expiryDate: { [Op.gt]: new Date() },
      },
      order: [["createdAt", "DESC"]],
      raw: true,
    });

    const serviceLimit = await resolveServiceLimit(activeSubscription?.subscriptionPlanId);

    const serviceCountWhere: any = { vendorId: vendorData.id, statusId: { [Op.in]: [1, 2] }, deletedAt: { [Op.is]: null } };
    const currentServiceCount: number = await service.count({ where: serviceCountWhere });
    if (currentServiceCount >= serviceLimit) {
      throw new Error(`Service limit reached. Your current plan allows up to ${serviceLimit} service(s). Upgrade your subscription to add more.`);
    }

    const serviceStatus = vendorData.statusId === 2 ? 2 : 1;
    const cityData = await cities.findOne({ where: { id: data?.city, deletedAt: null } });
    if (!cityData) throw new Error("Failed to create or retrieve city.");

    const newService = await service.create({
      ...data,
      statusId: serviceStatus,
      cityId: cityData.id,
    });
    if (!newService) throw new Error("Failed to create service.");

    return newService;
  };

  public getAllServices = async (data: any): Promise<any> => {
    const { userId, roleId, filterText, categories, cityId, lat, long } = data;

    // Initialize the whereClause based on the roleId
    const whereClause: any = roleId === 1 ? { statusId: 2 } : { userId, statusId: { [Op.in]: [1, 2] } };

    // Apply filter for service title if provided
    if (filterText) {
      whereClause.title = {
        [Op.like]: `%${filterText}%`,
      };
    }

    // Apply category filter if provided
    if (categories) {
      whereClause.serviceCategoryId = {
        [Op.eq]: categories,
      };
    }

    // Apply city filter if provided
    if (cityId) {
      whereClause.cityId = {
        [Op.eq]: cityId,
      };
    }

    const currentISODate = new Date()
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    const andWhereClause = []
    if (lat && long && roleId === 1 && !cityId) {
      andWhereClause.push(
        Sequelize.literal(`
          (6371 * acos(
            cos(radians(${lat})) * cos(radians(service.latitude)) * 
            cos(radians(service.longitude) - radians(${long})) + 
            sin(radians(${lat})) * sin(radians(service.latitude))
          )) <= 70
        `)
      )
    }
    // Fetch services based on the whereClause
    const services = await service.findAndCountAll({
      where: {
        ...whereClause,
        deletedAt: null,
        ...(andWhereClause.length ? { [Op.and]: andWhereClause } : {})
      },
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
              `(SELECT Count(*) > 0 FROM likes AS l WHERE l.serviceId = service.id AND l.customerId = ${userId})`
            ),
            "isLiked",
          ],
          [
            Sequelize.literal(
              `(SELECT subscriptionType FROM vendorSubscriptions as vs WHERE vs.vendorId=service.vendorId AND vs.purchasedAt <= '${currentISODate}' AND vs.expiryDate > '${currentISODate}' ORDER BY vs.createdAt DESC LIMIT 1)`
            ),
            "subscriptionType",
          ],
          [
            Sequelize.literal(
              `(SELECT subscriptionPlanId FROM vendorSubscriptions as vs WHERE vs.vendorId=service.vendorId AND vs.purchasedAt <= '${currentISODate}' AND vs.expiryDate > '${currentISODate}' ORDER BY vs.createdAt DESC LIMIT 1)`
            ),
            "subscriptionPlanId",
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
        ],
      },
      order: [
        // Priority to services with active boosts, and then by createdAt descending
        [
          Sequelize.literal(
            `(CASE 
               WHEN (SELECT COUNT(*) FROM vendorBoosts as vb WHERE vb.vendorId = service.vendorId AND vb.serviceId = service.id AND vb.startDate <= '${currentISODate}' AND vb.endDate >= '${currentISODate}') > 0 THEN 1
               ELSE 0
             END)`
          ),
          'DESC', // Order active boosts first
        ],
        ['createdAt', 'DESC'], // Then by createdAt field in descending order
      ],
      raw: true,
    });

    return {
      count: services.count,
      rows: services.rows.map((elem: any) => ({ ...elem, isLiked: elem.isLiked > 0, rating: elem.overallRating ? parseInt(elem.overallRating) : 0 }))
    }
  };

  public getAllServicesImages = async (data: any): Promise<any> => {
    const { id } = data;
    const services = await service.findAndCountAll({
      where: { id: id },
      attributes: ["media", "id"]
    });

    const reviewData = await reviews.findAndCountAll({
      where: { serviceId: id, statusId: 1 },
      attributes: ['id', 'image'],
    });

    return { services, reviewData }
  };

  public getUpdateServiceInfoById = async (data: any): Promise<any> => {
    const { serviceId } = data;

    const mainService = await updateService.findOne({
      where: { serviceId },
      attributes: { exclude: ["createdAt", "updatedAt", "deletedAt"] },
      include: [
        {
          as: "vendorProfile",
          model: vendorProfile,
          attributes: ["id", "business", "city", "zipCode", "taxId"]
        },
        {
          as: "user",
          model: user,
          attributes: ["id", "fullName", "email", "phone", "address", "profile"]
        },
      ]
    });

    if (!mainService) {
      throw new Error("Service not found.");
    }

    return mainService
  };

  public getServiceInfoById = async (data: any): Promise<any> => {
    const { serviceId, userId } = data;
    let roundedOverallRating: any = 0;
    let roundedProfessionalismRating: any = 0;
    let roundedWorkOnTimeRating: any = 0;
    let roundedCommunicationRating: any = 0;
    const currentISODate = new Date()
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    const whereClause: any = {
      id: serviceId,
      deletedAt: { [Op.is]: null },
      statusId: { [Op.ne]: 5 }
    };

    const mainService = await service.findOne({
      where: whereClause,
      attributes: {
        include: [
          [
            Sequelize.literal(
              `(SELECT subscriptionType FROM vendorSubscriptions as vs WHERE vs.vendorId=service.vendorId AND vs.purchasedAt <= '${currentISODate}' AND vs.expiryDate > '${currentISODate}' ORDER BY vs.createdAt DESC LIMIT 1)`
            ),
            "subscriptionType",
          ],
          [
            Sequelize.literal(
              `(SELECT subscriptionPlanId FROM vendorSubscriptions as vs WHERE vs.vendorId=service.vendorId AND vs.purchasedAt <= '${currentISODate}' AND vs.expiryDate > '${currentISODate}' ORDER BY vs.createdAt DESC LIMIT 1)`
            ),
            "subscriptionPlanId",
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
        ],
        exclude: ["createdAt", "updatedAt", "deletedAt"],
      },
      include: [
        {
          as: "user",
          model: user,
          attributes: ["id", "fullName", "email", "phone", "address", "profile"]
        },
      ]
    });

    if (!mainService) {
      throw new Error("Service not found.");
    }

    const isMainServiceLiked = await likes.count({
      where: { customerId: userId, serviceId },
    });
    // TODO: Related services data should be from single query

    const relatedServiceWhereClause: any = {
      userId: mainService.userId,
      id: { [Op.ne]: serviceId },
      deletedAt: { [Op.is]: null },
      statusId: { [Op.eq]: 2 },
    }
    const relatedServices = await service.findAndCountAll({
      where: relatedServiceWhereClause,
      attributes: { exclude: ["createdAt", "updatedAt", "deletedAt"] },
    });

    const reviewData = await reviews.findAndCountAll({
      where: { serviceId, statusId: 1 },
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
    }

    const reviewRes = {
      overallRating: Math.round(roundedOverallRating),
      professionalismRating: Math.round(roundedProfessionalismRating),
      workOnTimeRating: Math.round(roundedWorkOnTimeRating),
      communicationRating: Math.round(roundedCommunicationRating),
      ratingDistribution,
      ...reviewData
    };

    return {
      mainService: {
        ...mainService.get(),
        rating: Math.round(roundedOverallRating),
        isLiked: isMainServiceLiked > 0,
      },
      relatedServices,
      reviewRes
    };
  };

  public getAllServiceApprovalReq = async (data: any): Promise<any> => {
    const { search } = data;
    const whereClause: any = {
      statusId: 1,
    };

    if (search) {
      whereClause[Op.or] = [
        { $title$: { [Op.like]: `%${search}%` } },
        { "$vendorProfile.business$": { [Op.like]: `%${search}%` } },
      ];
    }

    return await service.findAndCountAll({
      where: whereClause,
      attributes: {
        exclude: ["updatedAt", "deletedAt"],
      },
      include: [
        {
          as: "user",
          model: user,
          required: true,
          attributes: ["id", "fullName"],
        },
        {
          as: "vendorProfile",
          model: vendorProfile,
          attributes: ["id", "business"],
        },
      ],
    });
  };

  public updateServiceStatus = async (data: any): Promise<any> => {
    const { serviceId, isApproved } = data;
    const statusId = isApproved ? 2 : 3;
    await service.update({ statusId }, { where: { id: serviceId } });
  };

  public updateServiceSuspendStatus = async (data: any): Promise<any> => {
    const { serviceId, isSuspend, days } = data;
    const statusId = isSuspend ? 4 : 2;
    await service.update({ statusId, suspendDays: days }, { where: { id: serviceId } });
  };

  public updateService = async (data: any): Promise<any> => {
    const { serviceId } = data;

    const existingService = await service.findOne({ where: { id: serviceId } })
    if (!existingService) {
      throw new Error(`Service not existing by service ID: ${serviceId}`);
    }
    const dataToUpdate = { ...data }
    if (data?.city) {
      dataToUpdate['cityId'] = data?.city
    }
    await service.update({ ...dataToUpdate }, { where: { id: serviceId } });
  };

  public getAllUpdateServiceApprovalReq = async (data: any): Promise<any> => {
    const { search } = data;
    const whereClause: any = {};

    if (search) {
      whereClause[Op.or] = [
        { $title$: { [Op.like]: `%${search}%` } },
        { "$vendorProfile.business$": { [Op.like]: `%${search}%` } },
      ];
    }

    return await updateService.findAndCountAll({
      where: whereClause,
      attributes: {
        exclude: ["updatedAt", "deletedAt"],
      },
      include: [
        {
          as: "user",
          model: user,
          attributes: ["id", "fullName"],
        },
        {
          as: "vendorProfile",
          model: vendorProfile,
          attributes: ["id", "business"],
        },
      ],
    });
  };

  public updateServiceApprovalStatus = async (data: any): Promise<any> => {
    const { serviceId, isApproved } = data;
    const serviceData: any = await updateService.findOne({
      where: { serviceId },
      attributes: {
        exclude: ["createdAt", "updatedAt", "deletedAt"],
      },
    });
    if (!serviceData) {
      throw new Error(`No update data found for service ID: ${serviceId}`);
    }

    if (isApproved) {
      const { address, media, about, capacity, title, serviceCategoryId } = serviceData.toJSON();

      const updateFields = {
        address,
        media,
        about,
        capacity,
        title,
        serviceCategoryId,
      };

      await service.update(updateFields, { where: { id: serviceId } });
      await serviceData.destroy();
    } else {
      await serviceData.destroy();
    }
  };

  public addReview = async (data: any): Promise<any> => {
    const { communication, workOnTime, professionalism } = data;
    const combinedRating = ((Number(communication) + Number(workOnTime) + Number(professionalism)) / 3).toFixed(2);

    const serviceData: any = await reviews.create({ ...data, review: combinedRating });
    if (!serviceData) {
      throw new Error(`Error while creating a review.`);
    }
  };

  public deleteReview = async (data: any): Promise<any> => {
    const updateReview: any = await reviews.update({ statusId: 2 }, { where: { id: data.id } });
    if (!updateReview) {
      throw new Error(`Error while deleting a review.`);
    }
  };

  public reportTheReview = async (data: any): Promise<any> => {
    const { reviewId, userId, serviceId, report } = data;
    await reports.create({ ...data, reportTypeId: 1 })
  };

  public getAllReviewReports = async (data: any): Promise<any> => {
    // const { reviewId, userId, serviceId, reportMessage } = data;
    return await reports.findAndCountAll({
      include: [
        {
          as: "userData",
          model: user,
          attributes: ["id", "fullName", "email", "address", "profile", "roleId", "phone"]
        },
        {
          as: "reviewData",
          model: reviews,
          attributes: { exclude: ["deletedAt", "updatedAt"] },
          include: [
            {
              as: "customerData",
              model: user,
              attributes: ["id", "fullName", "email", "address", "profile", "roleId", "phone"]
            }
          ]
        },
        {
          as: "serviceData",
          model: service,
          attributes: ["id", "serviceCategoryId", "title", "about", "media", "address", "address2", "latitude", "longitude"]
        }
      ]
    })
  };

  public deleteService = async (serviceId: number, user: UserI): Promise<any> => {
    const serviceDelete: any = await service.destroy({
      where: {
        id: serviceId,
        userId: user.id
      }
    });
    if (!serviceDelete) {
      throw new Error(`Service is not associated with logged in user.`);
    }
    return { success: true }
  };

}