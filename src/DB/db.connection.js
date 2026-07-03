import mongoose from "mongoose";
import { appConfig } from "../../config/config.service.js";

const connectDB = async () => {
	try {
		console.log(appConfig.DB_URI);
		
		await mongoose.connect(appConfig.DB_URI);
		console.log("MongoDB connected");
	} catch (error) {
		console.error("MongoDB connection error:", error);
		process.exit(1);
	}
}; 

export default connectDB;