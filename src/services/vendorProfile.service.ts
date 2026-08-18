import { service } from "@src/models/service";
import { user } from "@src/models/user";
import { vendorProfile } from "@src/models/vendorProfile";
import { vendorSubscription } from "@src/models/vendorSubscriptions";
import { Op } from "sequelize";
import FirebasService from "@src/utils/pushNotification";
import { Sequelize } from "sequelize-typescript";


export class VendorService {

  public createStore = async (data: any): Promise<any> => {
    const { business, address } = data;
    const existingStore = await vendorProfile.findOne({ where: { business } });
    if (existingStore) {
      throw new Error("Business name already exists.");
    }
    if (address) {
      await user.update({ address }, { where: { id: data.userId } });
    }
    const existingUserStore = await vendorProfile.findOne({ where: { userId: data.userId } })
    if (existingUserStore) {
      await vendorProfile.update(data, { where: { id: existingUserStore.id } })
      return await vendorProfile.findOne({ where: { id: existingUserStore.id } })
    }
    const store = await vendorProfile.create(data);
    if (!store) {
      throw new Error("Failed to create store.");
    }
    return store;
  };

  public updateStore = async (data: any): Promise<any> => {
    const { id, userId } = data;
    const store = await vendorProfile.findOne({ where: { id, userId }, attributes: { exclude: ["updatedAt", "createdAt", "deletedAt"] } });
    if (!store) {
      throw new Error("Store not found.");
    }
    await store.update({
      business: data.business,
      city: data.city,
      zipCode: data.zipCode,
      taxId: data.taxId,
    });
    return store;

  };

  public getAllBussinessApprovalReq = async (data: any): Promise<any> => {
    const { search } = data;
    const whereClause: any = {
      statusId: 1,
    };
    if (search) {
      whereClause[Op.or] = [
        { "$business$": { [Op.like]: `%${search}%` } },
        { "$user.fullName$": { [Op.like]: `%${search}%` } },
      ];
    }
    return await vendorProfile.findAndCountAll({
      where: whereClause, attributes: {
        include: [
          [
            Sequelize.literal(
              `(SELECT name FROM cities as ct WHERE ct.id = vendorProfile.city AND ct.isActive = true)`
            ),
            "city",
          ],
        ],
        exclude: [
          "updatedAt", "deletedAt"
        ]
      },
      include: [
        {
          as: "user",
          model: user,
          required: true,
          attributes: ["id", "profile", "fullName"]
        }
      ],
      order: [["createdAt", "DESC"]]
    })
  }

  public updateBussinessProfileStatus = async (data: any): Promise<any> => {
    const { vendorProfileId, isApproved } = data;
    const statusId = isApproved ? 2 : 3
    await vendorProfile.update({ statusId }, { where: { id: vendorProfileId } })
    if (statusId === 2) {
      await service.update({ statusId: 2 }, { where: { vendorId: vendorProfileId, statusId: 1 } })
      const vendorData = await vendorProfile.findOne({ where: { id: vendorProfileId } })
      if (vendorData) {
        await FirebasService.sendPushNotificationToUser(vendorData.userId, {
          title: "👏 Benvenuto su IsyParty! Il tuo profilo è stato approvato. Inizia a farti conoscere!",
          body: "👏 Benvenuto su IsyParty! Il tuo profilo è stato approvato. Inizia a farti conoscere!"
        })
      }
    }
  }

  public getVendorProfileInfoById = async (data: any): Promise<any> => {
    const { userId } = data;
    return await vendorProfile.findOne({ where: { userId } })
  }

  public getVendorSubscriptions = async (queryParams: any) => {
    const subscriptions = await vendorSubscription.findAndCountAll({
      attributes: [
        "id",
        "userId",
        "vendorId",
        "subscriptionType",
        "subscriptionPlanId",
        "purchasedAt",
        "expiryDate",
        "createdAt",
        "isActive"
      ],
      include: [
        {
          as: "user",
          model: user,
          required: true,
          attributes: ["id", "fullName", "profile"]
        },
        {
          as: "vendor",
          model: vendorProfile,
          required: true,
          attributes: ["id", "business", "city", "zipCode", "taxId"]
        }
      ],
      order: [['updatedAt', "DESC"]]
    })
    return subscriptions
  }
}
