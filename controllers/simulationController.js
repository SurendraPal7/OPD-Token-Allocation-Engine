import Doctor from "../models/Doctor.js";
import Slot from "../models/Slot.js";
import Token from "../models/Token.js";
import { allocateToken } from "../services/allocationService.js";

function addMinutes(date, minutes) {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() + minutes);
  return d;
}

async function simulateDay(req, res) {
  try {
    await Token.deleteMany({});
    await Slot.deleteMany({});
    await Doctor.deleteMany({});

    const doctors = await Doctor.insertMany([
      { name: "Dr Surendra", department: "ENT" },
      { name: "Dr Anushka", department: "General" },
      { name: "Dr Akash", department: "Ortho" }
    ]);

    const now = new Date();
    now.setSeconds(0, 0);

    const slotsToCreate = [];

    for (const doc of doctors) {
      let start = new Date(now);

      for (let i = 0; i < 3; i++) {
        const end = addMinutes(start, 60);

        slotsToCreate.push({
          doctorId: doc._id,
          startTime: start,
          endTime: end,
          capacity: 5,
          status: "OPEN"
        });

        start = end;
      }
    }

    await Slot.insertMany(slotsToCreate);

    const sources = ["ONLINE", "WALK_IN", "FOLLOW_UP", "PAID_PRIORITY"];
    const logs = [];

    for (let i = 1; i <= 18; i++) {
      const doc = doctors[i % doctors.length];
      const source = sources[i % sources.length];

      const result = await allocateToken({
        doctorId: doc._id,
        patientName: `Patient-${i}`,
        source
      });

      logs.push({
        patientName: `Patient-${i}`,
        doctorName: doc.name,
        source,
        status: result.token.status,
        note: result.note,
        tokenCode: result.token.tokenCode
      });
    }

    const emergencyDoc = doctors[0];

    const emergencyResult = await allocateToken({
      doctorId: emergencyDoc._id,
      patientName: "Emergency-1",
      source: "EMERGENCY"
    });

    logs.push({
      patientName: "Emergency-1",
      doctorName: emergencyDoc.name,
      source: "EMERGENCY",
      status: emergencyResult.token.status,
      note: emergencyResult.note,
      tokenCode: emergencyResult.token.tokenCode
    });

    return res.json({
      message: "Simulation completed for 1 OPD day!",
      doctors,
      createdSlots: slotsToCreate.length,
      logs
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

export { simulateDay };
