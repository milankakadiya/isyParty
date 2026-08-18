import { badgesController } from "@src/controllers";
import { Router, Request, Response } from "express";

export const badgesRouter: Router = Router();

badgesRouter.post("/createNewBadge", (...args: [Request, Response]) =>
    badgesController.createNewBadge(...args)
);

badgesRouter.post("/updateBadge", (...args: [Request, Response]) =>
    badgesController.updateBadge(...args)
);

badgesRouter.post("/updateBadgeStatus", (...args: [Request, Response]) =>
    badgesController.updateBadgeStatus(...args)
);

badgesRouter.get("/getAllBadges", (...args: [Request, Response]) =>
    badgesController.getAllBadges(...args)
);

