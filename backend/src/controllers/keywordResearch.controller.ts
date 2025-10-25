import { Request, Response } from "express";
import { 
  getKeywordSuggestions as getKeywordSuggestionsService, 
  getRelatedKeywords as getRelatedKeywordsService, 
  getLongTailKeywords as getLongTailKeywordsService, 
  getCompetitorKeywords as getCompetitorKeywordsService,
  analyzeKeywordMetrics,
  performKeywordResearch 
} from "../services/keywordSuggest";
import Keyword from "../models/Keyword";

export const getKeywordSuggestions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword } = req.body;
    const suggestions = await getKeywordSuggestionsService(keyword);

    res.json({ keyword, suggestions });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getRelatedKeywords = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword } = req.body;
    const relatedKeywords = await getRelatedKeywordsService(keyword);

    res.json({ keyword, relatedKeywords });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getLongTailKeywords = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword } = req.body;
    const longTailKeywords = await getLongTailKeywordsService(keyword);

    res.json({ keyword, longTailKeywords });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getCompetitorKeywords = async (req: Request, res: Response): Promise<void> => {
  try {
    const { domain } = req.body;
    const competitorKeywords = await getCompetitorKeywordsService(domain);

    res.json({ domain, competitorKeywords });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const analyzeKeyword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword } = req.body;
    
    let keywordData = await Keyword.findOne({ keyword });
    
    if (!keywordData) {
      const analysis = await analyzeKeywordMetrics(keyword);
      
      keywordData = new Keyword(analysis);
      await keywordData.save();
    }

    res.json({
      keyword: keywordData.keyword,
      searchVolume: keywordData.searchVolume,
      difficulty: keywordData.difficulty,
      cpc: keywordData.cpc,
      competition: keywordData.competition,
      relatedKeywords: keywordData.relatedKeywords,
      lastUpdated: keywordData.updatedAt
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const performFullKeywordResearch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { primaryKeyword } = req.body;
    
    const research = await performKeywordResearch(primaryKeyword);
    
    const primaryKeywordData = await analyzeKeywordMetrics(primaryKeyword);
    let keywordRecord = await Keyword.findOne({ keyword: primaryKeyword });
    
    if (!keywordRecord) {
      keywordRecord = new Keyword(primaryKeywordData);
      await keywordRecord.save();
    }
    
    for (const suggestion of research.suggestions) {
      let suggestionRecord = await Keyword.findOne({ keyword: suggestion.keyword });
      if (!suggestionRecord) {
        suggestionRecord = new Keyword(suggestion);
        await suggestionRecord.save();
      }
    }

    res.json({
      primaryKeyword: research.primaryKeyword,
      suggestions: research.suggestions,
      relatedKeywords: research.relatedKeywords,
      longTailKeywords: research.longTailKeywords,
      competitorKeywords: research.competitorKeywords,
      totalSuggestions: research.suggestions.length,
      totalRelated: research.relatedKeywords.length,
      totalLongTail: research.longTailKeywords.length
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getKeywordHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword } = req.query;
    
    const keywordData = await Keyword.findOne({ keyword });
    
    if (!keywordData) {
      res.status(404).json({ message: "Keyword not found" });
      return;
    }
    
    res.json({
      keyword: keywordData.keyword,
      searchVolume: keywordData.searchVolume,
      difficulty: keywordData.difficulty,
      cpc: keywordData.cpc,
      competition: keywordData.competition,
      relatedKeywords: keywordData.relatedKeywords,
      createdAt: keywordData.createdAt,
      updatedAt: keywordData.updatedAt
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getAllKeywords = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 20, sortBy = 'updatedAt', sortOrder = 'desc' } = req.query;
    
    const skip = (Number(page) - 1) * Number(limit);
    const sort: any = {};
    sort[sortBy as string] = sortOrder === 'desc' ? -1 : 1;
    
    const keywords = await Keyword.find()
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Keyword.countDocuments();
    
    res.json({
      keywords: keywords.map(k => ({
        id: k._id,
        keyword: k.keyword,
        searchVolume: k.searchVolume,
        difficulty: k.difficulty,
        cpc: k.cpc,
        competition: k.competition,
        lastUpdated: k.updatedAt
      })),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getKeywordInsights = async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword } = req.query;
    
    const keywordData = await Keyword.findOne({ keyword });
    
    if (!keywordData) {
      res.status(404).json({ message: "Keyword not found" });
      return;
    }
    
    const insights = {
      competitiveness: {
        level: keywordData.competition,
        difficulty: keywordData.difficulty,
        recommendation: generateCompetitionRecommendation(keywordData.difficulty, keywordData.competition)
      },
      opportunity: {
        searchVolume: keywordData.searchVolume,
        cpc: keywordData.cpc,
        recommendation: generateOpportunityRecommendation(keywordData.searchVolume, keywordData.cpc)
      },
      content: {
        relatedKeywords: keywordData.relatedKeywords,
        recommendation: generateContentRecommendation(keywordData.relatedKeywords)
      }
    };
    
    res.json({
      keyword: keywordData.keyword,
      insights
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

const generateCompetitionRecommendation = (difficulty: number, competition: string): string => {
  if (difficulty < 30 && competition === 'Low') {
    return "This keyword has low competition and difficulty. Great opportunity for new content.";
  } else if (difficulty < 50 && competition === 'Medium') {
    return "Moderate competition. Focus on creating high-quality, comprehensive content.";
  } else {
    return "High competition keyword. Consider targeting long-tail variations or improving existing content.";
  }
};

const generateOpportunityRecommendation = (searchVolume: number, cpc: number): string => {
  if (searchVolume > 1000 && cpc > 2) {
    return "High search volume with good CPC. This keyword has strong commercial potential.";
  } else if (searchVolume > 500) {
    return "Good search volume. Focus on content optimization to capture traffic.";
  } else {
    return "Lower search volume. Consider if this keyword aligns with your target audience.";
  }
};

const generateContentRecommendation = (relatedKeywords: string[]): string => {
  if (relatedKeywords.length > 5) {
    return "Many related keywords available. Create comprehensive content covering multiple related topics.";
  } else {
    return "Limited related keywords. Focus on creating in-depth content for the main keyword.";
  }
};
