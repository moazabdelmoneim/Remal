import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, "Name is required"],
			trim: true,
			maxlength: 100,
		},
		position: {
			type: String,
			required: [true, "Position is required"],
			trim: true,
			maxlength: 100,
		},
		info: {
			type: String,
			trim: true,
			maxlength: 500,
			default: "",
		},
		email: {
			type: String,
			trim: true,
		},
		photo: {
			type: String, 
			required: [true, "Photo is required"],
		},
		expertise:[
			{type: String,}
		]
	},
	{
		timestamps: true, 
	},
);

const teamModel = mongoose.model("Team", teamSchema);

export default teamModel;