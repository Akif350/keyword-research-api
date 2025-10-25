import axios from "axios";

export interface KeywordSuggestion {
  keyword: string;
  searchVolume: number;
  difficulty: number;
  cpc: number;
  competition: string;
  relatedKeywords: string[];
}

export interface KeywordResearchResult {
  primaryKeyword: string;
  suggestions: KeywordSuggestion[];
  relatedKeywords: string[];
  longTailKeywords: string[];
  competitorKeywords: string[];
}

export const getKeywordSuggestions = async (keyword: string): Promise<string[]> => {
  try {
    const baseKeyword = keyword.toLowerCase();
    const suggestions: string[] = [];
    
    const patterns = {
      'seo': ['seo tools', 'seo software', 'seo services', 'seo company', 'seo agency', 'seo consultant', 'seo audit', 'seo analysis', 'seo optimization', 'seo strategy'],
      'marketing': ['marketing tools', 'marketing software', 'marketing automation', 'marketing agency', 'digital marketing', 'content marketing', 'social media marketing', 'email marketing', 'marketing analytics', 'marketing strategy'],
      'web': ['web development', 'web design', 'web hosting', 'web services', 'web application', 'web development company', 'web design agency', 'web development services', 'responsive web design', 'web development tools'],
      'app': ['app development', 'mobile app development', 'app development company', 'app development services', 'ios app development', 'android app development', 'app development cost', 'app development agency', 'custom app development', 'app development tools'],
      'software': ['software development', 'software company', 'software services', 'custom software development', 'software development company', 'software development services', 'enterprise software', 'software solutions', 'software consulting', 'software development agency']
    };
    
    for (const [category, keywords] of Object.entries(patterns)) {
      if (baseKeyword.includes(category)) {
        suggestions.push(...keywords);
      }
    }
    
    const commonVariations = [
      `${keyword} free`,
      `${keyword} online`,
      `${keyword} 2024`,
      `${keyword} best`,
      `${keyword} top`,
      `${keyword} review`,
      `${keyword} comparison`,
      `${keyword} vs`,
      `${keyword} pricing`,
      `${keyword} cost`,
      `${keyword} tutorial`,
      `${keyword} guide`,
      `${keyword} tips`,
      `${keyword} examples`,
      `${keyword} alternatives`,
      `best ${keyword}`,
      `top ${keyword}`,
      `free ${keyword}`,
      `${keyword} software`,
      `${keyword} tools`
    ];
    
    suggestions.push(...commonVariations);
    
    const industryTerms = [
      'enterprise', 'small business', 'startup', 'agency', 'company', 'services', 
      'solutions', 'platform', 'system', 'software', 'tools', 'automation',
      'analytics', 'reporting', 'dashboard', 'integration', 'api', 'cloud'
    ];
    
    industryTerms.forEach(term => {
      suggestions.push(`${keyword} ${term}`);
      suggestions.push(`${term} ${keyword}`);
    });
    
    return [...new Set(suggestions)].slice(0, 25);
  } catch (error) {
    console.error('Error getting keyword suggestions:', error);
    return [];
  }
};

export const getRelatedKeywords = async (keyword: string): Promise<string[]> => {
  try {
    const baseKeyword = keyword.toLowerCase();
    const relatedKeywords: string[] = [];
    
    const relatedTerms = {
      'seo': ['search engine optimization', 'google ranking', 'organic traffic', 'backlinks', 'on-page seo', 'technical seo', 'local seo', 'seo audit', 'keyword research', 'content optimization', 'link building', 'seo tools', 'seo software', 'seo services'],
      'marketing': ['digital marketing', 'content marketing', 'social media marketing', 'email marketing', 'ppc advertising', 'marketing automation', 'lead generation', 'conversion optimization', 'marketing analytics', 'brand awareness', 'customer acquisition', 'marketing strategy'],
      'web': ['web development', 'web design', 'responsive design', 'user experience', 'frontend development', 'backend development', 'full stack development', 'web hosting', 'domain registration', 'ssl certificate', 'website optimization', 'web performance'],
      'app': ['mobile app development', 'ios development', 'android development', 'cross platform development', 'app store optimization', 'mobile app design', 'app testing', 'app deployment', 'app maintenance', 'progressive web app', 'hybrid app development'],
      'software': ['software development', 'custom software', 'enterprise software', 'software architecture', 'software testing', 'software deployment', 'software maintenance', 'agile development', 'devops', 'cloud computing', 'api development']
    };
    
    for (const [category, terms] of Object.entries(relatedTerms)) {
      if (baseKeyword.includes(category)) {
        relatedKeywords.push(...terms);
      }
    }
    
    const commonPatterns = [
      `${keyword} vs`,
      `${keyword} alternatives`,
      `${keyword} competitors`,
      `${keyword} comparison`,
      `${keyword} review`,
      `${keyword} pricing`,
      `${keyword} features`,
      `${keyword} benefits`,
      `${keyword} pros and cons`,
      `${keyword} tutorial`,
      `${keyword} guide`,
      `${keyword} tips`,
      `${keyword} best practices`,
      `${keyword} examples`,
      `${keyword} case study`,
      `how to use ${keyword}`,
      `what is ${keyword}`,
      `why use ${keyword}`,
      `${keyword} for beginners`,
      `${keyword} for small business`,
      `${keyword} for enterprise`
    ];
    
    relatedKeywords.push(...commonPatterns);
    
    const semanticVariations = [
      'free', 'paid', 'premium', 'enterprise', 'small business', 'startup',
      'online', 'offline', 'cloud', 'on-premise', 'saas', 'paas', 'iaas',
      'automated', 'manual', 'ai-powered', 'machine learning', 'analytics',
      'reporting', 'dashboard', 'integration', 'api', 'mobile', 'desktop'
    ];
    
    semanticVariations.forEach(variation => {
      relatedKeywords.push(`${keyword} ${variation}`);
      relatedKeywords.push(`${variation} ${keyword}`);
    });
    
    return [...new Set(relatedKeywords)].slice(0, 30);
  } catch (error) {
    console.error('Error getting related keywords:', error);
    return [];
  }
};

export const getLongTailKeywords = async (keyword: string): Promise<string[]> => {
  try {
    const longTailPatterns = [
      `${keyword} for beginners`,
      `${keyword} step by step`,
      `${keyword} complete guide`,
      `${keyword} best practices`,
      `${keyword} examples`,
      `${keyword} case study`,
      `${keyword} pros and cons`,
      `${keyword} alternatives`,
      `${keyword} pricing`,
      `${keyword} features`,
      `${keyword} benefits`,
      `${keyword} disadvantages`,
      `${keyword} how it works`,
      `${keyword} what is`,
      `${keyword} why use`,
      `${keyword} when to use`,
      `${keyword} where to find`,
      `${keyword} who uses`,
      `${keyword} which is best`,
      `${keyword} how much does it cost`
    ];
    
    return longTailPatterns;
  } catch (error) {
    console.error('Error getting long-tail keywords:', error);
    return [];
  }
};

export const getCompetitorKeywords = async (domain: string): Promise<string[]> => {
  try {
    const mockCompetitorKeywords = [
      `${domain} features`,
      `${domain} pricing`,
      `${domain} review`,
      `${domain} alternatives`,
      `${domain} vs`,
      `${domain} comparison`,
      `${domain} benefits`,
      `${domain} pros and cons`,
      `${domain} tutorial`,
      `${domain} guide`
    ];
    
    return mockCompetitorKeywords;
  } catch (error) {
    console.error('Error getting competitor keywords:', error);
    return [];
  }
};

export const analyzeKeywordMetrics = async (keyword: string): Promise<KeywordSuggestion> => {
  try {
    const baseKeyword = keyword.toLowerCase();
    
    let searchVolume = 100;
    let difficulty = 20;
    let cpc = 0.5;
    
    const highVolumeKeywords = ['seo', 'marketing', 'web development', 'app development', 'software', 'tools', 'services', 'company', 'agency'];
    const mediumVolumeKeywords = ['best', 'top', 'free', 'online', '2024', 'review', 'comparison', 'pricing', 'cost'];
    const lowVolumeKeywords = ['enterprise', 'custom', 'advanced', 'professional', 'premium', 'exclusive'];
    
    if (highVolumeKeywords.some(term => baseKeyword.includes(term))) {
      searchVolume += 2000;
      difficulty += 30;
      cpc += 1.0;
    }
    
    if (mediumVolumeKeywords.some(term => baseKeyword.includes(term))) {
      searchVolume += 1000;
      difficulty += 20;
      cpc += 0.5;
    }
    
    if (lowVolumeKeywords.some(term => baseKeyword.includes(term))) {
      searchVolume += 500;
      difficulty += 10;
      cpc += 2.0;
    }
    
    const commercialKeywords = ['buy', 'price', 'cost', 'pricing', 'purchase', 'order', 'shop', 'store'];
    const informationalKeywords = ['how to', 'what is', 'guide', 'tutorial', 'tips', 'examples'];
    const navigationalKeywords = ['login', 'sign up', 'register', 'download', 'install'];
    
    if (commercialKeywords.some(term => baseKeyword.includes(term))) {
      searchVolume += 1500;
      difficulty += 40;
      cpc += 3.0;
    }
    
    if (informationalKeywords.some(term => baseKeyword.includes(term))) {
      searchVolume += 800;
      difficulty += 15;
      cpc += 0.3;
    }
    
    if (navigationalKeywords.some(term => baseKeyword.includes(term))) {
      searchVolume += 300;
      difficulty += 5;
      cpc += 0.1;
    }
    
    if (baseKeyword.includes('seo')) {
      searchVolume += 3000;
      difficulty += 35;
      cpc += 2.5;
    }
    
    if (baseKeyword.includes('marketing')) {
      searchVolume += 2500;
      difficulty += 30;
      cpc += 2.0;
    }
    
    if (baseKeyword.includes('development')) {
      searchVolume += 2000;
      difficulty += 25;
      cpc += 1.5;
    }
    
    if (baseKeyword.includes('software')) {
      searchVolume += 1800;
      difficulty += 20;
      cpc += 1.8;
    }
    
    const wordCount = baseKeyword.split(' ').length;
    if (wordCount === 1) {
      searchVolume += 2000;
      difficulty += 40;
      cpc += 1.5;
    } else if (wordCount === 2) {
      searchVolume += 1000;
      difficulty += 25;
      cpc += 1.0;
    } else if (wordCount >= 3) {
      searchVolume += 500;
      difficulty += 15;
      cpc += 0.5;
    }
    
    let competition: string;
    if (difficulty < 30) competition = 'Low';
    else if (difficulty < 70) competition = 'Medium';
    else competition = 'High';
    
    const relatedKeywords = await getRelatedKeywords(keyword);
    
    return {
      keyword,
      searchVolume: Math.min(searchVolume, 50000),
      difficulty: Math.min(difficulty, 100),
      cpc: Math.round(cpc * 100) / 100,
      competition,
      relatedKeywords: relatedKeywords.slice(0, 10)
    };
  } catch (error) {
    console.error('Error analyzing keyword metrics:', error);
    return {
      keyword,
      searchVolume: 0,
      difficulty: 0,
      cpc: 0,
      competition: 'Low',
      relatedKeywords: []
    };
  }
};

export const performKeywordResearch = async (primaryKeyword: string): Promise<KeywordResearchResult> => {
  try {
    const [suggestions, relatedKeywords, longTailKeywords, competitorKeywords] = await Promise.all([
      getKeywordSuggestions(primaryKeyword),
      getRelatedKeywords(primaryKeyword),
      getLongTailKeywords(primaryKeyword),
      getCompetitorKeywords(primaryKeyword)
    ]);
    
    const analyzedSuggestions = await Promise.all(
      suggestions.slice(0, 10).map(keyword => analyzeKeywordMetrics(keyword))
    );
    
    return {
      primaryKeyword,
      suggestions: analyzedSuggestions,
      relatedKeywords,
      longTailKeywords,
      competitorKeywords
    };
  } catch (error) {
    console.error('Error performing keyword research:', error);
    return {
      primaryKeyword,
      suggestions: [],
      relatedKeywords: [],
      longTailKeywords: [],
      competitorKeywords: []
    };
  }
};

