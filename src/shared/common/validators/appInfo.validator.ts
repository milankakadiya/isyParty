import * as Joi from "joi";

export default {
	type: "object",
	properties: {},
} as const;

export const saveAppInfoSchema = Joi.object({
	id: Joi.number().required(), // This is to differentiate if its aboutApp, privacyPolicy or termsOfUse
	content: Joi.string().allow("", null).optional(),
});
