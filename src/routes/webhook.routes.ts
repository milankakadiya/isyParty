import { webhookController } from "@src/controllers";
import { Router, Request, Response } from "express";

export const webhookRouter: Router = Router();

webhookRouter.post("/revenue-cat", webhookController.handleRevenueCatWebhook)
