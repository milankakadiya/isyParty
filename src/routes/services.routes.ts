import { servicesController } from "@src/controllers";
import { authenticateUser } from "@src/shared/authMiddleware";
import { Router, Request, Response } from "express";

export const servicesRouter: Router = Router();

servicesRouter.post("/createService", (...args: [Request, Response]) =>
  servicesController.createService(...args)
);

servicesRouter.get("/getAllServices", (...args: [Request, Response]) =>
  servicesController.getAllServices(...args)
);

servicesRouter.get("/getAllServicesImages", (...args: [Request, Response]) =>
  servicesController.getAllServicesImages(...args)
);

servicesRouter.get("/getServiceInfoById", (...args: [Request, Response]) =>
  servicesController.getServiceInfoById(...args)
);

servicesRouter.get("/getAllServiceApprovalReq", (...args: [Request, Response]) =>
  servicesController.getAllServiceApprovalReq(...args)
);

servicesRouter.put("/updateServiceStatus", (...args: [Request, Response]) =>
  servicesController.updateServiceStatus(...args)
);

servicesRouter.post("/updateService", (...args: [Request, Response]) =>
  servicesController.updateService(...args)
);

servicesRouter.post("/updateServiceSuspendStatus", (...args: [Request, Response]) =>
  servicesController.updateServiceSuspendStatus(...args)
);

servicesRouter.put("/updateServiceApprovalStatus", (...args: [Request, Response]) =>
  servicesController.updateServiceApprovalStatus(...args)
);

servicesRouter.get("/getAllUpdateServiceApprovalReq", (...args: [Request, Response]) =>
  servicesController.getAllUpdateServiceApprovalReq(...args)
);

servicesRouter.get("/getUpdateServiceInfoById", (...args: [Request, Response]) =>
  servicesController.getUpdateServiceInfoById(...args)
);

servicesRouter.post("/addReview", (...args: [Request, Response]) =>
  servicesController.addReview(...args)
);

servicesRouter.post("/reportTheReview", (...args: [Request, Response]) =>
  servicesController.reportTheReview(...args)
);

servicesRouter.post("/deleteReview", (...args: [Request, Response]) =>
  servicesController.deleteReview(...args)
);

servicesRouter.get("/getAllReviewReports", (...args: [Request, Response]) =>
  servicesController.getAllReviewReports(...args)
);

servicesRouter.delete("/service/:serviceId", authenticateUser, servicesController.deleteService)