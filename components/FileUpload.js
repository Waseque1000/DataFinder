'use client';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle2, X } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export default function FileUpload({ onDataLoaded, label, id }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setLoading(true);

    const reader = new FileReader();
    const extension = selectedFile.name.split('.').pop().toLowerCase();

    reader.onload = (e) => {
      const data = e.target.result;
      let parsedData = [];

      if (extension === 'csv') {
        Papa.parse(data, {
          header: true,
          complete: (results) => {
            onDataLoaded(results.data, selectedFile.name);
            setLoading(false);
          },
        });
      } else if (['xlsx', 'xls'].includes(extension)) {
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        parsedData = XLSX.utils.sheet_to_json(sheet);
        onDataLoaded(parsedData, selectedFile.name);
        setLoading(false);
      }
    };

    if (extension === 'csv') {
      reader.readAsText(selectedFile);
    } else {
      reader.readAsBinaryString(selectedFile);
    }
  }, [onDataLoaded]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: false
  });

  const clearFile = (e) => {
    e.stopPropagation();
    setFile(null);
    onDataLoaded(null, null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end">
        <label className="text-sm font-semibold text-secondary-foreground/70">{label}</label>
        {file && <span className="text-xs text-success flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Ready</span>}
      </div>
      
      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer text-center flex flex-col items-center gap-4
          ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 bg-card/20'}
          ${file ? 'border-success/30 bg-success/5' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        {loading ? (
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        ) : file ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-success/10 text-success rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div className="text-sm font-medium truncate max-w-[200px]">{file.name}</div>
            <button 
              onClick={clearFile}
              className="text-xs text-destructive hover:underline flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Remove
            </button>
          </div>
        ) : (
          <>
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold">Click or drag file to upload</p>
              <p className="text-xs text-secondary-foreground/50 mt-1">Supports CSV, XLSX</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
