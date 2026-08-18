import * as Joi from "joi";

export default {
	type: "object",
	properties: {},
} as const;

export const editProfileSchema = Joi.object({
	userId: Joi.number().integer().required(),
	fullName: Joi.string().optional(),
	phone: Joi.string().allow("", null).optional(),
	address: Joi.string().allow("", null).optional(),
	profile: Joi.string().allow("", null).optional(),
});

export const updateUserSettingsSchema = Joi.object({
	userId: Joi.number().integer().required(),
	receiveNotifications: Joi.boolean().optional(),
	allowLocationAccess: Joi.boolean().optional(),
});

export const getUserSettingsSchema = Joi.object({
	userId: Joi.number().integer().required()
});

export const deleteAccountSchema = Joi.object({
	userId: Joi.number().integer().required()
});

export const serviceLikeSchema = Joi.object({
	userId: Joi.number().integer().required(),
	serviceId: Joi.number().integer().required()
});

export const createAccountSchema = Joi.object({
	email: Joi.string().required(),
	phone: Joi.string().required(),
	password: Joi.string().required(),
	confirmPassword: Joi.string().required(),
	fullName: Joi.string().required(),
});

export const updateUserBasicDetailsSchema = Joi.object({
	fullName: Joi.string().optional(),
	phone: Joi.number().integer().required(),
});

export const loginWithSocialAccountSchema = Joi.object({
	fullName: Joi.string().optional(),
	loginType: Joi.string().required(),
	identityToken: Joi.string().required(),
});

export const resendOtpSchema = Joi.object({
	userId: Joi.number().integer().required(),
	atLogin: Joi.boolean().required(),
});

export const validateOtpSchema = Joi.object({
	userId: Joi.number().integer().required(),
	OTP: Joi.number().integer().required(),
	atLogin: Joi.boolean().required(),
});

export const forgotPasswordSchema = Joi.object({
	email: Joi.string().required(),
});

export const changePasswordSchema = Joi.object({
	// id: Joi.number().integer().required(),
	password: Joi.string().required(),
	confirmPassword: Joi.string().required(),
});

export const updatePasswordSchema = Joi.object({
	id: Joi.number().integer().required(),
	password: Joi.string().required(),
	newPassword: Joi.string().required(),
});

export const getAllUsersSchema = Joi.object({
	roleId: Joi.number().integer().required(),
	filter: Joi.string().allow(null, "").optional(),
});

export const getUserDetailsByIdSchema = Joi.object({
	userId: Joi.number().integer().required(),
	roleId: Joi.number().integer().required(),
});

export const addNewUserByAdminSchema = Joi.object({
	roleId: Joi.number().integer().required(),
	fullName: Joi.string().required(),
	email: Joi.string().required(),
	phone: Joi.number().integer().required(),
	password: Joi.string().required(),
});

export const addUserRoleSchema = Joi.object({
	id: Joi.number().integer().required(),
	roleId: Joi.number().integer().required(),
});

export const loginUserSchema = Joi.object({
	email: Joi.string().required(),
	password: Joi.string().required(),
});

export const updateUserStatusSchema = Joi.object({
	userId: Joi.number().integer().required(),
	days: Joi.number().integer().allow("", null).optional(),
	isSuspend: Joi.boolean().required(),
});

export const likeServiceSchema = Joi.object({
	customerId: Joi.number().integer().required(),
	serviceId: Joi.number().integer().required(),
	vendorId: Joi.number().integer().required(),
	isLike: Joi.boolean().required(),
});

export const customerIdDefaultSchema = Joi.object({
	customerId: Joi.number().integer().required(),
});

export const getFavoriteServicesSchema = Joi.object({
	customerId: Joi.number().integer().required(),
	categoryId: Joi.number().integer().allow("", null).optional(),
});

export const requestQuoteSchema = Joi.object({
	customerId: Joi.number().integer().required(),
	vendorId: Joi.number().integer().required(),
	name: Joi.string().required(),
	email: Joi.string().required(),
	phone: Joi.string().required(),
	noOfGuests: Joi.string().required(),
	message: Joi.string().required(),
	date: Joi.string().required(),
});

export const updateVirtualCardStatusSchema = Joi.object({
	id: Joi.number().integer().required(),
	isDelete: Joi.boolean().required(),
});

export const createVirtualCardSchema = Joi.object({
	virtualCardCategoryId: Joi.number().integer().required(),
	image: Joi.string().required(),
});

export const saveTokenSchema = Joi.object({
	userId: Joi.number().integer().required(),
	roleId: Joi.number().integer().optional(),
	token: Joi.string().required(),
});

export const sendPushNotificationsSchema = Joi.object({
	title: Joi.string().required().messages({
		"string.empty": "Title is required",
	}),
	body: Joi.string().required().messages({
		"string.empty": "Body is required",
	}),
	sendTo: Joi.array()
		.items(
			Joi.object({
				id: Joi.number().required().messages({
					"number.base": "ID must be a number",
					"any.required": "ID is required in each sendTo object",
				}),
				roleId: Joi.number().required().messages({
					"number.base": "Role ID must be a number",
					"any.required": "Role ID is required in each sendTo object",
				}),
				name: Joi.string().optional().messages({
					"string.empty": "Name is required",
				}),
			})
		)
		.allow(null) // This allows `sendTo` to be `null`
		.optional() // `sendTo` is optional
		.messages({
			"array.base": "sendTo must be an array or null",
		}),
	isSendToAll: Joi.boolean().optional().messages({
		"boolean.base": "isSendToAll must be a boolean",
	}),
	image: Joi.string().allow(null, "").optional().messages({
		"string.base": "Image must be a string",
	}),
});