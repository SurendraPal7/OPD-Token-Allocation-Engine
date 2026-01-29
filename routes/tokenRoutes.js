import express from "express";
import { createToken, cancel, noShow } from "../controllers/tokenController.js";

const router = express.Router();

router.post("/", createToken);
router.post("/:tokenId/cancel", cancel);
router.post("/:tokenId/no-show", noShow);

export default router;
