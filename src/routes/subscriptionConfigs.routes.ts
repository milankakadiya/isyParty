import { subscriptionConfigsController } from "@src/controllers";
import { authenticateUser } from "@src/shared/authMiddleware";
import { authorizeUser } from "@src/shared/authorizeMiddleware";
import { Router, Request, Response } from "express";

export const subscriptionConfigsRouter: Router = Router();

subscriptionConfigsRouter.post("/", authenticateUser, authorizeUser(['admin']), subscriptionConfigsController.createSubscriptionConfigs)

subscriptionConfigsRouter.put("/", authenticateUser, authorizeUser(['admin']), subscriptionConfigsController.updateSubscriptionConfigs)

subscriptionConfigsRouter.get("/all", authenticateUser, authorizeUser(['admin', 'vendor']), subscriptionConfigsController.getAllSubscriptionConfigs)

subscriptionConfigsRouter.get("/:configId", authenticateUser, authorizeUser(['admin', 'vendor']), subscriptionConfigsController.getSubscriptionConfigsById)

subscriptionConfigsRouter.delete("/:configId", authenticateUser, authorizeUser(['admin']), subscriptionConfigsController.deleteSubscriptionConfigsById)
