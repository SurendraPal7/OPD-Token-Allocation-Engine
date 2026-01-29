import {
  allocateToken,
  cancelToken,
  markNoShow
} from "../services/allocationService.js";

async function createToken(req, res) {
  try {
    const { doctorId, patientName, source } = req.body;

    if (!doctorId || !patientName || !source) {
      return res.status(400).json({ message: "doctorId, patientName, source are required" });
    }

    const result = await allocateToken({ doctorId, patientName, source });

    res.status(201).json({
      message: "Token processed successfully",
      note: result.note,
      token: result.token
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function cancel(req, res) {
  try {
    const { tokenId } = req.params;
    const result = await cancelToken(tokenId);

    res.json({
      message: "Token cancelled",
      note: result.note,
      token: result.token
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function noShow(req, res) {
  try {
    const { tokenId } = req.params;
    const result = await markNoShow(tokenId);

    res.json({
      message: "No-show updated",
      note: result.note,
      token: result.token
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export { createToken, cancel, noShow };
