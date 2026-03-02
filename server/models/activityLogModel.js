import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      enum: ["signup", "login", "logout"],
      required: true,
    },
  },
  { timestamps: true },
);

const activityLogModel =
  mongoose.models.activity_logs ||
  mongoose.model("activity_logs", activityLogSchema);

export default activityLogModel;
