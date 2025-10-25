import mongoose, { Document, Schema } from 'mongoose';

export interface IOverviewTracker extends Document {
  domain: string;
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
    keywordDensity: Map<string, number>;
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
  trackingHistory: {
    date: Date;
    metrics: {
      wordCount: number;
      readabilityScore: number;
      pageSpeed: number;
    };
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const OverviewTrackerSchema: Schema = new Schema({
  domain: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  title: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  metaKeywords: [{
    type: String
  }],
  headings: {
    h1: [String],
    h2: [String],
    h3: [String]
  },
  images: [{
    alt: String,
    src: String,
    title: String
  }],
  links: {
    internal: {
      type: Number,
      default: 0
    },
    external: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      default: 0
    }
  },
  contentAnalysis: {
    wordCount: {
      type: Number,
      default: 0
    },
    readabilityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    keywordDensity: {
      type: Object,
      default: {}
    },
    contentQuality: {
      type: String,
      enum: ['Poor', 'Fair', 'Good', 'Excellent'],
      default: 'Fair'
    }
  },
  technicalSEO: {
    pageSpeed: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    mobileFriendly: {
      type: Boolean,
      default: false
    },
    sslEnabled: {
      type: Boolean,
      default: false
    },
    robotsTxt: {
      type: Boolean,
      default: false
    },
    sitemap: {
      type: Boolean,
      default: false
    }
  },
  socialMedia: {
    facebook: String,
    twitter: String,
    linkedin: String,
    instagram: String
  },
  aiOverview: {
    isPresent: {
      type: Boolean,
      default: false
    },
    content: String,
    sources: [String],
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  trackingHistory: [{
    date: {
      type: Date,
      default: Date.now
    },
    metrics: {
      wordCount: Number,
      readabilityScore: Number,
      pageSpeed: Number
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

OverviewTrackerSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model<IOverviewTracker>('OverviewTracker', OverviewTrackerSchema);

