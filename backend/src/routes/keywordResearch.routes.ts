import express from "express";
import { 
  performFullKeywordResearch,
  analyzeKeyword
} from "../controllers/keywordResearch.controller";

const router = express.Router();

/**
 * @swagger
 * /api/keywords/research:
 *   post:
 *     summary: Complete keyword research analysis
 *     description: Get comprehensive keyword research including suggestions, related keywords, long-tail keywords, and metrics
 *     tags: [Keyword Research]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - primaryKeyword
 *             properties:
 *               primaryKeyword:
 *                 type: string
 *                 example: "seo tools"
 *                 description: The main keyword to research
 *     responses:
 *       200:
 *         description: Keyword research completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 primaryKeyword:
 *                   type: string
 *                 totalSuggestions:
 *                   type: number
 *                 totalRelated:
 *                   type: number
 *                 totalLongTail:
 *                   type: number
 *                 suggestions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       keyword:
 *                         type: string
 *                       searchVolume:
 *                         type: number
 *                       difficulty:
 *                         type: number
 *                       cpc:
 *                         type: number
 *                       competition:
 *                         type: string
 *                 relatedKeywords:
 *                   type: array
 *                   items:
 *                     type: string
 *                 longTailKeywords:
 *                   type: array
 *                   items:
 *                     type: string
 *       500:
 *         description: Server error
 */
router.post("/research", performFullKeywordResearch);

/**
 * @swagger
 * /api/keywords/analyze:
 *   post:
 *     summary: Analyze individual keyword metrics
 *     description: Get detailed analysis of a single keyword including search volume, difficulty, CPC, and competition
 *     tags: [Keyword Research]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - keyword
 *             properties:
 *               keyword:
 *                 type: string
 *                 example: "best seo tools"
 *                 description: The keyword to analyze
 *     responses:
 *       200:
 *         description: Keyword analysis completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 keyword:
 *                   type: string
 *                 searchVolume:
 *                   type: number
 *                 difficulty:
 *                   type: number
 *                 cpc:
 *                   type: number
 *                 competition:
 *                   type: string
 *                 relatedKeywords:
 *                   type: array
 *                   items:
 *                     type: string
 *       500:
 *         description: Server error
 */
router.post("/analyze", analyzeKeyword);

export default router;
