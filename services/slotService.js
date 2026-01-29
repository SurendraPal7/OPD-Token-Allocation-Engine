import Slot from "../models/Slot.js";

async function findCurrentOrNextOpenSlot(doctorId, now = new Date()) {
  return Slot.findOne({
    doctorId,
    status: "OPEN",
    endTime: { $gt: now }
  }).sort({ startTime: 1 });
}

export { findCurrentOrNextOpenSlot };
