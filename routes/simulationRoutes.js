import express from "express";
import { simulateDay } from "../controllers/simulationController.js";

const router = express.Router();

router.post("/day", simulateDay);
router.get("/day", simulateDay);


export default router;
