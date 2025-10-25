import axios from "axios";
import * as cheerio from "cheerio";

export interface AIAnalysisResult {
  visibilityScore: number;
  mentionCount: number;
  contextSentiment: 'positive' | 'neutral' | 'negative';
  aiResponseContent: string;
  sourceUrls: string[];
  competitorAnalysis: {
    domain: string;
    mentionCount: number;
    visibilityScore: number;
    contextSentiment: string;
  }[];
}

export const analyzeGoogleAIOverview = async (keyword: string, targetDomain: string): Promise<AIAnalysisResult> => {
  try {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(keyword)}`;
    const { data } = await axios.get(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1",
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "none",
        "Cache-Control": "max-age=0"
      },
      timeout: 20000,
      maxRedirects: 5
    });

    const $ = cheerio.load(data);

    const aiOverviewSelectors = [
      '.ai-overview',
      '.generated-content',
      '.ai-summary',
      '[data-ai-overview]',
      '.gpt-response',
      '.ai-generated',
      '.overview-section',
      '.ai-insights',
      '.g .VwiC3b',
      '.g .VwiC3b .VwiC3b',
      '.g .VwiC3b .VwiC3b .VwiC3b',
      '.g .VwiC3b',
      '.g .VwiC3b .VwiC3b',
      '.kp-blk .VwiC3b',
      '.knowledge-panel .VwiC3b',
      '.related-question-pair .VwiC3b',
      '.g .related-question .VwiC3b'
    ];

    let aiOverviewContent = '';
    let sourceLinks: string[] = [];
    let aiOverviewDetected = false;

    aiOverviewSelectors.forEach(selector => {
      const element = $(selector);
      if (element.length) {
        const text = element.text().trim();
        if (text && text.length > 20) {
          aiOverviewContent += text + ' ';
          aiOverviewDetected = true;
          
          element.find('a').each((_, el) => {
            const href = $(el).attr('href');
            if (href && (href.startsWith('http') || href.startsWith('/url'))) {
              if (href.startsWith('/url')) {
                const urlMatch = href.match(/url\?q=([^&]+)/);
                if (urlMatch) {
                  sourceLinks.push(decodeURIComponent(urlMatch[1]));
                }
              } else {
                sourceLinks.push(href);
              }
            }
          });
        }
      }
    });

    if (!aiOverviewDetected) {
      const featuredSnippet = $('.g .VwiC3b').first();
      if (featuredSnippet.length) {
        const snippetText = featuredSnippet.text().trim();
        if (snippetText && snippetText.length > 20) {
          aiOverviewContent = snippetText;
          aiOverviewDetected = true;
        }
      }
    }

    const content = data.toLowerCase();
    const domainMentions = (content.match(new RegExp(targetDomain.toLowerCase().replace(/\./g, '\\.'), 'g')) || []).length;
    
    const aiContentMentions = aiOverviewContent.toLowerCase().includes(targetDomain.toLowerCase()) ? 1 : 0;

    const sourceDomainMentions = sourceLinks.filter(link =>
      link && link.toLowerCase().includes(targetDomain.toLowerCase())
    ).length;

    const visibilityScore = Math.min(100, Math.max(0,
      (domainMentions * 5) +           // General mentions
      (aiContentMentions * 30) +       // Mentions in AI content
      (sourceDomainMentions * 25) +    // Source link mentions
      (aiOverviewDetected ? 20 : 0) +  // AI Overview presence
      (sourceLinks.length > 0 ? 10 : 0) // Source links available
    ));

    const positiveWords = ['best', 'top', 'excellent', 'great', 'leading', 'premium', 'quality', 'reliable', 'trusted', 'recommended', 'popular', 'successful', 'effective', 'advanced', 'innovative'];
    const negativeWords = ['worst', 'bad', 'poor', 'terrible', 'avoid', 'scam', 'fake', 'unreliable', 'failed', 'problem', 'issue', 'complaint', 'warning', 'dangerous'];

    const positiveCount = positiveWords.reduce((count, word) =>
      count + (content.includes(word) ? 1 : 0), 0);
    const negativeCount = negativeWords.reduce((count, word) =>
      count + (content.includes(word) ? 1 : 0), 0);

    let contextSentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
    if (positiveCount > negativeCount) contextSentiment = 'positive';
    else if (negativeCount > positiveCount) contextSentiment = 'negative';

    const competitors = await getCompetitorAIAnalysis(keyword, targetDomain);

    return {
      visibilityScore,
      mentionCount: domainMentions + aiContentMentions,
      contextSentiment,
      aiResponseContent: aiOverviewContent.trim() || 'No AI Overview content detected in search results',
      sourceUrls: [...new Set(sourceLinks)], // Remove duplicates
      competitorAnalysis: competitors
    };
  } catch (error) {
    console.error('Error analyzing Google AI Overview:', error);
    return {
      visibilityScore: 0,
      mentionCount: 0,
      contextSentiment: 'neutral',
      aiResponseContent: 'Error analyzing AI Overview - unable to fetch search results',
      sourceUrls: [],
      competitorAnalysis: []
    };
  }
};

export const analyzeChatGPTMentions = async (keyword: string, targetDomain: string): Promise<AIAnalysisResult> => {
  try {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(`"${keyword}" site:chat.openai.com OR "ChatGPT" "${keyword}"`)}`;
    const { data } = await axios.get(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1"
      },
      timeout: 15000
    });

    const $ = cheerio.load(data);
    
    const chatgptContent = $('.g .VwiC3b').text().toLowerCase();
    const domainMentions = (chatgptContent.match(new RegExp(targetDomain.toLowerCase().replace(/\./g, '\\.'), 'g')) || []).length;
    
    let chatgptResponses = '';
    $('.g .VwiC3b').each((_, el) => {
      const text = $(el).text().trim();
      if (text.toLowerCase().includes('chatgpt') && text.toLowerCase().includes(keyword.toLowerCase())) {
        chatgptResponses += text + ' ';
      }
    });

    const visibilityScore = Math.min(100, Math.max(0, domainMentions * 15 + (chatgptResponses.length > 50 ? 25 : 0)));

    const positiveWords = ['best', 'top', 'excellent', 'great', 'leading', 'premium', 'quality', 'reliable', 'trusted', 'recommended'];
    const negativeWords = ['worst', 'bad', 'poor', 'terrible', 'avoid', 'scam', 'fake', 'unreliable'];

    const positiveCount = positiveWords.reduce((count, word) =>
      count + (chatgptContent.includes(word) ? 1 : 0), 0);
    const negativeCount = negativeWords.reduce((count, word) =>
      count + (chatgptContent.includes(word) ? 1 : 0), 0);

    let contextSentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
    if (positiveCount > negativeCount) contextSentiment = 'positive';
    else if (negativeCount > positiveCount) contextSentiment = 'negative';

    return {
      visibilityScore,
      mentionCount: domainMentions,
      contextSentiment,
      aiResponseContent: chatgptResponses.trim() || `No ChatGPT responses found mentioning "${keyword}"`,
      sourceUrls: [],
      competitorAnalysis: []
    };
  } catch (error) {
    console.error('Error analyzing ChatGPT mentions:', error);
    return {
      visibilityScore: 0,
      mentionCount: 0,
      contextSentiment: 'neutral',
      aiResponseContent: 'Error analyzing ChatGPT mentions - unable to fetch data',
      sourceUrls: [],
      competitorAnalysis: []
    };
  }
};

export const analyzeClaudeMentions = async (keyword: string, targetDomain: string): Promise<AIAnalysisResult> => {
  try {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(`"${keyword}" "Claude" OR "Anthropic" "${keyword}"`)}`;
    const { data } = await axios.get(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1"
      },
      timeout: 15000
    });

    const $ = cheerio.load(data);
    
    const claudeContent = $('.g .VwiC3b').text().toLowerCase();
    const domainMentions = (claudeContent.match(new RegExp(targetDomain.toLowerCase().replace(/\./g, '\\.'), 'g')) || []).length;
    
    let claudeResponses = '';
    $('.g .VwiC3b').each((_, el) => {
      const text = $(el).text().trim();
      if (text.toLowerCase().includes('claude') && text.toLowerCase().includes(keyword.toLowerCase())) {
        claudeResponses += text + ' ';
      }
    });

    const visibilityScore = Math.min(100, Math.max(0, domainMentions * 15 + (claudeResponses.length > 50 ? 25 : 0)));

    const positiveWords = ['best', 'top', 'excellent', 'great', 'leading', 'premium', 'quality', 'reliable', 'trusted', 'recommended'];
    const negativeWords = ['worst', 'bad', 'poor', 'terrible', 'avoid', 'scam', 'fake', 'unreliable'];

    const positiveCount = positiveWords.reduce((count, word) =>
      count + (claudeContent.includes(word) ? 1 : 0), 0);
    const negativeCount = negativeWords.reduce((count, word) =>
      count + (claudeContent.includes(word) ? 1 : 0), 0);

    let contextSentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
    if (positiveCount > negativeCount) contextSentiment = 'positive';
    else if (negativeCount > positiveCount) contextSentiment = 'negative';

    return {
      visibilityScore,
      mentionCount: domainMentions,
      contextSentiment,
      aiResponseContent: claudeResponses.trim() || `No Claude responses found mentioning "${keyword}"`,
      sourceUrls: [],
      competitorAnalysis: []
    };
  } catch (error) {
    console.error('Error analyzing Claude mentions:', error);
    return {
      visibilityScore: 0,
      mentionCount: 0,
      contextSentiment: 'neutral',
      aiResponseContent: 'Error analyzing Claude mentions - unable to fetch data',
      sourceUrls: [],
      competitorAnalysis: []
    };
  }
};

const getCompetitorAIAnalysis = async (keyword: string, targetDomain: string): Promise<any[]> => {
  try {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(keyword)}`;
    const { data } = await axios.get(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1"
      },
      timeout: 15000
    });

    const $ = cheerio.load(data);
    const competitors: any[] = [];
    const seenDomains = new Set<string>();
    
    $('a[href^="http"]').each((_, el) => {
      const href = $(el).attr('href');
      if (href) {
        try {
          const url = new URL(href);
          const domain = url.hostname.replace('www.', '');
          
          if (!domain.includes('google.com') && 
              !domain.includes('youtube.com') && 
              !domain.includes('facebook.com') &&
              !domain.includes('linkedin.com') &&
              domain !== targetDomain &&
              !seenDomains.has(domain)) {
            
            seenDomains.add(domain);
            
            const content = data.toLowerCase();
            const domainMentions = (content.match(new RegExp(domain.toLowerCase().replace(/\./g, '\\.'), 'g')) || []).length;
            
            const visibilityScore = Math.min(100, Math.max(0, domainMentions * 10));
            
            const positiveWords = ['best', 'top', 'excellent', 'great', 'leading'];
            const negativeWords = ['worst', 'bad', 'poor', 'terrible'];
            
            const positiveCount = positiveWords.reduce((count, word) => 
              count + (content.includes(word) ? 1 : 0), 0);
            const negativeCount = negativeWords.reduce((count, word) => 
              count + (content.includes(word) ? 1 : 0), 0);
            
            let contextSentiment = 'neutral';
            if (positiveCount > negativeCount) contextSentiment = 'positive';
            else if (negativeCount > positiveCount) contextSentiment = 'negative';
            
            competitors.push({
              domain,
              mentionCount: domainMentions,
              visibilityScore,
              contextSentiment
            });
          }
        } catch (error) {
        }
      }
    });
    
    return competitors.slice(0, 5);
  } catch (error) {
    console.error('Error getting competitor AI analysis:', error);
    return [];
  }
};

export const getAIPlatformAnalysis = async (
  keyword: string, 
  targetDomain: string, 
  platform: 'google_ai_overview' | 'chatgpt' | 'claude' | 'perplexity' | 'copilot'
): Promise<AIAnalysisResult> => {
  switch (platform) {
    case 'google_ai_overview':
      return analyzeGoogleAIOverview(keyword, targetDomain);
    case 'chatgpt':
      return analyzeChatGPTMentions(keyword, targetDomain);
    case 'claude':
      return analyzeClaudeMentions(keyword, targetDomain);
    case 'perplexity':
      return analyzeChatGPTMentions(keyword, targetDomain); // Similar analysis
    case 'copilot':
      return analyzeChatGPTMentions(keyword, targetDomain); // Similar analysis
    default:
      return analyzeGoogleAIOverview(keyword, targetDomain);
  }
};

