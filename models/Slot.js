import mongoose from "mongoose";

const slotSchema = new mongoose.Schema(
  {
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    capacity: { type: Number, required: true, min: 1 },

    status: { type: String, enum: ["OPEN", "CLOSED"], default: "OPEN" },
    delayMinutes: { type: Number, default: 0 }
  },
  { timestamps: true }
);

slotSchema.index({ doctorId: 1, startTime: 1 });

export default mongoose.model("Slot", slotSchema);
