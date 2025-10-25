import mongoose, { Document, Schema } from 'mongoose';

export interface IRankTracker extends Document {
  keyword: string;
  domain: string;
  currentRank: number;
  previousRank: number;
  rankChange: number;
  searchEngine: string;
  location: string;
  device: string;
  serpFeatures: string[];
  competitorData: {
    domain: string;
    rank: number;
    title: string;
    url: string;
  }[];
  trackingHistory: {
    date: Date;
    rank: number;
    serpFeatures: string[];
  }[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RankTrackerSchema: Schema = new Schema({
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
  currentRank: {
    type: Number,
    default: 0
  },
  previousRank: {
    type: Number,
    default: 0
  },
  rankChange: {
    type: Number,
    default: 0
  },
  searchEngine: {
    type: String,
    default: 'google',
    enum: ['google', 'bing', 'yahoo']
  },
  location: {
    type: String,
    default: 'US'
  },
  device: {
    type: String,
    default: 'desktop',
    enum: ['desktop', 'mobile', 'tablet']
  },
  serpFeatures: [{
    type: String,
    enum: ['featured_snippet', 'knowledge_panel', 'local_pack', 'images', 'videos', 'news', 'shopping', 'people_also_ask']
  }],
  competitorData: [{
    domain: String,
    rank: Number,
    title: String,
    url: String
  }],
  trackingHistory: [{
    date: {
      type: Date,
      default: Date.now
    },
    rank: Number,
    serpFeatures: [String]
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

RankTrackerSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model<IRankTracker>('RankTracker', RankTrackerSchema);

