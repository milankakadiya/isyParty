import * as Joi from "joi";

export default {
	type: "object",
	properties: {},
} as const;

export const createCitySchema = Joi.object({
	name: Joi.string().required(),
});