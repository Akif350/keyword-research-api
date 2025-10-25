import express, { Application } from "express";
import cors from "cors";
import dotenv from "dotenv";
import rankRoutes from "./routes/rankTracker.routes";
import aiRankRoutes from "./routes/aiRankTracker.routes";
import overviewRoutes from "./routes/overviewTracker.routes";
import keywordRoutes from "./routes/keywordResearch.routes";
import { setupSwagger } from "./config/swagger";

dotenv.config();

const app: Application = express();
app.use(cors());
app.use(express.json());

setupSwagger(app);

app.use("/api/rank", rankRoutes);
app.use("/api/ai-rank", aiRankRoutes);
app.use("/api/overview", overviewRoutes);
app.use("/api/keywords", keywordRoutes);

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [System]
 *     responses:
 *       200:
 *         description: API is running
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "OK"
 *                 message:
 *                   type: string
 *                   example: "Keyword.com API is running"
 */
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Keyword.com API is running" });
});

export default app;
