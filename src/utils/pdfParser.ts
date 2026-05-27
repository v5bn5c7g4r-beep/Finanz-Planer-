// ?url import: Vite resolves this to the served asset URL at build time.
// This avoids the broken `new URL('pdfjs-dist/...', import.meta.url)` pattern
// which resolves relative to src/utils/ instead of node_modules.
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.js?url';

import type { Transaction } from '../types';
import { detectCategory } from './categoryDetector';

let _pdfjs: typeof import('pdfjs-dist') | null = null;

async function lib() {
  if (!_pdfjs) {
    _pdfjs = await import('pdfjs-dist');
    _pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  }
  return _pdfjs;
}

// ─── Amount helpers ───────────────────────────────────────────────────────────

function parseDE(raw: string): number | null {
  // Normalize en-dash / em-dash → minus, strip spaces, convert DE format to float
  const s = raw
    .replace(/[–—]/g, '-')
    .trim()
    .replace(/\./g, '')   // remove thousands dots
    .replace(',', '.');   // decimal comma → dot
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

function isoDate(ddmmyyyy: string): string | null {
  const m = ddmmyyyy.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

// ─── Buchungstyp → income/expense intent ────────────────────────────────────

const INCOME_TYPES = new Set([
  'zahlungseingänge', 'zahlungseingang', 'gutschriften', 'gutschrift',
  'einzahlungen', 'einzahlung', 'zinsen', 'zinsgutschrift',
]);

const EXPENSE_TYPES = new Set([
  'lastschriften', 'lastschrift', 'auszahlungen', 'auszahlung',
  'überweisungen', 'überweisung', 'entgelte', 'entgelt',
  'kartenzahlung', 'kontoführungsgebühren', 'gebühren', 'dauerauftrag',
]);

// ─── Text extraction from PDF ────────────────────────────────────────────────

async function extractLines(file: File): Promise<string[]> {
  const pdfjs = await lib();
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;
  const result: string[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    // Group text items by rounded Y position, then sort items left→right
    const rows = new Map<number, Array<{ x: number; str: string }>>();
    for (const item of content.items as Array<{ str: string; transform: number[] }>) {
      const str = item.str.trim();
      if (!str) continue;
      const y = Math.round(item.transform[5]);
      const x = item.transform[4];
      if (!rows.has(y)) rows.set(y, []);
      rows.get(y)!.push({ x, str });
    }

    // Sort rows top→bottom (higher Y = higher on PDF page)
    const sorted = [...rows.entries()]
      .sort(([ya], [yb]) => yb - ya)
      .map(([, items]) =>
        items
          .sort((a, b) => a.x - b.x)
          .map((i) => i.str)
          .join(' ')
          .trim(),
      )
      .filter(Boolean);

    result.push(...sorted);
  }

  return result;
}

// ─── Sparkasse line parser ───────────────────────────────────────────────────
//
// Expected formats:
//   "06.11.2025 Lastschriften TENNISCLUB -10,00"
//   "18.11.2025 Zahlungseingänge Sabine Friebe +232,00"
//   "Kontostand am 01.11.2025 1.234,56"   ← skip
//
// Pattern: DATE  BUCHUNGSTYP  MERCHANT_NAME(s)  AMOUNT
// Amount always ends the line and has a German decimal comma.
// We match lazily on the merchant so multiple words are captured.

const TX_RE =
  /^(\d{2}\.\d{2}\.\d{4})\s+(\S+)\s+(.+?)\s+([+\-–]\d{1,3}(?:\.\d{3})*,\d{2})\s*$/;

const KONTOSTAND_RE = /^Kontostand\s+am\s+\d{2}\.\d{2}\.\d{4}/i;

function parseLine(line: string): Transaction | null {
  // Normalize dashes to ASCII minus so the regex stays simple
  const norm = line.replace(/[–—]/g, '-');

  if (KONTOSTAND_RE.test(norm)) return null;

  const m = norm.match(TX_RE);
  if (!m) return null;

  const [, dateStr, buchungstyp, merchantRaw, amountStr] = m;

  const date = isoDate(dateStr);
  if (!date) return null;

  let amount = parseDE(amountStr);
  if (amount === null) return null;

  // Enforce sign based on Buchungstyp when the sign is ambiguous
  const type = buchungstyp.toLowerCase();
  if (amount > 0 && EXPENSE_TYPES.has(type)) amount = -amount;
  if (amount < 0 && INCOME_TYPES.has(type))  amount = Math.abs(amount);

  const merchant = merchantRaw.trim().substring(0, 60);
  const description = `${buchungstyp} ${merchant}`.substring(0, 120);
  const category = detectCategory(description, merchant);

  return {
    id: crypto.randomUUID(),
    date,
    description,
    amount,
    category,
    merchant,
  };
}

// ─── Public API ──────────────────────────────────────────────────────────────

export async function parsePDF(file: File): Promise<Transaction[]> {
  const lines = await extractLines(file);
  const transactions: Transaction[] = [];

  for (const line of lines) {
    const tx = parseLine(line);
    if (tx) transactions.push(tx);
  }

  return transactions;
}
