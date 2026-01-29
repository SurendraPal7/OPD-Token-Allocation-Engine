import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import tokenRoutes from "./routes/tokenRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import simulationRoutes from "./routes/simulationRoutes.js";

dotenv.config();

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "OPD Token Allocation Engine is running!" });
});

app.use("/api/simulate", simulationRoutes);
app.use("/api/tokens", tokenRoutes);
app.use("/api/doctors", doctorRoutes);


const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(` Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(" DB connection failed:", err.message);
    process.exit(1);
  }
}

startServer();
