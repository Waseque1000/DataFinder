'use client';
import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, CheckCircle2, AlertTriangle, FileQuestion, 
  Copy, Save, Download, ArrowLeft, MailWarning, Trash2,
  Sparkles, Wand2, ShieldCheck, Zap
} from 'lucide-react';
import Link from 'next/link';
import { compareDatasets } from '@/lib/comparator';
import DataTable from '@/components/DataTable';
import DiffViewer from '@/components/DiffViewer';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import * as XLSX from 'xlsx';

export default function ComparePage() {
  const [config, setConfig] = useState(null);
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('matching');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('compare_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      setConfig(parsed);
      
      // Run comparison
      const res = compareDatasets(parsed.fileA.data, parsed.fileB.data, {
        idColA: parsed.mapping.idA,
        idColB: parsed.mapping.idB,
        emailColA: parsed.mapping.emailA,
        emailColB: parsed.mapping.emailB,
        nameColA: parsed.mapping.nameA,
        nameColB: parsed.mapping.nameB,
      });
      setResults(res);
    }
  }, []);

  if (!config || !results) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-secondary-foreground/60">Processing datasets and calculating differences...</p>
      </div>
    );
  }

  const chartData = [
    { name: 'Matches', value: results.matching.length, color: '#10b981' },
    { name: 'Mismatches', value: results.mismatching.length, color: '#f59e0b' },
    { name: 'Missing B', value: results.missingInB.length, color: '#ef4444' },
    { name: 'Missing A', value: results.missingInA.length, color: '#6366f1' },
  ];

  const handleExport = (data, fileName) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");
    XLSX.writeFile(wb, `${fileName}.xlsx`);
  };

  const handleSaveToHistory = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Comparison: ${config.fileA.name} vs ${config.fileB.name}`,
          fileNameA: config.fileA.name,
          fileNameB: config.fileB.name,
          stats: {
            totalA: config.fileA.data.length,
            totalB: config.fileB.data.length,
            matches: results.matching.length,
            mismatches: results.mismatching.length,
            missingA: results.missingInA.length,
            missingB: results.missingInB.length,
            duplicates: results.duplicatesA.length + (results.duplicatesB?.length || 0),
          },
          results: {
            matching: results.matching.slice(0, 100), 
            mismatching: results.mismatching.slice(0, 100),
          }
        })
      });
      if (response.ok) alert('Saved to history successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <Link href="/upload" className="text-sm text-primary flex items-center gap-1 mb-2 hover:underline">
            <ArrowLeft className="w-3 h-3" /> Back to Upload
          </Link>
          <h1 className="text-3xl font-bold">Comparison Results</h1>
          <p className="text-secondary-foreground/60">{config.fileA.name} vs {config.fileB.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSaveToHistory}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors text-sm font-medium"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save to History'}
          </button>
          <button 
            onClick={() => handleExport(results.matching, 'full_report')}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            Export Full Report
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard 
          icon={<CheckCircle2 className="w-5 h-5 text-success" />} 
          label="Total Matches" 
          value={results.matching.length} 
          sub="Records in sync"
        />
        <StatsCard 
          icon={<MailWarning className="w-5 h-5 text-warning" />} 
          label="Mismatches" 
          value={results.mismatching.length} 
          sub="ID matches, Data differs"
        />
        <StatsCard 
          icon={<FileQuestion className="w-5 h-5 text-destructive" />} 
          label="Missing in File B" 
          value={results.missingInB.length} 
          sub={`Records only in ${config.fileA.name}`}
        />
        <StatsCard 
          icon={<Sparkles className="w-5 h-5 text-accent" />} 
          label="AI Suggestions" 
          value={results.fuzzySuggestions?.length || 0} 
          sub="Potential typo matches"
        />
      </div>

      {/* Data Cleaning Tools */}
      <div className="glass-card p-4 flex flex-wrap gap-4 items-center bg-primary/5 border-primary/20">
        <div className="flex items-center gap-2 text-sm font-bold text-primary">
          <Wand2 className="w-4 h-4" />
          Cleaning Tools:
        </div>
        <button className="flex items-center gap-2 px-3 py-1.5 bg-background border border-border rounded-lg text-xs hover:border-primary transition-colors">
          <Zap className="w-3 h-3 text-amber-500" /> Remove Duplicates
        </button>
        <button className="flex items-center gap-2 px-3 py-1.5 bg-background border border-border rounded-lg text-xs hover:border-primary transition-colors">
          <ShieldCheck className="w-3 h-3 text-emerald-500" /> Normalize Emails
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Charts Section */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card p-6 h-full">
            <h3 className="text-sm font-bold uppercase tracking-wider text-secondary-foreground/40 mb-6 flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Distribution
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 mt-4">
              {chartData.map((item) => (
                <div key={item.name} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-secondary-foreground/70">{item.name}</span>
                  </div>
                  <span className="font-bold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Data Tabs Section */}
        <div className="md:col-span-2 glass-card overflow-hidden">
          <div className="flex border-b border-border bg-secondary/20 overflow-x-auto scrollbar-hide">
            <TabButton active={activeTab === 'matching'} onClick={() => setActiveTab('matching')} label="Matches" count={results.matching.length} />
            <TabButton active={activeTab === 'mismatches'} onClick={() => setActiveTab('mismatches')} label="Mismatches" count={results.mismatching.length} />
            <TabButton active={activeTab === 'suggestions'} onClick={() => setActiveTab('suggestions')} label="AI Suggestions" count={results.fuzzySuggestions?.length || 0} />
            <TabButton active={activeTab === 'missing'} onClick={() => setActiveTab('missing')} label="Missing" count={results.missingInB.length} />
            <TabButton active={activeTab === 'duplicates'} onClick={() => setActiveTab('duplicates')} label="Duplicates" count={results.duplicatesA.length} />
          </div>
          <div className="p-6">
            {activeTab === 'matching' && (
              <DataTable 
                title="Matching Records" 
                data={results.matching.map(m => m.fileA)}
                columns={Object.keys(config.fileA.data[0]).map(k => ({ key: k, label: k }))}
                onExport={() => handleExport(results.matching.map(m => m.fileA), 'matches')}
              />
            )}
            {activeTab === 'mismatches' && (
              <DataTable 
                title="Mismatching Data" 
                data={results.mismatching}
                columns={[
                  { key: 'id', label: 'ID' },
                  { 
                    key: 'diff', 
                    label: 'Difference (Email)', 
                    render: (r) => (
                      <DiffViewer 
                        oldVal={r.fileA[config.mapping.emailA]} 
                        newVal={r.fileB[config.mapping.emailB]} 
                        label="Email Change" 
                      />
                    )
                  },
                  { key: 'status', label: 'Issue', render: (r) => <span className="text-warning font-bold">{r.status}</span> }
                ]}
                onExport={() => handleExport(results.mismatching, 'mismatches')}
              />
            )}
            {activeTab === 'suggestions' && (
              <DataTable 
                title="AI Fuzzy Suggestions" 
                data={results.fuzzySuggestions || []}
                columns={[
                  { key: 'id', label: 'ID (Source)', render: (r) => r.rowA[config.mapping.idA] },
                  { 
                    key: 'comparison', 
                    label: 'Similarity Check', 
                    render: (r) => (
                      <DiffViewer 
                        oldVal={r.rowA[config.mapping.nameA]} 
                        newVal={r.suggestion[config.mapping.nameB]} 
                        label={`Name Similarity (${(r.score * 100).toFixed(0)}%)`} 
                      />
                    )
                  },
                  { key: 'score', label: 'Confidence', render: (r) => (
                    <div className="w-full bg-secondary/30 rounded-full h-2 mt-1">
                      <div className="bg-primary h-2 rounded-full" style={{ width: `${r.score * 100}%` }}></div>
                    </div>
                  )}
                ]}
                onExport={() => handleExport(results.fuzzySuggestions, 'suggestions')}
              />
            )}
            {activeTab === 'missing' && (
              <DataTable 
                title={`Missing in ${config.fileB.name}`} 
                data={results.missingInB}
                columns={Object.keys(config.fileA.data[0]).map(k => ({ key: k, label: k }))}
                onExport={() => handleExport(results.missingInB, 'missing_in_b')}
              />
            )}
            {activeTab === 'duplicates' && (
              <DataTable 
                title="Internal Duplicates (File A)" 
                data={results.duplicatesA}
                columns={Object.keys(config.fileA.data[0]).map(k => ({ key: k, label: k })).concat({ key: '_reason', label: 'Reason' })}
                onExport={() => handleExport(results.duplicatesA, 'duplicates')}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ icon, label, value, sub }) {
  return (
    <div className="glass-card p-6 space-y-2">
      <div className="flex justify-between items-start">
        <div className="p-2 bg-background/50 rounded-lg">{icon}</div>
        <div className="text-2xl font-bold">{value}</div>
      </div>
      <div>
        <div className="text-xs font-semibold text-secondary-foreground/40 uppercase tracking-wider">{label}</div>
        <div className="text-[10px] text-secondary-foreground/30 mt-0.5">{sub}</div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, label, count }) {
  return (
    <button 
      onClick={onClick}
      className={`px-6 py-4 text-sm font-bold flex items-center gap-2 transition-all
        ${active ? 'text-primary bg-background border-b-2 border-primary' : 'text-secondary-foreground/50 hover:bg-secondary/30'}
      `}
    >
      {label}
      <span className={`px-1.5 py-0.5 rounded-full text-[10px] 
        ${active ? 'bg-primary/10 text-primary' : 'bg-secondary text-secondary-foreground/40'}
      `}>
        {count}
      </span>
    </button>
  );
}
