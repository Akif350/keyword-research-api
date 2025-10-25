import express from "express";
import { 
  trackKeywordRank,
  getRankHistory
} from "../controllers/rankTracker.controller";

const router = express.Router();

/**
 * @swagger
 * /api/rank/track:
 *   post:
 *     summary: Track website ranking position on Google
 *     description: Check where your website ranks for a specific keyword on Google search results
 *     tags: [Rank Tracking]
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
 *                 example: "web development services"
 *               domain:
 *                 type: string
 *                 example: "im24x7.com"
 *               location:
 *                 type: string
 *                 example: "US"
 *               device:
 *                 type: string
 *                 enum: [desktop, mobile, tablet]
 *                 example: "desktop"
 *     responses:
 *       200:
 *         description: Ranking position found successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 keyword:
 *                   type: string
 *                 domain:
 *                   type: string
 *                 rank:
 *                   type: string
 *                 rankChange:
 *                   type: number
 *                 serpFeatures:
 *                   type: object
 *                 competitorData:
 *                   type: array
 *                 results:
 *                   type: array
 *                 totalResultsFound:
 *                   type: number
 *                 searchUrl:
 *                   type: string
 *       500:
 *         description: Server error
 */
router.post("/track", trackKeywordRank);

/**
 * @swagger
 * /api/rank/history:
 *   get:
 *     summary: Get ranking history for a website
 *     description: View historical ranking data to track position changes over time
 *     tags: [Rank Tracking]
 *     parameters:
 *       - in: query
 *         name: keyword
 *         required: true
 *         schema:
 *           type: string
 *         example: "web development services"
 *         description: The keyword to get history for
 *       - in: query
 *         name: domain
 *         required: true
 *         schema:
 *           type: string
 *         example: "im24x7.com"
 *         description: The domain to get history for
 *     responses:
 *       200:
 *         description: Ranking history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 keyword:
 *                   type: string
 *                   example: "web development services"
 *                 domain:
 *                   type: string
 *                   example: "im24x7.com"
 *                 history:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-01-15T10:30:00Z"
 *                       rank:
 *                         type: string
 *                         example: "3"
 *                       rankChange:
 *                         type: number
 *                         example: 1
 *                       serpFeatures:
 *                         type: object
 *       404:
 *         description: No ranking data found for this keyword and domain
 *       500:
 *         description: Server error
 */
router.get("/history", getRankHistory);

export default router;
