import { CategoriesService } from "@src/services/categories.service";
import { AuthenticatedRequest } from "@src/shared/authMiddleware";
import { createNewCategorySchema, createVirtualCardCategoriesSchema, getCategoryByIdSchema, updateVirtualCardCategoriesSchema } from "@src/shared/common/validators/categories.validator";
import { Request, Response } from "express";

export class CategoriesController {
	/**
	 * @param __service
	 */

	public constructor(public __service: CategoriesService) { }
	/**
	 *
	 * @param req
	 * @param res
	 * @param next
	 */

	public createNewCategory = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Category created successfully.";
			const data = await createNewCategorySchema.validateAsync(body);
			const response: any = await this.__service.createNewCategory(data);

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

	public createVirtualCardCategories = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Category created successfully.";
			const data = await createVirtualCardCategoriesSchema.validateAsync(body);
			const response: any = await this.__service.createVirtualCardCategories(data);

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

	public updateVirtualCardCategories = async (req: Request, res: Response) => {
		try {
			const { body } = req;
			let message = "Category updated successfully.";
			const data = await updateVirtualCardCategoriesSchema.validateAsync(body);
			const response: any = await this.__service.updateVirtualCardCategories(data);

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

	public getAllCategoies = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Categories fetched successfully.";
			const response: any = await this.__service.getAllCategoies(query);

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

	public getAllVirtualCardCategoies = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Categories fetched successfully.";
			const response: any = await this.__service.getAllVirtualCardCategoies(query);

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

	public getCategoryById = async (req: Request, res: Response) => {
		try {
			const { query } = req;
			let message = "Category fetched successfully.";
			const data = await getCategoryByIdSchema.validateAsync(query);
			const response: any = await this.__service.getCategoryById(data);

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


	public deleteServiceCategory = async (req: AuthenticatedRequest, res: Response) => {
		try {
			const { categoryId } = req.params
			const response: any = await this.__service.deleteServiceCategory(Number(categoryId));

			return res.status(200).json({
				statusCode: 200,
				message: "Category deleted successfully.",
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
