import { CitiesService } from "@src/services/cities.service";
import { AuthenticatedRequest } from "@src/shared/authMiddleware";
import { createCitySchema } from "@src/shared/common/validators/cities.validator";
import { Response } from "express";

export class CitiesController {
	constructor(private __service: CitiesService) { }

	public createCity = async (req: AuthenticatedRequest, res: Response) => {
		try {
			const { body } = req;
			const data = await createCitySchema.validateAsync(body)
			const response: any = await this.__service.createCity(data);
			return res.status(200).json({
				statusCode: 200,
				message: "City created successfully.",
				response,
			});
		} catch (error: any) {
			return res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public getAllCities = async (req: AuthenticatedRequest, res: Response) => {
		try {
			const response: any = await this.__service.getAllCities();
			return res.status(200).json({
				statusCode: 200,
				message: "All Cities fetched successfully.",
				response,
			});
		} catch (error: any) {
			return res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};
}
