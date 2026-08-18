import { UserI } from "@src/models/user";
import { Services } from "@src/services/services.service";
import { AuthenticatedRequest } from "@src/shared/authMiddleware";
import { createServicesSchema, ServiceIdDefaultSchema, updateServiceApprovalStatusSchema, updateServicesSchema, updateServiceStatusSchema, updateServiceSuspendStatusSchema, UserIdDefaultSchema } from "@src/shared/common/validators/services.validator";
import { Request, Response } from "express";

export class ServicesController {
	/**
	 * @param __service
	 */

	public constructor(public __service: Services) { }
	/**
	 *
	 * @param req
	 * @param res
	 * @param next
	 */

	public createService = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Service created successfully";
			const data = await createServicesSchema.validateAsync(body);
			const response: any = await this.__service.createService(data);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public getAllServices = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Service fetched successfully";
			const data = await UserIdDefaultSchema.validateAsync(query);
			const response: any = await this.__service.getAllServices(data);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			console.log("getAllServices error ============>", error);
			console.log("getAllServices error query ============>", req.query);
			
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public getServiceInfoById = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Service fetched successfully";
			const data = await ServiceIdDefaultSchema.validateAsync(query);
			const response: any = await this.__service.getServiceInfoById(data);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public getUpdateServiceInfoById = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Service fetched successfully";
			const response: any = await this.__service.getUpdateServiceInfoById(query);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public getAllServiceApprovalReq = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Service fetched successfully";
			const response: any = await this.__service.getAllServiceApprovalReq(query);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public getAllServicesImages = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Service fetched successfully";
			const response: any = await this.__service.getAllServicesImages(query);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public updateService = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			const message = "Service updated successfully.";
			const data = await updateServicesSchema.validateAsync(body);
			const response: any = await this.__service.updateService(data);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public updateServiceStatus = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Service status updated successfully";
			const data = await updateServiceStatusSchema.validateAsync(body);
			const response: any = await this.__service.updateServiceStatus(data);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public updateServiceSuspendStatus = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Service status updated successfully";
			const data = await updateServiceSuspendStatusSchema.validateAsync(body);
			const response: any = await this.__service.updateServiceSuspendStatus(data);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public getAllUpdateServiceApprovalReq = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Update service request has been successfully fetched.";
			const response: any = await this.__service.getAllUpdateServiceApprovalReq(query);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public updateServiceApprovalStatus = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Update Request has been successfully submitted.";
			const data = await updateServiceApprovalStatusSchema.validateAsync(body);
			const response: any = await this.__service.updateServiceApprovalStatus(data);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public addReview = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Review added successfully.";
			// const data = await addReviewSchema.validateAsync(body);
			const response: any = await this.__service.addReview(body);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public reportTheReview = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Review has been reported successfully.";
			// const data = await addReviewSchema.validateAsync(body);
			const response: any = await this.__service.reportTheReview(body);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public deleteReview = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Review deleted successfully.";
			const response: any = await this.__service.deleteReview(body);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public getAllReviewReports = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Reported reviews fetched successfully.";
			const response: any = await this.__service.getAllReviewReports(query);

			res.status(200).json({
				statusCode: 200,
				message,
				response,
			});
		} catch (error: any) {
			res.status(400).send({
				statusCode: 400,
				message: error.message,
			});
		}
	};

	public deleteService = async (req: AuthenticatedRequest, res: Response) => {
		try {
			const { params: { serviceId }, user } = req;
			const message = "Service deleted successfully.";
			const response: any = await this.__service.deleteService(Number(serviceId), user as UserI);

			return res.status(200).json({
				statusCode: 200,
				message,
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
