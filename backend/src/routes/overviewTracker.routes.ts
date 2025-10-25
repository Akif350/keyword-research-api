import express from "express";
import { 
  getSiteOverview,
  getOverviewHistory
} from "../controllers/overviewTracker.controller";

const router = express.Router();

/**
 * @swagger
 * /api/overview/analyze:
 *   post:
 *     summary: Analyze website overview and SEO metrics
 *     description: Get comprehensive website analysis including technical SEO, content analysis, and performance metrics
 *     tags: [Website Overview]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - url
 *             properties:
 *               url:
 *                 type: string
 *                 example: "https://im24x7.com"
 *                 description: The website URL to analyze
 *     responses:
 *       200:
 *         description: Website analysis completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 domain:
 *                   type: string
 *                 title:
 *                   type: string
 *                 description:
 *                   type: string
 *                 technicalSEO:
 *                   type: object
 *                   properties:
 *                     pageSpeed:
 *                       type: number
 *                     mobileFriendly:
 *                       type: boolean
 *                     sslCertificate:
 *                       type: boolean
 *                     robotsTxt:
 *                       type: boolean
 *                     sitemap:
 *                       type: boolean
 *                 contentAnalysis:
 *                   type: object
 *                   properties:
 *                     wordCount:
 *                       type: number
 *                     readabilityScore:
 *                       type: number
 *                     keywordDensity:
 *                       type: object
 *                     contentQuality:
 *                       type: string
 *                 serpFeatures:
 *                   type: object
 *                   properties:
 *                     featuredSnippet:
 *                       type: boolean
 *                     knowledgePanel:
 *                       type: boolean
 *                     peopleAlsoAsk:
 *                       type: boolean
 *                     relatedSearches:
 *                       type: boolean
 *       500:
 *         description: Server error
 */
router.post("/analyze", getSiteOverview);

/**
 * @swagger
 * /api/overview/history:
 *   get:
 *     summary: Get website overview tracking history
 *     description: Retrieve historical website analysis data for a specific URL
 *     tags: [Website Overview]
 *     parameters:
 *       - in: query
 *         name: url
 *         required: true
 *         schema:
 *           type: string
 *         example: "https://im24x7.com"
 *         description: The website URL to get history for
 *     responses:
 *       200:
 *         description: Website overview history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 history:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date-time
 *                       technicalSEO:
 *                         type: object
 *                       contentAnalysis:
 *                         type: object
 *                       serpFeatures:
 *                         type: object
 *       404:
 *         description: No overview data found for this URL
 *       500:
 *         description: Server error
 */
router.get("/history", getOverviewHistory);

export default router;
