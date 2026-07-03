import swaggerJSDoc from "swagger-jsdoc";

const options = {
	definition: {
		openapi: "3.0.0",
		info: {
			title: "Portfolio Remal API",
			version: "1.0.0",
			description:
				"API documentation for the admin dashboard and leaderboard/team member management in Remal",
		},
		servers: [{ url: "http://localhost:3000", description: "Local server" }],
		components: {
			securitySchemes: {
				bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
			},
		},
		security: [{ bearerAuth: [] }],
	},
	// scans every *.router.js / *.controller.js file inside modules for @swagger comments
	apis: ["./src/modules/**/*.js"],
};

export const swaggerSpec = swaggerJSDoc(options);
