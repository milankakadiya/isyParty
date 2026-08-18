import { SubscriptionConfigsService } from "@src/services/subscriptionConfigs.service";
import { AuthenticatedRequest } from "@src/shared/authMiddleware";
import { createSubscriptionConfigsSchema, updateSubscriptionConfigsSchema } from "@src/shared/common/validators/subscriptionConfigs.validator";
import { Response } from "express";

export class SubscriptionConfigsController {

    constructor(private __service: SubscriptionConfigsService) { }

    public createSubscriptionConfigs = async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { body } = req;
            const data = await createSubscriptionConfigsSchema.validateAsync(body)
            const response: any = await this.__service.createSubscriptionConfigs(data);

            return res.status(200).json({
                statusCode: 200,
                message: "Subscription config created successfully.",
                response,
            });
        } catch (error: any) {
            return res.status(400).send({
                statusCode: 400,
                message: error.message,
            });
        }
    };

    public updateSubscriptionConfigs = async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { body } = req;
            const data = await updateSubscriptionConfigsSchema.validateAsync(body)
            const response: any = await this.__service.updateSubscriptionConfigs(data);

            return res.status(200).json({
                statusCode: 200,
                message: "Subscription config updated successfully.",
                response,
            });
        } catch (error: any) {
            return res.status(400).send({
                statusCode: 400,
                message: error.message,
            });
        }
    };
    public getAllSubscriptionConfigs = async (req: AuthenticatedRequest, res: Response) => {
        try {
            const response: any = await this.__service.getAllSubscriptionConfigs();

            return res.status(200).json({
                statusCode: 200,
                message: "Subscription configs fetched successfully.",
                response,
            });
        } catch (error: any) {
            return res.status(400).send({
                statusCode: 400,
                message: error.message,
            });
        }
    };

    public getSubscriptionConfigsById = async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { configId } = req.params
            const response: any = await this.__service.getSubscriptionConfigsById(Number(configId));

            return res.status(200).json({
                statusCode: 200,
                message: "Subscription config fetched successfully.",
                response,
            });
        } catch (error: any) {
            return res.status(400).send({
                statusCode: 400,
                message: error.message,
            });
        }
    };

    public deleteSubscriptionConfigsById = async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { configId } = req.params
            const response: any = await this.__service.deleteSubscriptionConfigsById(Number(configId));

            return res.status(200).json({
                statusCode: 200,
                message: "Subscription configs deleted successfully.",
                response,
            });
        } catch (error: any) {
            return res.status(400).send({
                statusCode: 400,
                message: error.message,
            });
        }
    };
}