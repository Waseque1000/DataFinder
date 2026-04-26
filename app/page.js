'use client';
import { motion } from 'framer-motion';
import { Upload, Database, CheckCircle2, AlertCircle, History, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-12 space-y-6">
        <motion.h1 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-5xl md:text-6xl font-extrabold tracking-tight"
        >
          Compare Data with <br />
          <span className="gradient-text">Unmatched Precision</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-secondary-foreground/70 max-w-2xl mx-auto"
        >
          DataMatch Pro helps you sync CSV and XLSX records across systems. 
          Detect mismatches, find duplicates, and clean your data in seconds.
        </motion.p>
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center gap-4"
        >
          <Link href="/upload" className="btn-primary flex items-center gap-2 group">
            Start New Comparison
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="/history" className="px-6 py-3 border border-border rounded-lg hover:bg-secondary font-semibold transition-colors flex items-center gap-2">
            <History className="w-4 h-4" />
            View History
          </Link>
        </motion.div>
      </section>

      {/* Features Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid md:grid-cols-3 gap-6"
      >
        <FeatureCard 
          icon={<Upload className="w-6 h-6 text-primary" />}
          title="Smart Upload"
          description="Drag and drop CSV or XLSX files. Auto-detect headers and preview data before processing."
        />
        <FeatureCard 
          icon={<CheckCircle2 className="w-6 h-6 text-success" />}
          title="Precise Matching"
          description="Match records by ID or Email with exact and fuzzy logic to catch typos."
        />
        <FeatureCard 
          icon={<Database className="w-6 h-6 text-accent" />}
          title="Deep Analytics"
          description="Interactive charts and detailed reports on missing records and duplicates."
        />
      </motion.div>

      {/* Quick Stats Placeholder */}
      <div className="glass-card p-8 text-center space-y-4">
        <h3 className="text-2xl font-bold">Data Quality Overview</h3>
        <p className="text-secondary-foreground/60">Upload files to see real-time analytics of your dataset quality.</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <StatBox label="Total Compared" value="0" />
          <StatBox label="Match Rate" value="0%" />
          <StatBox label="Duplicates" value="0" />
          <StatBox label="Issues Found" value="0" />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="glass-card p-6 hover:border-primary/50 transition-colors group">
      <div className="w-12 h-12 bg-background/50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-secondary-foreground/60 leading-relaxed">{description}</p>
    </div>
  );
}

function StatBox({ label, value }) {
  return (
    <div className="bg-background/40 border border-border/50 p-4 rounded-xl">
      <div className="text-3xl font-extrabold text-primary">{value}</div>
      <div className="text-xs font-medium text-secondary-foreground/40 uppercase tracking-wider mt-1">{label}</div>
    </div>
  );
}
