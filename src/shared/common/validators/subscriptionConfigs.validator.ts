import * as Joi from "joi";

export default {
    type: "object",
    properties: {},
} as const;

export const createSubscriptionConfigsSchema = Joi.object({
    skuId: Joi.string().required(),
    serviceCount: Joi.number().required(),
    price: Joi.number().positive().required(),
});

export const updateSubscriptionConfigsSchema = Joi.object({
    id: Joi.number().required(),
    serviceCount: Joi.number().required(),
    price: Joi.number().positive().required(),
});
