import { Request, Response } from "express";
import { getGoogleResults, detectSERPFeatures, getCompetitorAnalysis } from "../services/serpScraper";
import RankTracker from "../models/RankTracker";

export const trackKeywordRank = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword, domain, location = 'US', device = 'desktop' } = req.body;
    
    let cleanDomain = domain.toLowerCase().trim();
    cleanDomain = cleanDomain.replace(/^https?:\/\//, '').replace(/^www\./, '');
    cleanDomain = cleanDomain.replace(/\/$/, '');
    if (!cleanDomain || cleanDomain.length < 3) {
      return res.status(400).json({ 
        message: "Invalid domain format. Use format like 'flipkart.com' or 'www.flipkart.com'" 
      });
    }
    
    console.log(`Tracking rank for keyword: "${keyword}" and domain: "${cleanDomain}"`);
    
    const results = await getGoogleResults(keyword, location);
    
    let rank = 0;
    const domainToFind = cleanDomain;
    
    for (let i = 0; i < results.length; i++) {
      const resultLink = results[i].link.toLowerCase();
      if (resultLink.includes(domainToFind) || 
          resultLink.includes(domain.toLowerCase()) ||
          resultLink.includes(domain.replace(/^www\./, ''))) {
        rank = i + 1;
        break;
      }
    }
    
    if (rank === 0) {
      const foundInResults = results.some(r => 
        r.link.toLowerCase().includes(domainToFind) || 
        r.title.toLowerCase().includes(domainToFind)
      );
      if (foundInResults) {
        rank = 11;
      }
    }
    
    const serpFeatures = await detectSERPFeatures(keyword);
    const serpFeaturesArray = Object.entries(serpFeatures)
      .filter(([_, value]) => value)
      .map(([key, _]) => key);
    
    const competitorData = await getCompetitorAnalysis(keyword, domain);
    
    const existingTracker = await RankTracker.findOne({ keyword, domain });
    
    if (existingTracker) {
      existingTracker.previousRank = existingTracker.currentRank;
      existingTracker.currentRank = rank > 0 ? rank : 0;
      existingTracker.rankChange = existingTracker.currentRank - existingTracker.previousRank;
      existingTracker.serpFeatures = serpFeaturesArray;
      existingTracker.competitorData = competitorData;
      existingTracker.trackingHistory.push({
        date: new Date(),
        rank: rank > 0 ? rank : 0,
        serpFeatures: serpFeaturesArray
      });
      await existingTracker.save();
    } else {
      const newTracker = new RankTracker({
        keyword,
        domain,
        currentRank: rank > 0 ? rank : 0,
        previousRank: 0,
        rankChange: rank > 0 ? rank : 0,
        searchEngine: 'google',
        location,
        device,
        serpFeatures: serpFeaturesArray,
        competitorData,
        trackingHistory: [{
          date: new Date(),
          rank: rank > 0 ? rank : 0,
          serpFeatures: serpFeaturesArray
        }]
      });
      await newTracker.save();
    }

    let rankText = "Not ranked in top 10";
    if (rank > 0 && rank <= 10) {
      rankText = rank.toString();
    } else if (rank === 11) {
      rankText = "Found but not in top 10";
    }

    res.json({
      keyword,
      domain: cleanDomain,
      rank: rankText,
      rankChange: existingTracker ? existingTracker.rankChange : 0,
      serpFeatures: serpFeatures,
      competitorData,
      results: results.slice(0, 10),
      totalResultsFound: results.length,
      searchUrl: `https://www.google.com/search?q=${encodeURIComponent(keyword)}`
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getRankHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword, domain } = req.query;
    
    const tracker = await RankTracker.findOne({ keyword, domain });
    
    if (!tracker) {
      res.status(404).json({ message: "Rank tracking data not found" });
      return;
    }
    
    res.json({
      keyword: tracker.keyword,
      domain: tracker.domain,
      currentRank: tracker.currentRank,
      previousRank: tracker.previousRank,
      rankChange: tracker.rankChange,
      trackingHistory: tracker.trackingHistory,
      serpFeatures: tracker.serpFeatures,
      competitorData: tracker.competitorData
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getAllTrackedKeywords = async (req: Request, res: Response): Promise<void> => {
  try {
    const trackers = await RankTracker.find({ isActive: true })
      .sort({ updatedAt: -1 })
      .limit(50);
    
    res.json({
      trackers: trackers.map(tracker => ({
        id: tracker._id,
        keyword: tracker.keyword,
        domain: tracker.domain,
        currentRank: tracker.currentRank,
        rankChange: tracker.rankChange,
        lastUpdated: tracker.updatedAt
      }))
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const updateTrackingSettings = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive, location, device } = req.body;
    
    const tracker = await RankTracker.findById(id);
    
    if (!tracker) {
      res.status(404).json({ message: "Tracker not found" });
      return;
    }
    
    if (isActive !== undefined) tracker.isActive = isActive;
    if (location) tracker.location = location;
    if (device) tracker.device = device;
    
    await tracker.save();
    
    res.json({ message: "Tracking settings updated successfully" });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
