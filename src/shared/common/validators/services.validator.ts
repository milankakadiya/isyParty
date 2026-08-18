import * as Joi from "joi";

export default {
  type: "object",
  properties: {},
} as const;

export const createServicesSchema = Joi.object({
  serviceCategoryId: Joi.number().required(),
  title: Joi.string().required(),
  capacity: Joi.number().optional(),
  price: Joi.number().optional(),
  about: Joi.string().required(),
  media: Joi.array().optional(),
  // media2: Joi.array().required(),
  latitude: Joi.string().allow(null, "").optional(),
  longitude: Joi.string().allow(null, "").optional(),
  latitude2: Joi.string().allow(null, "").optional(),
  longitude2: Joi.string().allow(null, "").optional(),
  address: Joi.string().allow(null, "").optional(),
  city: Joi.number().integer().required(),
  address2: Joi.string().allow(null, "").optional(),
  userId: Joi.number().required(),
  vendorId: Joi.number().required(),
});

export const updateServicesSchema = Joi.object({
  serviceId: Joi.number().required(),
  serviceCategoryId: Joi.number().required(),
  title: Joi.string().required(),
  price: Joi.number().optional(),
  capacity: Joi.number().required(),
  about: Joi.string().required(),
  media: Joi.array().required(),
  latitude: Joi.string().allow(null, "").optional(),
  longitude: Joi.string().allow(null, "").optional(),
  address: Joi.string().allow(null, "").optional(),
  city: Joi.number().integer().allow("", null).required(),
  userId: Joi.number().required(),
  vendorId: Joi.number().required(),
});

export const UserIdDefaultSchema = Joi.object({
  userId: Joi.number().required(),
  roleId: Joi.number().required(),
  filterText: Joi.string().allow(" ").optional(),
  categories: Joi.number().allow(" ").optional(),
  cityId: Joi.number().allow(" ").optional(),
  lat: Joi.number().optional(),
  long: Joi.number().optional(),
});

export const ServiceIdDefaultSchema = Joi.object({
  serviceId: Joi.number().required(),
  userId: Joi.number().required(),
});

export const updateServiceStatusSchema = Joi.object({
  serviceId: Joi.number().required(),
  isApproved: Joi.boolean().required(),
});

export const updateServiceSuspendStatusSchema = Joi.object({
  serviceId: Joi.number().required(),
  days: Joi.number().allow("", null).optional(),
  isSuspend: Joi.boolean().required(),
});

export const updateServiceApprovalStatusSchema = Joi.object({
  serviceId: Joi.number().required(),
  isApproved: Joi.boolean().required(),
});
