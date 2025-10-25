# Keyword Research & Rank Tracking API

A comprehensive keyword research and rank tracking system similar to keyword.com, built with Node.js, Express, TypeScript, and MongoDB.

## Features

### 1. AI Rank Tracker
- Monitor brand visibility across AI platforms (Google AI Overview, ChatGPT, Claude, Perplexity, Copilot)
- Track visibility scores, mention counts, and sentiment analysis
- Analyze competitor performance on AI platforms

### 2. Overview Tracker
- Comprehensive website analysis including content quality, technical SEO
- AI overview detection, readability analysis, keyword density
- Page speed analysis, mobile-friendliness, SSL status
- Robots.txt and sitemap validation

### 3. Keyword Research
- Google autocomplete suggestions
- Related keywords and long-tail keyword generation
- Competitor keyword analysis
- Keyword metrics (search volume, difficulty, CPC, competition)

### 4. Rank Tracking
- Real-time Google search result tracking
- SERP feature detection (featured snippets, knowledge panels, local packs)
- Competitor analysis and ranking history
- Multi-location and device tracking

## Tech Stack

- **Backend:** Node.js, Express.js, TypeScript
- **Database:** MongoDB with Mongoose
- **API Documentation:** Swagger/OpenAPI
- **Web Scraping:** Axios, Cheerio
- **Authentication:** JWT (ready for implementation)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd keyword-project
```

2. Install dependencies:
```bash
cd backend
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the development server:
```bash
npm run dev
```

## API Documentation

Once the server is running, visit:
- **Swagger UI:** `http://localhost:5000/api-docs`
- **API Base URL:** `http://localhost:5000/api`

## Main Endpoints

### Rank Tracking
- `POST /api/rank/track` - Track keyword ranking
- `GET /api/rank/history` - Get ranking history

### AI Rank Tracking
- `POST /api/ai-rank/track` - Track AI platform visibility
- `POST /api/ai-rank/analyze` - Comprehensive AI analysis

### Overview Analysis
- `POST /api/overview/analyze` - Analyze website overview

### Keyword Research
- `POST /api/keywords/suggestions` - Get keyword suggestions
- `POST /api/keywords/related` - Get related keywords
- `POST /api/keywords/metrics` - Analyze keyword metrics

## Usage Examples

### Track Website Ranking
```bash
curl -X POST http://localhost:5000/api/rank/track \
  -H "Content-Type: application/json" \
  -d '{
    "keyword": "web development",
    "domain": "example.com"
  }'
```

### Analyze Website Overview
```bash
curl -X POST http://localhost:5000/api/overview/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com"
  }'
```

## Project Structure

```
backend/
├── src/
│   ├── controllers/     # API route handlers
│   ├── models/         # MongoDB schemas
│   ├── routes/         # Express routes
│   ├── services/       # Business logic
│   ├── config/         # Configuration files
│   └── utils/          # Utility functions
├── package.json
└── tsconfig.json
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the GitHub repository.
