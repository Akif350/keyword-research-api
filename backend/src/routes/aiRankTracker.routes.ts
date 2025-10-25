import express from "express";
import { 
  trackAIRank,
  analyzeAllAIPlatforms
} from "../controllers/aiRankTracker.controller";

const router = express.Router();

/**
 * @swagger
 * /api/ai-rank/track:
 *   post:
 *     summary: Track AI visibility for a keyword and domain
 *     description: Monitor brand mentions and track brand visibility across AI platforms like Google AI Overview, ChatGPT, Claude
 *     tags: [AI Rank Tracking]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - keyword
 *               - domain
 *             properties:
 *               keyword:
 *                 type: string
 *                 example: "best seo tools"
 *                 description: The keyword to track
 *               domain:
 *                 type: string
 *                 example: "im24x7.com"
 *                 description: The domain to track
 *               aiPlatform:
 *                 type: string
 *                 enum: [google_ai_overview, chatgpt, claude]
 *                 example: "google_ai_overview"
 *                 description: AI platform to analyze
 *     responses:
 *       200:
 *         description: AI visibility tracking successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 keyword:
 *                   type: string
 *                 domain:
 *                   type: string
 *                 aiPlatform:
 *                   type: string
 *                 visibilityScore:
 *                   type: number
 *                 mentionCount:
 *                   type: number
 *                 contextSentiment:
 *                   type: string
 *                 aiResponseContent:
 *                   type: string
 *                 sourceUrls:
 *                   type: array
 *                 competitorAnalysis:
 *                   type: array
 *       500:
 *         description: Server error
 */
router.post("/track", trackAIRank);

/**
 * @swagger
 * /api/ai-rank/analyze:
 *   post:
 *     summary: Analyze AI visibility across all platforms
 *     description: Get comprehensive AI visibility analysis across Google AI Overview, ChatGPT, and Claude
 *     tags: [AI Rank Tracking]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - keyword
 *               - domain
 *             properties:
 *               keyword:
 *                 type: string
 *                 example: "best seo tools"
 *                 description: The keyword to analyze
 *               domain:
 *                 type: string
 *                 example: "im24x7.com"
 *                 description: The domain to analyze
 *     responses:
 *       200:
 *         description: Comprehensive AI analysis successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 keyword:
 *                   type: string
 *                 domain:
 *                   type: string
 *                 platforms:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       platform:
 *                         type: string
 *                       visibilityScore:
 *                         type: number
 *                       mentionCount:
 *                         type: number
 *                       contextSentiment:
 *                         type: string
 *                       aiResponseContent:
 *                         type: string
 *                       sourceUrls:
 *                         type: array
 *                       competitorAnalysis:
 *                         type: array
 *                 overallVisibilityScore:
 *                   type: number
 *                 totalMentions:
 *                   type: number
 *                 overallSentiment:
 *                   type: string
 *       500:
 *         description: Server error
 */
router.post("/analyze", analyzeAllAIPlatforms);

export default router;
