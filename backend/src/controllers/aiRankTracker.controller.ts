import { Request, Response } from "express";
import { getAIPlatformAnalysis, analyzeGoogleAIOverview, analyzeChatGPTMentions, analyzeClaudeMentions } from "../services/aiRankTracker";
import AIRankTracker from "../models/AIRankTracker";

export const trackAIRank = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword, domain, aiPlatform = 'google_ai_overview' } = req.body;
    
    const analysis = await getAIPlatformAnalysis(keyword, domain, aiPlatform);
    
    const existingTracker = await AIRankTracker.findOne({ keyword, domain, aiPlatform });
    
    if (existingTracker) {
      existingTracker.visibilityScore = analysis.visibilityScore;
      existingTracker.mentionCount = analysis.mentionCount;
      existingTracker.contextSentiment = analysis.contextSentiment;
      existingTracker.aiResponseContent = analysis.aiResponseContent;
      existingTracker.sourceUrls = analysis.sourceUrls;
      existingTracker.competitorAnalysis = analysis.competitorAnalysis;
      existingTracker.trackingHistory.push({
        date: new Date(),
        visibilityScore: analysis.visibilityScore,
        mentionCount: analysis.mentionCount,
        contextSentiment: analysis.contextSentiment
      });
      await existingTracker.save();
    } else {
      const newTracker = new AIRankTracker({
        keyword,
        domain,
        aiPlatform,
        visibilityScore: analysis.visibilityScore,
        mentionCount: analysis.mentionCount,
        contextSentiment: analysis.contextSentiment,
        aiResponseContent: analysis.aiResponseContent,
        sourceUrls: analysis.sourceUrls,
        competitorAnalysis: analysis.competitorAnalysis,
        trackingHistory: [{
          date: new Date(),
          visibilityScore: analysis.visibilityScore,
          mentionCount: analysis.mentionCount,
          contextSentiment: analysis.contextSentiment
        }]
      });
      await newTracker.save();
    }

    res.json({
      keyword,
      domain,
      aiPlatform,
      visibilityScore: analysis.visibilityScore,
      mentionCount: analysis.mentionCount,
      contextSentiment: analysis.contextSentiment,
      aiResponseContent: analysis.aiResponseContent,
      sourceUrls: analysis.sourceUrls,
      competitorAnalysis: analysis.competitorAnalysis
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getAIVisibilityHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword, domain, aiPlatform } = req.query;
    
    const tracker = await AIRankTracker.findOne({ keyword, domain, aiPlatform });
    
    if (!tracker) {
      res.status(404).json({ message: "AI visibility tracking data not found" });
      return;
    }
    
    res.json({
      keyword: tracker.keyword,
      domain: tracker.domain,
      aiPlatform: tracker.aiPlatform,
      currentVisibilityScore: tracker.visibilityScore,
      currentMentionCount: tracker.mentionCount,
      currentContextSentiment: tracker.contextSentiment,
      trackingHistory: tracker.trackingHistory,
      competitorAnalysis: tracker.competitorAnalysis
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getAllAITrackedKeywords = async (req: Request, res: Response): Promise<void> => {
  try {
    const trackers = await AIRankTracker.find({ isActive: true })
      .sort({ updatedAt: -1 })
      .limit(50);
    
    res.json({
      trackers: trackers.map(tracker => ({
        id: tracker._id,
        keyword: tracker.keyword,
        domain: tracker.domain,
        aiPlatform: tracker.aiPlatform,
        visibilityScore: tracker.visibilityScore,
        mentionCount: tracker.mentionCount,
        contextSentiment: tracker.contextSentiment,
        lastUpdated: tracker.updatedAt
      }))
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const compareAIPlatforms = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword, domain } = req.body;
    
    const platforms = ['google_ai_overview', 'chatgpt', 'claude', 'perplexity', 'copilot'];
    const platformAnalysis = await Promise.all(
      platforms.map(async (platform) => {
        const analysis = await getAIPlatformAnalysis(keyword, domain, platform as any);
        return {
          platform,
          visibilityScore: analysis.visibilityScore,
          mentionCount: analysis.mentionCount,
          contextSentiment: analysis.contextSentiment
        };
      })
    );
    
    res.json({
      keyword,
      domain,
      platformComparison: platformAnalysis
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getAIVisibilityInsights = async (req: Request, res: Response): Promise<void> => {
  try {
    const { domain } = req.query;
    
    const trackers = await AIRankTracker.find({ domain, isActive: true });
    
    if (trackers.length === 0) {
      res.status(404).json({ message: "No AI visibility data found for this domain" });
      return;
    }
    
    const totalKeywords = trackers.length;
    const avgVisibilityScore = trackers.reduce((sum, t) => sum + t.visibilityScore, 0) / totalKeywords;
    const totalMentions = trackers.reduce((sum, t) => sum + t.mentionCount, 0);
    
    const sentimentDistribution = trackers.reduce((acc, t) => {
      acc[t.contextSentiment] = (acc[t.contextSentiment] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });
    
    const topPerformingKeywords = trackers
      .sort((a, b) => b.visibilityScore - a.visibilityScore)
      .slice(0, 10)
      .map(t => ({
        keyword: t.keyword,
        aiPlatform: t.aiPlatform,
        visibilityScore: t.visibilityScore,
        mentionCount: t.mentionCount
      }));
    
    res.json({
      domain,
      insights: {
        totalKeywords,
        avgVisibilityScore: Math.round(avgVisibilityScore * 100) / 100,
        totalMentions,
        sentimentDistribution,
        topPerformingKeywords
      }
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const analyzeAllAIPlatforms = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword, domain } = req.body;
    
    const [googleAnalysis, chatgptAnalysis, claudeAnalysis] = await Promise.all([
      analyzeGoogleAIOverview(keyword, domain),
      analyzeChatGPTMentions(keyword, domain),
      analyzeClaudeMentions(keyword, domain)
    ]);
    
    const platforms = [
      {
        platform: 'google_ai_overview',
        ...googleAnalysis
      },
      {
        platform: 'chatgpt',
        ...chatgptAnalysis
      },
      {
        platform: 'claude',
        ...claudeAnalysis
      }
    ];
    
    const totalMentions = platforms.reduce((sum, platform) => sum + platform.mentionCount, 0);
    const avgVisibilityScore = Math.round(platforms.reduce((sum, platform) => sum + platform.visibilityScore, 0) / platforms.length);
    
    const sentimentCounts = platforms.reduce((counts, platform) => {
      counts[platform.contextSentiment] = (counts[platform.contextSentiment] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);
    
    const overallSentiment = Object.keys(sentimentCounts).reduce((a, b) => 
      sentimentCounts[a] > sentimentCounts[b] ? a : b
    );
    
    res.json({
      keyword,
      domain,
      platforms,
      overallVisibilityScore: avgVisibilityScore,
      totalMentions,
      overallSentiment
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

