import { BadgesService } from "@src/services/badges.service";
import { CategoriesService } from "@src/services/categories.service";
import { createNewBadgeSchema, updateBadgeSchema, updateBadgeStatusSchema } from "@src/shared/common/validators/badges.validator";
import { createNewCategorySchema, getCategoryByIdSchema } from "@src/shared/common/validators/categories.validator";
import { Request, Response } from "express";

export class BadgesController {
    /**
     * @param __service
     */

    public constructor(public __service: BadgesService) { }
    /**
     *
     * @param req
     * @param res
     * @param next
     */

    public createNewBadge = async (req: Request, res: Response) => {
        try {
            const { body } = req;
            let message = "Created successfully.";
            const data = await createNewBadgeSchema.validateAsync(body);
            const response: any = await this.__service.createNewBadge(data);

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

    public updateBadge = async (req: Request, res: Response) => {
        try {
            const { body } = req;
            let message = "Updated successfully.";
            const data = await updateBadgeSchema.validateAsync(body);
            const response: any = await this.__service.updateBadge(data);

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

    public updateBadgeStatus = async (req: Request, res: Response) => {
        try {
            const { body } = req;
            let message = "Status Updated successfully.";
            const data = await updateBadgeStatusSchema.validateAsync(body);
            const response: any = await this.__service.updateBadgeStatus(data);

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

    public getAllBadges = async (req: Request, res: Response) => {
        try {
            // const { body } = req;
            let message = "Badges Info fetched successfully.";
            const response: any = await this.__service.getAllBadges();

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
}