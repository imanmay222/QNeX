import React, { useRef, useState } from 'react';
import { CheckCircle2, FileText, Sparkles, UploadCloud, X } from 'lucide-react';

const ACCEPTED_EXTENSIONS = ['.pdf', '.txt', '.md', '.docx'];

function formatBytes(bytes) {
  if (!bytes || Number.isNaN(bytes)) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Reusable drag-and-drop reference material attachment component for future RAG indexing.
 * Self-contained UI state so it never interferes with existing quiz creation payloads.
 */
export function RAGDropzone({ files = [], onFilesChange }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  const handleSelectedFiles = (fileList) => {
    setError('');
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const valid = [];
    for (const file of incoming) {
      const lower = file.name.toLowerCase();
      const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
      if (!hasValidExt) {
        setError(`Unsupported file "${file.name}". Please attach PDF, TXT, MD, or DOCX notes.`);
        continue;
      }
      valid.push({
        id: `${file.name}-${file.size}-${Date.now()}`,
        name: file.name,
        size: formatBytes(file.size),
        status: 'Ready for RAG Indexing',
      });
    }

    if (valid.length && onFilesChange) {
      onFilesChange([...files, ...valid]);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleSelectedFiles(event.dataTransfer.files);
  };

  const removeFile = (id) => {
    if (!onFilesChange) return;
    onFilesChange(files.filter((file) => file.id !== id));
  };

  const hasFiles = files.length > 0;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#334155]">
          Attach Reference Material (PDF / Notes)
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            hasFiles
              ? 'bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]'
              : 'bg-[#F1F5F9] text-[#64748B]'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          {hasFiles ? 'RAG Context Ready' : 'Future RAG Slot'}
        </span>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`group cursor-pointer rounded-xl border-2 border-dashed p-4 text-center transition-all duration-200 ${
          isDragging
            ? 'border-[#3B82F6] bg-[#EFF6FF]/70'
            : hasFiles
              ? 'border-[#93C5FD] bg-[#F8FAFC] hover:border-[#3B82F6]'
              : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#3B82F6] hover:bg-[#EFF6FF]/40'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(',')}
          multiple
          className="hidden"
          onChange={(e) => {
            handleSelectedFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#2B7DE9] shadow-sm ring-1 ring-[#E2E8F0] transition-transform duration-200 group-hover:scale-105">
          <UploadCloud className="h-5 w-5" />
        </div>
        <p className="text-xs font-semibold text-[#0F172A]">
          Drop PDF lecture notes or click to browse
        </p>
        <p className="mt-0.5 text-[11px] text-[#64748B]">
          Supports PDF, DOCX, Markdown & TXT for grounded question generation
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3 py-1.5 text-xs font-medium text-[#E11D48]">
          {error}
        </p>
      )}

      {hasFiles && (
        <div className="space-y-1.5">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 shadow-sm"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#0F172A]">
                    {file.name}
                  </p>
                  <p className="flex items-center gap-1 text-[11px] font-medium text-[#059669]">
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    <span>
                      {file.size} • {file.status}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeFile(file.id)}
                className="rounded-lg p-1 text-[#94A3B8] transition-colors hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                aria-label={`Remove ${file.name}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
