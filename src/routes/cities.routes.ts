import { citiesController } from "@src/controllers";
import { authenticateUser } from "@src/shared/authMiddleware";
import { authorizeUser } from "@src/shared/authorizeMiddleware";
import { Router } from "express";

export const citiesRouter: Router = Router();

citiesRouter.post("/create", authenticateUser, authorizeUser(['admin']), citiesController.createCity);

citiesRouter.get("/all",
    // authenticateUser, authorizeUser(['admin', 'vendor']),
    citiesController.getAllCities);