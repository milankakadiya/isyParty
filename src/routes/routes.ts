import { Router } from "express";
import { userRouter } from "./user.routes";
import { appInfoRouter } from "./appInfo.routes";
import { vendorRouter } from "./vendorProfile.routes";
import { servicesRouter } from "./services.routes";
import { categoriesRouter } from "./categories.routes";
import { fileRouter } from "./file.routes";
import { badgesRouter } from "./badges.routes";
import { citiesRouter } from "./cities.routes";
import { subscriptionConfigsRouter } from "./subscriptionConfigs.routes";
import { webhookRouter } from "./webhook.routes";

export const routes: Router = Router();

routes.use(
    "/",
    userRouter,
    appInfoRouter,
    vendorRouter,
    servicesRouter,
    categoriesRouter,
    fileRouter,
    badgesRouter
);

routes.use("/subscriptionConfigs", subscriptionConfigsRouter);

routes.use("/cities", citiesRouter);
routes.use("/webhook", webhookRouter);