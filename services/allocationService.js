import Token from "../models/Token.js";
import Slot from "../models/Slot.js";
import { getPriorityScore } from "../utils/priority.js";
import { findCurrentOrNextOpenSlot } from "./slotService.js";

function generateTokenCode() {
  return "T-" + Math.random().toString(36).substring(2, 8).toUpperCase();
}

async function getConfirmedCount(slotId) {
  return Token.countDocuments({ slotId, status: "CONFIRMED" });
}

async function assignPositions(slotId) {
  const confirmed = await Token.find({ slotId, status: "CONFIRMED" }).sort({
    priorityScore: -1,
    createdAt: 1
  });

  for (let i = 0; i < confirmed.length; i++) {
    confirmed[i].position = i + 1;
    await confirmed[i].save();
  }
}

async function moveTopWaitingToConfirmed(slotId) {
  const slot = await Slot.findById(slotId);
  if (!slot) return;

  const confirmedCount = await getConfirmedCount(slotId);
  if (confirmedCount >= slot.capacity) return;

  const nextWaiting = await Token.findOne({
    slotId,
    status: "WAITING"
  }).sort({ priorityScore: -1, createdAt: 1 });

  if (!nextWaiting) return;

  nextWaiting.status = "CONFIRMED";
  await nextWaiting.save();

  await assignPositions(slotId);
}

async function allocateToken({ doctorId, patientName, source }) {
  const priorityScore = getPriorityScore(source);

  const slot = await findCurrentOrNextOpenSlot(doctorId);
  if (!slot) {
    throw new Error("No open slot available for this doctor");
  }

  const confirmedCount = await getConfirmedCount(slot._id);

  if (confirmedCount < slot.capacity) {
    const token = await Token.create({
      tokenCode: generateTokenCode(),
      doctorId,
      slotId: slot._id,
      patientName,
      source,
      priorityScore,
      status: "CONFIRMED"
    });

    await assignPositions(slot._id);

    return { token, note: "Confirmed in slot" };
  }

  if (source === "EMERGENCY") {
    const lowestConfirmed = await Token.findOne({
      slotId: slot._id,
      status: "CONFIRMED"
    }).sort({ priorityScore: 1, createdAt: -1 });

    if (lowestConfirmed) {
      lowestConfirmed.status = "WAITING";
      await lowestConfirmed.save();
    }

    const token = await Token.create({
      tokenCode: generateTokenCode(),
      doctorId,
      slotId: slot._id,
      patientName,
      source,
      priorityScore,
      status: "CONFIRMED"
    });

    await assignPositions(slot._id);

    return { token, note: "Emergency inserted (preempted low priority)" };
  }

  const token = await Token.create({
    tokenCode: generateTokenCode(),
    doctorId,
    slotId: slot._id,
    patientName,
    source,
    priorityScore,
    status: "WAITING"
  });

  return { token, note: "Slot full, added to waiting list" };
}

async function cancelToken(tokenId) {
  const token = await Token.findById(tokenId);
  if (!token) throw new Error("Token not found");

  if (["CANCELLED", "NO_SHOW", "SERVED"].includes(token.status)) {
    return { token, note: `Token already ${token.status}` };
  }

  token.status = "CANCELLED";
  await token.save();

  await moveTopWaitingToConfirmed(token.slotId);

  return { token, note: "Cancelled and reallocated waiting token (if any)" };
}

async function markNoShow(tokenId) {
  const token = await Token.findById(tokenId);
  if (!token) throw new Error("Token not found");

  if (token.status !== "CONFIRMED") {
    return { token, note: "Only confirmed tokens can be marked no-show" };
  }

  token.status = "NO_SHOW";
  await token.save();

  await moveTopWaitingToConfirmed(token.slotId);

  return { token, note: "No-show marked and reallocated waiting token (if any)" };
}

export {
  allocateToken,
  cancelToken,
  markNoShow,
  assignPositions
};
