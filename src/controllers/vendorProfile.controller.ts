import { VendorService } from "@src/services/vendorProfile.service";
import { createStoreSchema, updateStoreSchema } from "@src/shared/common/validators/vendor.validator";
import { Request, Response } from "express";

export class VendorController {
	/**
	 * @param __service
	 */

	public constructor(public __service: VendorService) { }
	/**
	 *
	 * @param req
	 * @param res
	 * @param next
	 */

	public createStore = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Data saved successfully.";
			const data = await createStoreSchema.validateAsync(body);
			const response: any = await this.__service.createStore(data);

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

	public updateStore = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Data saved successfully.";
			const data = await updateStoreSchema.validateAsync(body);
			const response: any = await this.__service.updateStore(body);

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

	public getAllBussinessApprovalReq = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Store approved successfully.";
			const response: any = await this.__service.getAllBussinessApprovalReq(query);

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

	public updateBussinessProfileStatus = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Store successfully created.";
			const response: any = await this.__service.updateBussinessProfileStatus(body);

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

	public getVendorProfileInfoById = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Vendor Info fetched successfully.";
			const response: any = await this.__service.getVendorProfileInfoById(query);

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
	public getVendorSubscriptions = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Subscriptions fetched successfully.";
			const response: any = await this.__service.getVendorSubscriptions(query);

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
