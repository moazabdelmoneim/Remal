import bcrypt from "bcrypt";
import { appConfig } from "../../../config/config.service.js"

export const generateHash = async ({ plainText = "", salt = appConfig.salt } = {}) => {
	console.log(salt);
	
    const saltRounds = parseInt(salt) || 8; // Default to 10 if salt is invalid
    return await bcrypt.hash(plainText, saltRounds);
};

export const compareHash = async ({ plainText, hashed }) => {
    console.log(plainText, hashed);
    return await bcrypt.compare(plainText, hashed);
};
