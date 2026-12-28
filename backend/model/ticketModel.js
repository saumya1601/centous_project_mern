import mongoose from "mongoose";

// model keys are : id , title , description , priority = low , medium , high , status = open ,in_progress , resolved , createdAt , updatedAt

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      cast: "Title must be text",
      trim: true,
      required: [true, "Title is required"],
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [100, "Title must be at most 100 characters"],
    },
    description: { type: String, cast: "Description must be text", trim: true, default: "" },

    priority: {
      type: String,
      cast: "Priority must be text",
      required: [true, "Priority is required"],
      enum: { values: ["low", "medium", "high"], message: "Priority must be low, medium or high" },
    },

    status: { type: String, enum: ["open", "in_progress", "resolved"], default: "open" },
  },

  {
    timestamps: true,
  }
);

export default mongoose.model("Ticket", ticketSchema);

