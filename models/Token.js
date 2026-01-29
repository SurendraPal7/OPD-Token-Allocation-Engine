import mongoose from "mongoose";

const tokenSchema = new mongoose.Schema(
  {
    tokenCode: { type: String, required: true, unique: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    slotId: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true },
    patientName: { type: String, required: true },
    source: {
      type: String,
      enum: ["ONLINE", "WALK_IN", "PAID_PRIORITY", "FOLLOW_UP", "EMERGENCY"],
      required: true
    },
    priorityScore: { type: Number, required: true },
    status: {
      type: String,
      enum: ["CONFIRMED", "WAITING", "CANCELLED", "NO_SHOW", "SERVED"],
      default: "CONFIRMED"
    },
    position: { type: Number, default: null }
  },
  { timestamps: true }
);

const Token = mongoose.model("Token", tokenSchema);
export default Token;
