
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import weatherRoutes from "./routes/weather.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "CLOU Weather Gateway is running.",
    timestamp: new Date().toISOString(),
  });
});

// Weather API routes
app.use("/api/weather", weatherRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`CLOU API running at http://localhost:${PORT}`);
});
