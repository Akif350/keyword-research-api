import swaggerJsdoc from 'swagger-jsdoc';
import { Application } from 'express';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Keyword.com Clone API',
      version: '1.0.0',
      description: 'A comprehensive keyword research and SEO tracking platform similar to keyword.com',
      contact: {
        name: 'API Support',
        email: 'support@keywordclone.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server'
      }
    ],
    components: {
      schemas: {
        Keyword: {
          type: 'object',
          properties: {
            keyword: {
              type: 'string',
              description: 'The keyword to analyze'
            },
            searchVolume: {
              type: 'number',
              description: 'Monthly search volume'
            },
            difficulty: {
              type: 'number',
              description: 'Keyword difficulty score (0-100)'
            },
            cpc: {
              type: 'number',
              description: 'Cost per click'
            },
            competition: {
              type: 'string',
              enum: ['Low', 'Medium', 'High'],
              description: 'Competition level'
            },
            relatedKeywords: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Related keywords'
            }
          }
        },
        RankTracker: {
          type: 'object',
          properties: {
            keyword: {
              type: 'string',
              description: 'The keyword being tracked'
            },
            domain: {
              type: 'string',
              description: 'The domain to track'
            },
            currentRank: {
              type: 'number',
              description: 'Current ranking position'
            },
            previousRank: {
              type: 'number',
              description: 'Previous ranking position'
            },
            rankChange: {
              type: 'number',
              description: 'Change in ranking'
            },
            serpFeatures: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'SERP features present'
            }
          }
        },
        AIRankTracker: {
          type: 'object',
          properties: {
            keyword: {
              type: 'string',
              description: 'The keyword being tracked'
            },
            domain: {
              type: 'string',
              description: 'The domain to track'
            },
            aiPlatform: {
              type: 'string',
              enum: ['google_ai_overview', 'chatgpt', 'claude', 'perplexity', 'copilot'],
              description: 'AI platform being analyzed'
            },
            visibilityScore: {
              type: 'number',
              description: 'AI visibility score (0-100)'
            },
            mentionCount: {
              type: 'number',
              description: 'Number of mentions in AI responses'
            },
            contextSentiment: {
              type: 'string',
              enum: ['positive', 'neutral', 'negative'],
              description: 'Sentiment of mentions'
            }
          }
        },
        OverviewTracker: {
          type: 'object',
          properties: {
            domain: {
              type: 'string',
              description: 'The domain being analyzed'
            },
            title: {
              type: 'string',
              description: 'Page title'
            },
            description: {
              type: 'string',
              description: 'Meta description'
            },
            contentAnalysis: {
              type: 'object',
              properties: {
                wordCount: {
                  type: 'number',
                  description: 'Total word count'
                },
                readabilityScore: {
                  type: 'number',
                  description: 'Readability score (0-100)'
                },
                contentQuality: {
                  type: 'string',
                  enum: ['Poor', 'Fair', 'Good', 'Excellent'],
                  description: 'Content quality rating'
                }
              }
            },
            technicalSEO: {
              type: 'object',
              properties: {
                pageSpeed: {
                  type: 'number',
                  description: 'Page speed score (0-100)'
                },
                mobileFriendly: {
                  type: 'boolean',
                  description: 'Mobile-friendly status'
                },
                sslEnabled: {
                  type: 'boolean',
                  description: 'SSL certificate status'
                }
              }
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Error message'
            }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/app.ts'] // All route files
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app: Application): void => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Keyword.com Clone API Documentation'
  }));
};

export default specs;