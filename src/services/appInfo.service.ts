import { appInfo } from "@src/models/appInfo";
import { categories } from "@src/models/categories";
import { service } from "@src/models/service";
import { updateService } from "@src/models/updateService";
import { user } from "@src/models/user";
import { vendorProfile } from "@src/models/vendorProfile";

export class AppInfoService {
  private columnMap: { [key: number]: string } = {
    1: "aboutApp",
    2: "privacyPolicy",
    3: "termsOfUse",
  };
  public saveAppInfo = async (data: any): Promise<any> => {

    const columnToUpdate = this.columnMap[data.id];
    if (!columnToUpdate) {
      throw new Error(
        "Invalid ID. Use 1 for aboutApp, 2 for privacyPolicy, or 3 for termsOfUse."
      );
    }

    const existingRow = await appInfo.findOne({ where: { id: 1 } });
    if (!existingRow) {
      const newRow = await appInfo.create({
        id: 1,
        aboutApp: data.id === 1 ? data.content : undefined,
        privacyPolicy: data.id === 2 ? data.content : undefined,
        termsOfUse: data.id === 3 ? data.content : undefined,
      });

      return {
        updatedColumn: columnToUpdate,
      };
    }

    const [updatedCount] = await appInfo.update(
      { [columnToUpdate]: data.content },
      { where: { id: 1 } }
    );

    if (!updatedCount) {
      throw new Error(
        "Failed to update the record. Ensure the table contains the required row."
      );
    }

    return {
      updatedColumn: columnToUpdate,
    };
  };

  public getAppInfo = async (): Promise<any> => {
    const row = await appInfo.findOne({ where: { id: 1 } });

    if (!row) {
      throw new Error("No record found.");
    }

    return {
      aboutApp: row.aboutApp,
      privacyPolicy: row.privacyPolicy,
      termsOfUse: row.termsOfUse,
    };
  };

  public getApprovalReqStats = async (): Promise<any> => {
    const [businessProfileApproval, serviceUpdateApproval, newServiceApproval] = await Promise.all([
      vendorProfile.count({
        where: { statusId: 1 }, include: [
          {
            as: "user",
            model: user,
            required: true,
            attributes: ["id"]
          }
        ]
      }),
      updateService.count(),
      service.count({
        where: { statusId: 1 }, include: [
          {
            as: "user",
            model: user,
            required: true,
            attributes: ["id"]
          }
        ]
      })
    ]);

    return { businessProfileApproval, serviceUpdateApproval, newServiceApproval };
  };

  public getDashboardStats = async (): Promise<any> => {
    const [customers, vendors, businessProfileApproval, serviceCategories, listedServices, newServiceApproval] = await Promise.all([
      user.count({ where: { roleId: 1 } }),
      user.count({ where: { roleId: 2 } }),
      vendorProfile.count({ where: { statusId: 1 } }),
      categories.count(),
      service.count(),
      service.count({ where: { statusId: 1 } })
    ]);

    return { customers, vendors, businessProfileApproval, serviceCategories, listedServices, newServiceApproval };
  };

}
