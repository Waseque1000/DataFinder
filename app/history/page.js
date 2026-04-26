'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Trash2, Calendar, FileText, ChevronRight, BarChart2 } from 'lucide-react';
import Link from 'next/link';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async (id) => {
    if (!confirm('Are you sure you want to delete this comparison?')) return;
    try {
      await fetch('/api/history', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      fetchHistory();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Comparison History</h1>
          <p className="text-secondary-foreground/60">Review your past data audits and results.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        </div>
      ) : history.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-4">
          <div className="w-16 h-16 bg-secondary/30 rounded-full flex items-center justify-center mx-auto text-secondary-foreground/40">
            <History className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold">No history found</h2>
          <p className="text-secondary-foreground/60">You haven't saved any comparisons yet.</p>
          <Link href="/upload" className="btn-primary inline-flex">Start Your First Comparison</Link>
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {history.map((record) => (
              <motion.div 
                key={record._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="glass-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group hover:border-primary/30 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <BarChart2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{record.title}</h3>
                    <div className="flex items-center gap-4 text-xs text-secondary-foreground/40 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(record.timestamp).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        {record.fileNameA} vs {record.fileNameB}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 w-full md:w-auto border-t md:border-t-0 border-border pt-4 md:pt-0">
                  <div className="flex gap-4">
                    <HistoryStat label="Matches" value={record.stats.matches} color="text-success" />
                    <HistoryStat label="Mismatches" value={record.stats.mismatches} color="text-warning" />
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => deleteRecord(record._id)}
                      className="p-2 text-destructive/40 hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <button className="p-2 hover:bg-secondary rounded-lg text-secondary-foreground/40 hover:text-foreground transition-all">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function HistoryStat({ label, value, color }) {
  return (
    <div className="text-center min-w-[60px]">
      <div className={`text-sm font-bold ${color}`}>{value}</div>
      <div className="text-[10px] uppercase font-bold text-secondary-foreground/30">{label}</div>
    </div>
  );
}
