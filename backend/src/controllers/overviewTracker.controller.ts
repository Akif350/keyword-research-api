import { Request, Response } from "express";
import { analyzeWebsiteOverview } from "../services/overviewAnalyzer";
import OverviewTracker from "../models/OverviewTracker";

export const getSiteOverview = async (req: Request, res: Response): Promise<void> => {
  try {
    const { url } = req.body;
    
    const analysis = await analyzeWebsiteOverview(url);
    const domain = new URL(url).hostname;
    
    const existingTracker = await OverviewTracker.findOne({ domain });
    
    if (existingTracker) {
      Object.assign(existingTracker, analysis);
      existingTracker.trackingHistory.push({
        date: new Date(),
        metrics: {
          wordCount: analysis.contentAnalysis.wordCount,
          readabilityScore: analysis.contentAnalysis.readabilityScore,
          pageSpeed: analysis.technicalSEO.pageSpeed
        }
      });
      await existingTracker.save();
    } else {
      const newTracker = new OverviewTracker({
        domain,
        ...analysis,
        trackingHistory: [{
          date: new Date(),
          metrics: {
            wordCount: analysis.contentAnalysis.wordCount,
            readabilityScore: analysis.contentAnalysis.readabilityScore,
            pageSpeed: analysis.technicalSEO.pageSpeed
          }
        }]
      });
      await newTracker.save();
    }

    res.json({
      url,
      domain,
      analysis
    });
  } catch (err: any) {
    res.status(500).json({ message: "Failed to fetch overview", error: err.message });
  }
};

export const getOverviewHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { domain } = req.query;
    
    const tracker = await OverviewTracker.findOne({ domain });
    
    if (!tracker) {
      res.status(404).json({ message: "Overview tracking data not found" });
      return;
    }
    
    res.json({
      domain: tracker.domain,
      title: tracker.title,
      description: tracker.description,
      contentAnalysis: tracker.contentAnalysis,
      technicalSEO: tracker.technicalSEO,
      aiOverview: tracker.aiOverview,
      trackingHistory: tracker.trackingHistory
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getAllTrackedSites = async (req: Request, res: Response): Promise<void> => {
  try {
    const trackers = await OverviewTracker.find()
      .sort({ updatedAt: -1 })
      .limit(50);
    
    res.json({
      sites: trackers.map(tracker => ({
        id: tracker._id,
        domain: tracker.domain,
        title: tracker.title,
        contentQuality: tracker.contentAnalysis.contentQuality,
        pageSpeed: tracker.technicalSEO.pageSpeed,
        readabilityScore: tracker.contentAnalysis.readabilityScore,
        wordCount: tracker.contentAnalysis.wordCount,
        lastUpdated: tracker.updatedAt
      }))
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getSEOInsights = async (req: Request, res: Response): Promise<void> => {
  try {
    const { domain } = req.query;
    
    const tracker = await OverviewTracker.findOne({ domain });
    
    if (!tracker) {
      res.status(404).json({ message: "SEO data not found for this domain" });
      return;
    }
    
    const insights = {
      contentQuality: {
        score: tracker.contentAnalysis.contentQuality,
        wordCount: tracker.contentAnalysis.wordCount,
        readabilityScore: tracker.contentAnalysis.readabilityScore,
        recommendations: generateContentRecommendations(tracker.contentAnalysis)
      },
      technicalSEO: {
        pageSpeed: tracker.technicalSEO.pageSpeed,
        mobileFriendly: tracker.technicalSEO.mobileFriendly,
        sslEnabled: tracker.technicalSEO.sslEnabled,
        robotsTxt: tracker.technicalSEO.robotsTxt,
        sitemap: tracker.technicalSEO.sitemap,
        recommendations: generateTechnicalRecommendations(tracker.technicalSEO)
      },
      aiOverview: {
        isPresent: tracker.aiOverview.isPresent,
        content: tracker.aiOverview.content,
        sources: tracker.aiOverview.sources,
        recommendations: generateAIOverviewRecommendations(tracker.aiOverview)
      }
    };
    
    res.json({
      domain: tracker.domain,
      insights
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

const generateContentRecommendations = (contentAnalysis: any): string[] => {
  const recommendations: string[] = [];
  
  if (contentAnalysis.wordCount < 300) {
    recommendations.push("Increase content length to at least 300 words for better SEO");
  }
  
  if (contentAnalysis.readabilityScore < 60) {
    recommendations.push("Improve content readability by using shorter sentences and simpler words");
  }
  
  if (contentAnalysis.contentQuality === 'Poor') {
    recommendations.push("Enhance content quality by adding more valuable information and improving structure");
  }
  
  return recommendations;
};

const generateTechnicalRecommendations = (technicalSEO: any): string[] => {
  const recommendations: string[] = [];
  
  if (!technicalSEO.sslEnabled) {
    recommendations.push("Enable SSL certificate for better security and SEO");
  }
  
  if (technicalSEO.pageSpeed < 70) {
    recommendations.push("Optimize page speed by compressing images and minifying code");
  }
  
  if (!technicalSEO.mobileFriendly) {
    recommendations.push("Make the website mobile-friendly for better user experience");
  }
  
  if (!technicalSEO.robotsTxt) {
    recommendations.push("Add robots.txt file to guide search engine crawlers");
  }
  
  if (!technicalSEO.sitemap) {
    recommendations.push("Create and submit XML sitemap to search engines");
  }
  
  return recommendations;
};

const generateAIOverviewRecommendations = (aiOverview: any): string[] => {
  const recommendations: string[] = [];
  
  if (!aiOverview.isPresent) {
    recommendations.push("Optimize content to appear in AI Overview by providing comprehensive, factual information");
    recommendations.push("Structure content with clear headings and bullet points for better AI understanding");
  } else {
    recommendations.push("Monitor AI Overview content regularly to ensure accuracy");
    recommendations.push("Update content based on AI Overview sources to maintain relevance");
  }
  
  return recommendations;
};
