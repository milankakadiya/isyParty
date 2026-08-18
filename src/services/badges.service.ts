import { badges } from "@src/models/badges";
import { categories } from "@src/models/categories";
import { service } from "@src/models/service";
import { Op } from "sequelize";

export class BadgesService {
    public createNewBadge = async (data: any): Promise<any> => {
        const badgeData = await badges.findOne({ where: { title: data.title } });
        if (badgeData) {
            throw new Error("Badge name already exists.");
        }
        const isCreate = await badges.create({ ...data });
        if (!isCreate) {
            throw new Error("Failed to create category.");
        }
        return isCreate;
    };
    public updateBadge = async (data: any): Promise<any> => {
        const badgeData = await badges.findOne({ where: { id: data.id } });
        if (!badgeData) {
            throw new Error("Badge data doesn't exists.");
        }
        const isUpdate = await badges.update({ ...data }, { where: { id: data.id } });
        if (!isUpdate) {
            throw new Error("Failed to create category.");
        }
        return isUpdate;
    };
    public updateBadgeStatus = async (data: any): Promise<any> => {
        const { isDelete } = data
        const badgeData = await badges.findOne({ where: { id: data.id } });
        if (!badgeData) {
            throw new Error("Badge data doesn't exists.");
        }
        const isUpdate = await badges.update({ statusId: 2 }, { where: { id: data.id } });
        if (!isUpdate) {
            throw new Error("Failed to create category.");
        }
        return isUpdate;
    };

    public getAllBadges = async (): Promise<any> => {
        return await badges.findAndCountAll({ where: { statusId: 1 } });
    };
}