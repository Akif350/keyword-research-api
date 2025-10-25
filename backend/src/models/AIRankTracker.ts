import mongoose, { Document, Schema } from 'mongoose';

export interface IAIRankTracker extends Document {
  keyword: string;
  domain: string;
  aiPlatform: string;
  visibilityScore: number;
  mentionCount: number;
  contextSentiment: string;
  aiResponseContent: string;
  sourceUrls: string[];
  competitorAnalysis: {
    domain: string;
    mentionCount: number;
    visibilityScore: number;
    contextSentiment: string;
  }[];
  trackingHistory: {
    date: Date;
    visibilityScore: number;
    mentionCount: number;
    contextSentiment: string;
  }[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AIRankTrackerSchema: Schema = new Schema({
  keyword: {
    type: String,
    required: true,
    trim: true
  },
  domain: {
    type: String,
    required: true,
    trim: true
  },
  aiPlatform: {
    type: String,
    required: true,
    enum: ['google_ai_overview', 'chatgpt', 'claude', 'perplexity', 'copilot'],
    default: 'google_ai_overview'
  },
  visibilityScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  mentionCount: {
    type: Number,
    default: 0
  },
  contextSentiment: {
    type: String,
    enum: ['positive', 'neutral', 'negative'],
    default: 'neutral'
  },
  aiResponseContent: {
    type: String,
    trim: true
  },
  sourceUrls: [{
    type: String
  }],
  competitorAnalysis: [{
    domain: String,
    mentionCount: Number,
    visibilityScore: Number,
    contextSentiment: String
  }],
  trackingHistory: [{
    date: {
      type: Date,
      default: Date.now
    },
    visibilityScore: Number,
    mentionCount: Number,
    contextSentiment: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

AIRankTrackerSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model<IAIRankTracker>('AIRankTracker', AIRankTrackerSchema);

