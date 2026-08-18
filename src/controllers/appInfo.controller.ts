import { AppInfoService } from "@src/services/appInfo.service";
import { saveAppInfoSchema } from "@src/shared/common/validators/appInfo.validator";
import { Request, Response } from "express";

export class AppInfoController {
	/**
	 * @param __service
	 */

	public constructor(public __service: AppInfoService) { }
	/**
	 *
	 * @param req
	 * @param res
	 * @param next
	 */

	public saveAppInfo = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "App info successfully added.";
			const data = await saveAppInfoSchema.validateAsync(body);
			const response: any = await this.__service.saveAppInfo(data);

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

	public getAppInfo = async (req: Request, res: Response) => {
		try {
			let message = "App info successfully fetched.";
			const response: any = await this.__service.getAppInfo();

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

	public getApprovalReqStats = async (req: Request, res: Response) => {
		try {
			let message = "Approval Request count successfully fetched.";
			const response: any = await this.__service.getApprovalReqStats();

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

	public getDashboardStats = async (req: Request, res: Response) => {
		try {
			let message = "Dashboard Stats successfully fetched.";
			const response: any = await this.__service.getDashboardStats();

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


}
