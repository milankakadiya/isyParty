import { Router, Request, Response } from "express";
import { appInfoController } from "../controllers";

export const appInfoRouter: Router = Router();

appInfoRouter.post("/saveAppInfo", (...args: [Request, Response]) =>
  appInfoController.saveAppInfo(...args)
);

appInfoRouter.get("/getAppInfo", (...args: [Request, Response]) =>
  appInfoController.getAppInfo(...args)
);

appInfoRouter.get("/getApprovalReqStats", (...args: [Request, Response]) =>
  appInfoController.getApprovalReqStats(...args)
);


appInfoRouter.get("/getDashboardStats", (...args: [Request, Response]) =>
  appInfoController.getDashboardStats(...args)
);

