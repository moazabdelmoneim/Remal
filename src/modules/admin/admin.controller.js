import express from "express";
import  Admin  from "../../DB/models/admin.model.js";
import { uploadCloud } from "../../utils/multer/cloud.multer.js";
import { validation } from "../../middlewares/validation.middleware.js";
import {
	authentication,
	authorization,
} from "../../middlewares/auth.middleware.js";
import {
	loginSchema,
	addAdminSchema,
	updateAdminSchema,
	removeAdminSchema,
} from "./admin.validation.js";
import {
	addTeamMember,
	getAllTeamMembers,
	updateTeamMember,
	removeTeamMember,
	loginAdmin,
	addAdmin,
	getAllAdmins,
	getAdmin,
	updateAdmin,
	removeAdmin,

} from "./admin.service.js";





const router = express.Router();


/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin authentication and management
 */



const allowedExtensions = {
	image: ["image/png", "image/jpeg", "image/jpg", "image/webp"],
};





// =========================== admin endpoints ===========================

// login endpoint

// create a new admin

router.post("/",async (req, res, next) => {
	const { name, email, password } = req.body;

	const superAdmin = await Admin.create({
		name,
		email,
		password,
		role: "superadmin",
	});

	return res.status(201).json({ success: true, data: superAdmin });
})

// Public

/**
 * @swagger
 * /admin/login:
 *   post:
 *     summary: Admin login
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@example.com
 *               password:
 *                 type: string
 *                 example: MyStr0ng@Pass
 *     responses:
 *       200:
 *         description: Login successful, returns JWT token
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", validation(loginSchema.body), loginAdmin);

// Superadmin only

/**
 * @swagger
 * /admin/manage:
 *   get:
 *     summary: Get all admins (superadmin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of admins
 *       403:
 *         description: Forbidden - superadmin only
 *   post:
 *     summary: Add a new admin (superadmin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userName, email, password, confirmationPassword]
 *             properties:
 *               userName:
 *                 type: string
 *                 example: JOHNDOE
 *               email:
 *                 type: string
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 example: MyStr0ng@Pass
 *               confirmationPassword:
 *                 type: string
 *                 example: MyStr0ng@Pass
 *               role:
 *                 type: string
 *                 enum: [admin, superadmin]
 *     responses:
 *       201:
 *         description: Admin created
 *       409:
 *         description: Admin already exists
 */
router.get(
	"/manage",
	authentication(),
	authorization(["superadmin"]),
	getAllAdmins,
);
router.post(
	"/add",
	authentication(),
	authorization(["superadmin"]),
	validation(addAdminSchema.body),
	addAdmin,
);
// get a specific admin by id



/**
 * @swagger
 * /admin/manage/{id}:
 *   put:
 *     summary: Update an admin (superadmin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [admin, superadmin]
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Admin updated
 *       404:
 *         description: Admin not found
 *   delete:
 *     summary: Remove an admin (superadmin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Admin removed
 *       404:
 *         description: Admin not found
 */


router.get(
	"/manage/:id",
	authentication(),
	authorization(["superadmin"]),
	getAdmin,
);
router.put(
	"/manage/:id",
	authentication(),
	authorization(["superadmin"]),
	validation(updateAdminSchema.body),
	updateAdmin,
);
router.delete(
	"/manage/:id",
	authentication(),
	authorization(["superadmin"]),
	validation(removeAdminSchema.body),
	removeAdmin,
);









//     =========================== team endpoints ===========================

router.get("/team", getAllTeamMembers);

router.post(
	"/team",
	authentication,
	uploadCloud(allowedExtensions.image).single("photo"),
	addTeamMember,
);

router.put(
	"/team/:id",
	authentication,
	uploadCloud(allowedExtensions.image).single("photo"),
	updateTeamMember,
);

router.delete("/team/:id", authentication, removeTeamMember);

export default router;
