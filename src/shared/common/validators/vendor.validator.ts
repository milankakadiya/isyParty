import * as Joi from "joi";

export default {
	type: "object",
	properties: {},
} as const;

export const createStoreSchema = Joi.object({
	business: Joi.string().required(),
	address: Joi.string().optional(),
	city: Joi.number().integer().required(),
	zipCode: Joi.string().length(5).required(),
	taxId: Joi.string().allow("", null).optional(),
	userId: Joi.number().integer().required(),
});

export const updateStoreSchema = Joi.object({
	business: Joi.string().allow("", null).optional(),
	address: Joi.string().allow("", null).optional(),
	city: Joi.number().integer().allow("", null).optional(),
	zipCode: Joi.string().length(5).allow("", null).optional(),
	taxId: Joi.string().allow("", null).optional(),
	userId: Joi.number().integer().required(),
	id: Joi.number().integer().required(),
});
