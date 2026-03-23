import express from "express";
import { appConfig } from "../config/config.service.js";

const bootstrab = () => {
	const app = express();
	const port = appConfig.port;
	app.listen(port, () => {
		console.log(`app is listening on port : ${port}`);
	});
};
export default bootstrab;
