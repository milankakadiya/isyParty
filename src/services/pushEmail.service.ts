import { likes } from "@src/models/likes";
import { reviews } from "@src/models/reviews";
import { service } from "@src/models/service";
import { serviceLikes } from "@src/models/serviceLikes";
import { updateService } from "@src/models/updateService";
import { user } from "@src/models/user";
import { vendorProfile } from "@src/models/vendorProfile";
import { Op } from "sequelize";

export class PushEmailService {
    public sendSignUpEmail = async (data: any): Promise<any> => {
        const newService = await service.create(data);
        if (!newService) {
            throw new Error("Failed to create service.");
        }
        return newService;
    };

}