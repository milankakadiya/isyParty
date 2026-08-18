import { WebhookService } from "@src/services/webhook.service";
import { Request, Response } from "express";

export class WebhookController {
    constructor(private __service: WebhookService) { }

    public handleRevenueCatWebhook = async (req: Request, res: Response) => {
        try {
            const { body } = req;
            if (!body?.event) throw new Error("No event present in body.")

            const response: any = await this.__service.handleRevenueCatWebhook(body?.event);
            return res.status(200).json(response);
        } catch (error: any) {
            return res.status(400).send({
                statusCode: 400,
                message: error.message,
            });
        }
    }
}