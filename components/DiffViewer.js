'use client';
import { motion } from 'framer-motion';

export default function DiffViewer({ oldVal, newVal, label }) {
  return (
    <div className="space-y-1">
      <div className="text-[10px] uppercase font-bold text-secondary-foreground/40">{label}</div>
      <div className="flex flex-col gap-1 font-mono text-xs">
        <div className="flex items-center gap-2 p-1.5 bg-destructive/10 text-destructive rounded border border-destructive/20 line-through opacity-70">
          <span className="w-3">-</span>
          <span>{String(oldVal || 'None')}</span>
        </div>
        <div className="flex items-center gap-2 p-1.5 bg-success/10 text-success rounded border border-success/20">
          <span className="w-3">+</span>
          <span>{String(newVal || 'None')}</span>
        </div>
      </div>
    </div>
  );
}
