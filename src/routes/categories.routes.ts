import { categoriesController } from "@src/controllers";
import { authenticateUser } from "@src/shared/authMiddleware";
import { authorizeUser } from "@src/shared/authorizeMiddleware";
import { Router, Request, Response } from "express";

export const categoriesRouter: Router = Router();

categoriesRouter.post("/createNewCategory", (...args: [Request, Response]) =>
  categoriesController.createNewCategory(...args)
);
categoriesRouter.get("/getAllCategoies", (...args: [Request, Response]) =>
  categoriesController.getAllCategoies(...args)
);
categoriesRouter.get("/getAllVirtualCardCategoies", (...args: [Request, Response]) =>
  categoriesController.getAllVirtualCardCategoies(...args)
);
categoriesRouter.get("/getCategoryById", (...args: [Request, Response]) =>
  categoriesController.getCategoryById(...args)
);
categoriesRouter.post("/createVirtualCardCategories", (...args: [Request, Response]) =>
  categoriesController.createVirtualCardCategories(...args)
);
categoriesRouter.post("/updateVirtualCardCategories", (...args: [Request, Response]) =>
  categoriesController.updateVirtualCardCategories(...args)
);
categoriesRouter.delete("/category/:categoryId", authenticateUser, authorizeUser(['admin']), categoriesController.deleteServiceCategory)


