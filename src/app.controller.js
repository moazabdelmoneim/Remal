import express from "express";
import { appConfig } from "../config/config.service.js";
import connectDB from "./DB/db.connection.js";
import adminRoutes from "./modules/admin/admin.controller.js";
import { swaggerSpec } from "./utils/swagger/swager.js";
import swaggerUi from "swagger-ui-express";
import { loginSchema } from "./modules/admin/admin.validation.js";

const bootstrab = () => {

	const app = express();
	const port = appConfig.port;
	app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));	
	app.use(express.json());
	connectDB();
	app.use("/admin",adminRoutes );
	app.listen(port, () => {
		console.log(`app is listening on port : ${port}`);
	});
};
export default bootstrab;
