import joi from "joi";
import { generalFields } from "../../middlewares/validation.middleware.js";

export const loginSchema = {
	body: joi.object({
		email: generalFields.email.required(),
		password: joi.string().required(),
	}),
};

export const addAdminSchema = {
	body: joi.object({
		name: generalFields.userName.required(),
		email: generalFields.email.required(),
		password: generalFields.password.required(),
		confirmationPassword: generalFields.confirmationPassword.required(),
		role: joi.string().valid("admin", "superadmin").default("admin"),
	}),
};

export const updateAdminSchema = {
	body: joi.object({
		id: generalFields.id.required(),
		name: generalFields.userName,
		email: generalFields.email,
		role: joi.string().valid("admin", "superadmin"),
		isActive: joi.boolean(),
		password: generalFields.password,
		confirmationPassword: joi.string().valid(joi.ref("password")),
	}),
};

export const removeAdminSchema = {
	body: joi.object({
		id: generalFields.id.required(),
	}),
};
