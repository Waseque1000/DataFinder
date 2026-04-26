import mongoose from 'mongoose';

const ComparisonSchema = new mongoose.Schema({
  title: String,
  fileNameA: String,
  fileNameB: String,
  timestamp: { type: Date, default: Date.now },
  stats: {
    totalA: Number,
    totalB: Number,
    matches: Number,
    mismatches: Number,
    missingA: Number,
    missingB: Number,
    duplicates: Number,
  },
  results: {
    matching: Array,
    mismatching: Array,
    missingInA: Array,
    missingInB: Array,
    duplicates: Array,
  }
}, { timestamps: true });

export default mongoose.models.Comparison || mongoose.model('Comparison', ComparisonSchema);
