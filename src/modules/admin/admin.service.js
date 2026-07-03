import TeamMember from "../../DB/models/team.model.js";
import cloudinary from "../../utils/multer/cloudinary.js";
import jwt from "jsonwebtoken";
import Admin from "../../DB/models/admin.model.js";
import { asyncHandler } from "../../utils/response/error.js";
import { compareHash } from "../../utils/security/hashing.js";
import { appConfig } from "../../../config/config.service.js";


// ======================. admin


const generateToken = (id, role) =>
	jwt.sign({ id, role }, appConfig.tokenSignature, { expiresIn: "7d" });

// @route POST /api/admin/login
// @access Public
export const loginAdmin = asyncHandler(async (req, res, next) => {
	const { email, password } = req.body;
	
	const admin = await Admin.findOne({ email }).select("+password");	
	
	if (!admin || !(await compareHash({plainText: password, hashed: admin.password}))) {
		return next(new Error("Invalid credentials", { cause: 401 }));
	}


	admin.lastLogin = new Date();
	await admin.save();

	const token = generateToken(admin._id, admin.role);

	return res.status(200).json({
		success: true,
		token,
		data: {
			id: admin._id,
			userName: admin.userName,
			email: admin.email,
			role: admin.role,
		},
	});
});

// @route POST /api/admin/manage
// @access Superadmin only
export const addAdmin = asyncHandler(async (req, res, next) => {
	const { name, email, password, role } = req.body;

	const existing = await Admin.findOne({ email });
	if (existing) {
		return next(
			new Error("Admin with this email already exists", { cause: 409 }),
		);
	}

	const newAdmin = await Admin.create({
		name,
		email,
		password,
		role: role === "superadmin" ? "superadmin" : "admin",
	});

	return res.status(201).json({
		success: true,
		data: {
			id: newAdmin._id,
			userName: newAdmin.userName,
			email: newAdmin.email,
			role: newAdmin.role,
		},
	});
});

// @route GET /api/admin/manage
// @access Superadmin only
export const getAllAdmins = asyncHandler(async (req, res, next) => {
	const admins = await Admin.find().sort({ createdAt: -1 });
	return res
		.status(200)
		.json({ success: true, count: admins.length, data: admins });
});

export const getAdmin = asyncHandler(async (req, res, next) => {
	const { id } = req.params;

	const admin = await Admin.findById(id);
	if (!admin) {
		return next(new Error("Admin not found", { cause: 404 }));
	}

	return res.status(200).json({ success: true, data: admin });
});
// @route PUT /api/admin/manage/:id
// @access Superadmin only
export const updateAdmin = asyncHandler(async (req, res, next) => {
	const { id } = req.params;
	const { name, email, role, isActive, password } = req.body;

	const admin = await Admin.findById(id);
	if (!admin) {
		return next(new Error("Admin not found", { cause: 404 }));
	}

	if (
		admin._id.toString() === req.user._id.toString() &&
		role &&
		role !== "superadmin"
	) {
		return next(new Error("You cannot change your own role", { cause: 400 }));
	}

	admin.name = name ?? admin.name;
	admin.email = email ?? admin.email;
	admin.role = role ?? admin.role;
	if (typeof isActive === "boolean") admin.isActive = isActive;
	if (password) admin.password = password;

	const updated = await admin.save();

	return res.status(200).json({
		success: true,
		data: {
			id: updated._id,
			userName: updated.userName,
			email: updated.email,
			role: updated.role,
			isActive: updated.isActive,
		},
	});
});

// @route DELETE /api/admin/manage/:id
// @access Superadmin only
export const removeAdmin = asyncHandler(async (req, res, next) => {
	const { id } = req.params;

	if (id === req.user._id.toString()) {
		return next(
			new Error("You cannot delete your own account", { cause: 400 }),
		);
	}

	const admin = await Admin.findById(id);
	if (!admin) {
		return next(new Error("Admin not found", { cause: 404 }));
	}

	await admin.deleteOne();
	return res.status(200).json({ success: true, message: "Admin removed" });
});

///.     =======================. team
// @desc Add team member
export const addTeamMember = async (req, res) => {
	try {
		const { name, position, description, rank } = req.body;

		if (!name || !position) {
			return res.status(400).json({ error: "Name and position are required" });
		}

		let photo = null;
		if (req.file) {
			const result = await cloudinary.uploader.upload(req.file.path, {
				folder: "team-members",
			});
			photo = { secure_url: result.secure_url, public_id: result.public_id };
		}

		const newMember = new TeamMember({
			name,
			position,
			description,
			rank,
			photo,
		});
		const saved = await newMember.save();

		res.status(201).json({ success: true, data: saved });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

// @desc Update team member
export const updateTeamMember = async (req, res) => {
	try {
		const { id } = req.params;
		const { name, position, description, rank } = req.body;

		const member = await TeamMember.findById(id);
		if (!member) {
			return res.status(404).json({ error: "Team member not found" });
		}

		if (req.file) {
			// delete old image from Cloudinary if one exists
			if (member.photo?.public_id) {
				await cloudinary.uploader.destroy(member.photo.public_id);
			}
			const result = await cloudinary.uploader.upload(req.file.path, {
				folder: "team-members",
			});
			member.photo = {
				secure_url: result.secure_url,
				public_id: result.public_id,
			};
		}

		member.name = name ?? member.name;
		member.position = position ?? member.position;
		member.description = description ?? member.description;
		member.rank = rank ?? member.rank;

		const updated = await member.save();
		res.status(200).json({ success: true, data: updated });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

// @desc Remove team member
export const removeTeamMember = async (req, res) => {
	try {
		const { id } = req.params;

		const member = await TeamMember.findById(id);
		if (!member) {
			return res.status(404).json({ error: "Team member not found" });
		}

		if (member.photo?.public_id) {
			await cloudinary.uploader.destroy(member.photo.public_id);
		}

		await member.deleteOne();
		res.status(200).json({ success: true, message: "Team member removed" });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};

// @desc Get all team members
export const getAllTeamMembers = async (req, res) => {
	try {
		const members = await TeamMember.find().sort({ createdAt: -1 });
		res
			.status(200)
			.json({ success: true, count: members.length, data: members });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
};
