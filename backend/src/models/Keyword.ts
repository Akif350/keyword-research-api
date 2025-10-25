import mongoose, { Document, Schema } from 'mongoose';

export interface IKeyword extends Document {
  keyword: string;
  searchVolume: number;
  difficulty: number;
  cpc: number;
  competition: string;
  relatedKeywords: string[];
  createdAt: Date;
  updatedAt: Date;
}

const KeywordSchema: Schema = new Schema({
  keyword: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  searchVolume: {
    type: Number,
    default: 0
  },
  difficulty: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  cpc: {
    type: Number,
    default: 0
  },
  competition: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Low'
  },
  relatedKeywords: [{
    type: String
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

KeywordSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.model<IKeyword>('Keyword', KeywordSchema);

