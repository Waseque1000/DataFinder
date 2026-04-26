'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Play, ArrowRight, Table as TableIcon, Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import FileUpload from '@/components/FileUpload';

export default function UploadPage() {
  const router = useRouter();
  const [fileA, setFileA] = useState({ data: null, name: '' });
  const [fileB, setFileB] = useState({ data: null, name: '' });
  const [columnsA, setColumnsA] = useState([]);
  const [columnsB, setColumnsB] = useState([]);
  const [mapping, setMapping] = useState({
    idA: '', idB: '',
    emailA: '', emailB: '',
    nameA: '', nameB: ''
  });

  const handleDataA = (data, name) => {
    setFileA({ data, name });
    if (data && data.length > 0) {
      const cols = Object.keys(data[0]);
      setColumnsA(cols);
      // Auto-mapping logic
      const idCol = cols.find(c => /id|key/i.test(c)) || '';
      const emailCol = cols.find(c => /mail|email/i.test(c)) || '';
      const nameCol = cols.find(c => /name|fullname/i.test(c)) || '';
      setMapping(prev => ({ ...prev, idA: idCol, emailA: emailCol, nameA: nameCol }));
    }
  };

  const handleDataB = (data, name) => {
    setFileB({ data, name });
    if (data && data.length > 0) {
      const cols = Object.keys(data[0]);
      setColumnsB(cols);
      const idCol = cols.find(c => /id|key/i.test(c)) || '';
      const emailCol = cols.find(c => /mail|email/i.test(c)) || '';
      const nameCol = cols.find(c => /name|fullname/i.test(c)) || '';
      setMapping(prev => ({ ...prev, idB: idCol, emailB: emailCol, nameB: nameCol }));
    }
  };

  const handleStartComparison = () => {
    // Save to local storage for the results page to pick up (or pass via state)
    const config = {
      fileA,
      fileB,
      mapping
    };
    localStorage.setItem('compare_config', JSON.stringify(config));
    router.push('/compare');
  };

  const isReady = fileA.data && fileB.data && mapping.idA && mapping.idB;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">New Comparison</h1>
          <p className="text-secondary-foreground/60">Upload your datasets and map matching columns.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <FileUpload label="Primary File (Source A)" onDataLoaded={handleDataA} />
        <FileUpload label="Secondary File (Target B)" onDataLoaded={handleDataB} />
      </div>

      <AnimatePresence>
        {fileA.data && fileB.data && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 space-y-6"
          >
            <div className="flex items-center gap-2 text-xl font-bold">
              <Settings className="w-5 h-5 text-primary" />
              Column Mapping
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <MappingField 
                label="Primary ID (Required)" 
                optionsA={columnsA} 
                optionsB={columnsB} 
                valueA={mapping.idA}
                valueB={mapping.idB}
                onChangeA={(v) => setMapping(p => ({...p, idA: v}))}
                onChangeB={(v) => setMapping(p => ({...p, idB: v}))}
                icon={<Info className="w-4 h-4 text-blue-400" />}
                tooltip="Used for exact record matching"
              />
              <MappingField 
                label="Email Address" 
                optionsA={columnsA} 
                optionsB={columnsB} 
                valueA={mapping.emailA}
                valueB={mapping.emailB}
                onChangeA={(v) => setMapping(p => ({...p, emailA: v}))}
                onChangeB={(v) => setMapping(p => ({...p, emailB: v}))}
              />
              <MappingField 
                label="Full Name (Fuzzy Match)" 
                optionsA={columnsA} 
                optionsB={columnsB} 
                valueA={mapping.nameA}
                valueB={mapping.nameB}
                onChangeA={(v) => setMapping(p => ({...p, nameA: v}))}
                onChangeB={(v) => setMapping(p => ({...p, nameB: v}))}
              />
            </div>

            <div className="pt-6 border-t border-border flex justify-between items-center">
              <div className="text-sm text-secondary-foreground/50 flex items-center gap-2">
                <TableIcon className="w-4 h-4" />
                Detected {fileA.data.length} rows in A and {fileB.data.length} rows in B
              </div>
              <button 
                onClick={handleStartComparison}
                disabled={!isReady}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all
                  ${isReady ? 'btn-primary' : 'bg-secondary text-secondary-foreground/30 cursor-not-allowed'}
                `}
              >
                Run Comparison
                <Play className="w-4 h-4 fill-current" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MappingField({ label, optionsA, optionsB, valueA, valueB, onChangeA, onChangeB, icon, tooltip }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 text-sm font-semibold">
        {label}
        {icon}
      </div>
      <div className="space-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-secondary-foreground/40 uppercase font-bold px-1">File A</span>
          <select 
            value={valueA} 
            onChange={(e) => onChangeA(e.target.value)}
            className="w-full bg-background/50 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
          >
            <option value="">Select Column...</option>
            {optionsA.map(col => <option key={col} value={col}>{col}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-secondary-foreground/40 uppercase font-bold px-1">File B</span>
          <select 
            value={valueB} 
            onChange={(e) => onChangeB(e.target.value)}
            className="w-full bg-background/50 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
          >
            <option value="">Select Column...</option>
            {optionsB.map(col => <option key={col} value={col}>{col}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}
