import Doctor from "../models/Doctor.js";
import Slot from "../models/Slot.js";
import Token from "../models/Token.js";

async function getDoctorSlots(req, res) {
  try {
    const { doctorId } = req.params;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const slots = await Slot.find({ doctorId }).sort({ startTime: 1 });

    const slotData = [];
    for (const slot of slots) {
      const confirmed = await Token.find({
        slotId: slot._id,
        status: "CONFIRMED"
      }).sort({ position: 1 });

      const waiting = await Token.find({
        slotId: slot._id,
        status: "WAITING"
      }).sort({ priorityScore: -1, createdAt: 1 });

      slotData.push({
        slotId: slot._id,
        startTime: slot.startTime,
        endTime: slot.endTime,
        capacity: slot.capacity,
        confirmedCount: confirmed.length,
        waitingCount: waiting.length,
        confirmed,
        waiting
      });
    }

    res.json({ doctor, slots: slotData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export { getDoctorSlots };
