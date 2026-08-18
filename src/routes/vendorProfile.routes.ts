import { vendorController } from "@src/controllers";
import { authenticateUser } from "@src/shared/authMiddleware";
import { authorizeUser } from "@src/shared/authorizeMiddleware";
import { Router, Request, Response } from "express";

export const vendorRouter: Router = Router();

vendorRouter.post("/createStore", (...args: [Request, Response]) =>
  vendorController.createStore(...args)
);

vendorRouter.post("/updateStore", (...args: [Request, Response]) =>
  vendorController.updateStore(...args)
);

vendorRouter.get("/getAllBussinessApprovalReq", (...args: [Request, Response]) =>
  vendorController.getAllBussinessApprovalReq(...args)
);

vendorRouter.put("/updateBussinessProfileStatus", (...args: [Request, Response]) =>
  vendorController.updateBussinessProfileStatus(...args)
);

vendorRouter.get("/getVendorProfileInfoById", (...args: [Request, Response]) =>
  vendorController.getVendorProfileInfoById(...args)
);

vendorRouter.get('/subscriptions/all', authenticateUser, authorizeUser(['admin']), vendorController.getVendorSubscriptions)

