import * as Joi from "joi";

export default {
    type: "object",
    properties: {},
} as const;

export const createNewBadgeSchema = Joi.object({
    minViews: Joi.number().required(),
    title: Joi.string().required(),
    icon: Joi.string().required(),
});

export const updateBadgeSchema = Joi.object({
    id: Joi.number().required(),
    minViews: Joi.number().required(),
    title: Joi.string().required(),
    icon: Joi.string().required(),
});

export const updateBadgeStatusSchema = Joi.object({
    id: Joi.number().required(),
    isDelete: Joi.boolean().required(),
});
