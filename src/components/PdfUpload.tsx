import { useRef, useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import type { Transaction } from '../types';
import { parsePDF } from '../utils/pdfParser';

interface Props {
  onTransactions: (txs: Transaction[]) => void;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

export function PdfUpload({ onTransactions }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [dragging, setDragging] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setStatus('loading');
    setMessage('');
    let total = 0;

    try {
      for (const file of Array.from(files)) {
        if (file.type !== 'application/pdf') continue;
        const txs = await parsePDF(file);
        onTransactions(txs);
        total += txs.length;
      }
      if (total === 0) {
        setStatus('error');
        setMessage('Keine Transaktionen gefunden. Prüfe ob es ein Sparkassen-Kontoauszug ist.');
      } else {
        setStatus('success');
        setMessage(`${total} Transaktion${total !== 1 ? 'en' : ''} importiert.`);
      }
    } catch (err) {
      setStatus('error');
      setMessage('Fehler beim Lesen der PDF. Bitte versuche es erneut.');
      console.error(err);
    }
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`
          relative flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed
          cursor-pointer transition-all duration-200
          ${dragging
            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
            : 'border-slate-200 dark:border-slate-700 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {status === 'loading' ? (
          <Loader2 size={36} className="animate-spin text-brand-500" />
        ) : (
          <Upload size={36} className="text-slate-300 dark:text-slate-600" />
        )}
        <div className="text-center">
          <p className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
            {status === 'loading' ? 'PDF wird verarbeitet…' : 'Kontoauszug hochladen'}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Sparkassen-PDF hierher ziehen oder klicken · Mehrere Dateien möglich
          </p>
        </div>
      </div>

      {status === 'success' && (
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm bg-emerald-50 dark:bg-emerald-900/20 rounded-xl px-4 py-3">
          <CheckCircle2 size={16} />
          <span>{message}</span>
        </div>
      )}
      {status === 'error' && (
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/20 rounded-xl px-4 py-3">
          <AlertCircle size={16} />
          <span>{message}</span>
        </div>
      )}

      <div className="flex items-start gap-2 text-xs text-slate-400 dark:text-slate-500 px-1">
        <FileText size={13} className="mt-0.5 shrink-0" />
        <span>Die PDF wird lokal in deinem Browser verarbeitet — keine Daten werden hochgeladen.</span>
      </div>
    </div>
  );
}
