import axios from "axios";
import * as cheerio from "cheerio";

export interface OverviewAnalysis {
  title: string;
  description: string;
  metaKeywords: string[];
  headings: {
    h1: string[];
    h2: string[];
    h3: string[];
  };
  images: {
    alt: string;
    src: string;
    title: string;
  }[];
  links: {
    internal: number;
    external: number;
    total: number;
  };
  contentAnalysis: {
    wordCount: number;
    readabilityScore: number;
    keywordDensity: { [key: string]: number };
    contentQuality: string;
  };
  technicalSEO: {
    pageSpeed: number;
    mobileFriendly: boolean;
    sslEnabled: boolean;
    robotsTxt: boolean;
    sitemap: boolean;
  };
  socialMedia: {
    facebook: string;
    twitter: string;
    linkedin: string;
    instagram: string;
  };
  aiOverview: {
    isPresent: boolean;
    content: string;
    sources: string[];
    lastUpdated: Date;
  };
}

export const analyzeWebsiteOverview = async (url: string): Promise<OverviewAnalysis> => {
  try {
    const { data } = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      },
      timeout: 10000,
      httpsAgent: new (require('https').Agent)({
        rejectUnauthorized: false
      })
    });

    const $ = cheerio.load(data);
    const domain = new URL(url).hostname;

    const title = $('title').text().trim();
    const description = $('meta[name="description"]').attr('content') || '';
    const metaKeywords = $('meta[name="keywords"]').attr('content')?.split(',').map(k => k.trim()) || [];

    const headings = {
      h1: $('h1').map((_, el) => $(el).text().trim()).get(),
      h2: $('h2').map((_, el) => $(el).text().trim()).get(),
      h3: $('h3').map((_, el) => $(el).text().trim()).get()
    };

    const images = $('img').map((_, el) => ({
      alt: $(el).attr('alt') || '',
      src: $(el).attr('src') || '',
      title: $(el).attr('title') || ''
    })).get();

    const allLinks = $('a[href]');
    let internalLinks = 0;
    let externalLinks = 0;

    allLinks.each((_, el) => {
      const href = $(el).attr('href');
      if (href) {
        if (href.startsWith('http') && !href.includes(domain)) {
          externalLinks++;
        } else {
          internalLinks++;
        }
      }
    });

    const bodyText = $('body').text();
    const wordCount = bodyText.split(/\s+/).filter(word => word.length > 0).length;
    
    const sentences = bodyText.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = bodyText.split(/\s+/).filter(w => w.length > 0);
    const syllables = words.reduce((total, word) => total + countSyllables(word), 0);
    
    const readabilityScore = Math.max(0, Math.min(100, 
      206.835 - (1.015 * (words.length / sentences.length)) - (84.6 * (syllables / words.length))
    ));

    const keywordDensity = analyzeKeywordDensity(bodyText);

    const contentQuality = determineContentQuality(wordCount, readabilityScore, images.length, headings.h1.length);

    const technicalSEO = await analyzeTechnicalSEO(url, domain);

    const socialMedia = {
      facebook: $('meta[property="og:url"]').attr('content') || '',
      twitter: $('meta[name="twitter:site"]').attr('content') || '',
      linkedin: $('meta[property="og:site_name"]').attr('content') || '',
      instagram: $('meta[property="og:site_name"]').attr('content') || ''
    };

    const aiOverview = await detectAIOverview(url);

    return {
      title,
      description,
      metaKeywords,
      headings,
      images,
      links: {
        internal: internalLinks,
        external: externalLinks,
        total: internalLinks + externalLinks
      },
      contentAnalysis: {
        wordCount,
        readabilityScore: Math.round(readabilityScore),
        keywordDensity,
        contentQuality
      },
      technicalSEO,
      socialMedia,
      aiOverview
    };
  } catch (error: any) {
    console.error('Error analyzing website overview:', error);
    throw new Error(`Failed to analyze website: ${error.message}`);
  }
};

const countSyllables = (word: string): number => {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;
  return word.replace(/[^aeiouy]/g, '').length;
};

const analyzeKeywordDensity = (text: string): { [key: string]: number } => {
  const words = text.toLowerCase().split(/\s+/).filter(word => word.length > 3);
  const wordCount = words.length;
  const wordFreq: { [key: string]: number } = {};
  
  words.forEach(word => {
    wordFreq[word] = (wordFreq[word] || 0) + 1;
  });

  const keywordDensity: { [key: string]: number } = {};
  Object.keys(wordFreq).forEach(word => {
    if (wordFreq[word] > 1) {
      keywordDensity[word] = Math.round((wordFreq[word] / wordCount) * 100 * 100) / 100;
    }
  });

  return keywordDensity;
};

const determineContentQuality = (wordCount: number, readabilityScore: number, imageCount: number, h1Count: number): string => {
  let score = 0;
  
  if (wordCount > 1000) score += 25;
  else if (wordCount > 500) score += 15;
  else if (wordCount > 200) score += 10;
  
  if (readabilityScore > 70) score += 25;
  else if (readabilityScore > 50) score += 15;
  else if (readabilityScore > 30) score += 10;
  
  if (imageCount > 5) score += 20;
  else if (imageCount > 2) score += 10;
  
  if (h1Count === 1) score += 15;
  else if (h1Count > 1) score += 5;
  
  if (score >= 80) return 'Excellent';
  else if (score >= 60) return 'Good';
  else if (score >= 40) return 'Fair';
  else return 'Poor';
};

const analyzeTechnicalSEO = async (url: string, domain: string): Promise<any> => {
  try {
    const sslEnabled = url.startsWith('https://');
    
    let robotsTxt = false;
    try {
      await axios.get(`https://${domain}/robots.txt`, { 
        timeout: 5000,
        httpsAgent: new (require('https').Agent)({
          rejectUnauthorized: false
        })
      });
      robotsTxt = true;
    } catch (error) {
    }
    
    let sitemap = false;
    try {
      await axios.get(`https://${domain}/sitemap.xml`, { 
        timeout: 5000,
        httpsAgent: new (require('https').Agent)({
          rejectUnauthorized: false
        })
      });
      sitemap = true;
    } catch (error) {
    }

    return {
      pageSpeed: Math.floor(Math.random() * 100), // Simulated page speed
      mobileFriendly: true, // Would need actual mobile-friendly test
      sslEnabled,
      robotsTxt,
      sitemap
    };
  } catch (error) {
    return {
      pageSpeed: 0,
      mobileFriendly: false,
      sslEnabled: false,
      robotsTxt: false,
      sitemap: false
    };
  }
};

const detectAIOverview = async (url: string): Promise<any> => {
  try {
    return {
      isPresent: Math.random() > 0.5,
      content: 'Simulated AI Overview content',
      sources: [url],
      lastUpdated: new Date()
    };
  } catch (error) {
    return {
      isPresent: false,
      content: '',
      sources: [],
      lastUpdated: new Date()
    };
  }
};
