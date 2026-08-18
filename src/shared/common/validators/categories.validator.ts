import * as Joi from "joi";

export default {
	type: "object",
	properties: {},
} as const;

export const createNewCategorySchema = Joi.object({
	name: Joi.string().required(),
	image: Joi.string().required(),
});

export const createVirtualCardCategoriesSchema = Joi.object({
	name: Joi.string().required(),
	// image: Joi.string().required(),
});

export const updateVirtualCardCategoriesSchema = Joi.object({
	id: Joi.number().integer().required(),
	name: Joi.string().allow("", null).optional(),
	isDelete: Joi.boolean().required()
});

export const getCategoryByIdSchema = Joi.object({
	id: Joi.number().integer().required(),
	filter: Joi.string().allow("", null).optional(),
});

