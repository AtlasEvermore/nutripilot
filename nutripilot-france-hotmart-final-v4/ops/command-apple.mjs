import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

const dayMs = 86400000;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TYPES = new Map([['first-time download','first'],['redownload','repeat']]);
const IGNORE = new Set(['auto-update','manual update','restore']);
export function reportDay(value) {
  if (!DAY.test(value)) throw new Error('Invalid Apple report day');
  const date = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== value) throw new Error('Invalid Apple report day');
  return +date;
}
export function importDownloads(buffers, { appId, processingDate, now = Date.now() }) {
  if (!/^\d{6,18}$/.test(appId) || !buffers.length || buffers.length > 50) throw new Error('Invalid app ID or segment count');
  const processed = reportDay(processingDate);
  if (processed > Date.parse(new Date(now).toISOString().slice(0, 10))) throw new Error('Future processing date');
  const days = {};
  const hashes = new Set();
  for (const buffer of buffers) {
    if (buffer.length > 20 * 1024 * 1024) throw new Error('Segment exceeds 20 MiB');
    const raw = buffer[0] === 31 && buffer[1] === 139 ? gunzipSync(buffer,{maxOutputLength:20*1024*1024}) : buffer;
    const checksum = createHash('sha256').update(raw).digest('hex');
    if (hashes.has(checksum)) continue;
    hashes.add(checksum);
    const [heading,...lines] = raw.toString('utf8').replace(/^\ufeff/,'').trimEnd().split(/\r?\n/);
    const columns=heading.split('\t');
    const index = Object.fromEntries(['Date','App Apple Identifier','Download Type','Counts','Territory'].map(key=>[key,columns.indexOf(key)]));
    if (Object.values(index).some(i=>i<0) || columns.includes('Source Info') || columns.includes('Unique Devices')) throw new Error('Expected the App Store Downloads Standard TSV');
    for (const line of lines) {
      const fields=line.split('\t');
      if (fields.length!==columns.length) throw new Error('Invalid Apple TSV row');
      if (fields[index['App Apple Identifier']]!==appId) continue;
      const day=fields[index.Date];
      if (reportDay(day) + 2*dayMs > processed) continue;
      const type=fields[index['Download Type']].trim().toLowerCase();
      if (!TYPES.has(type) && !IGNORE.has(type)) throw new Error('Unexpected Apple download type');
      const amount=Number(fields[index.Counts]);
      if (!/^\d+$/.test(fields[index.Counts]) || !Number.isSafeInteger(amount)) throw new Error('Invalid Apple count');
      const row=days[day] ||= { processingDate, first:0, repeat:0, territories:{} };
      if (IGNORE.has(type)) continue;
      const key=TYPES.get(type);
      row[key]+=amount;
      const territory=fields[index.Territory];
      if (/^[A-Z]{2,3}$/.test(territory)) row.territories[territory]=(row.territories[territory] || 0)+amount;
      if (!Number.isSafeInteger(row.first+row.repeat)) throw new Error('Apple count exceeds supported range');
    }
  }
  if (!Object.keys(days).length) throw new Error('No finalized rows for the requested app');
  return { appId, processingDate, days, segmentHashes:[...hashes].sort(), importedAt:new Date(now).toISOString() };
}
export function mergeDownloadReport(previous, incoming) {
  if (previous?.appId && previous.appId!==incoming.appId) throw new Error('Apple application ID changed');
  const days={ ...(previous?.days || {}) };
  for (const [day, report] of Object.entries(incoming.days)) if (!days[day] || days[day].processingDate<=incoming.processingDate) days[day]=report;
  if (Object.keys(days).length > 3700) throw new Error('Apple reports exceed support window');
  return { source:'App Store Downloads Standard', appId:incoming.appId, importedAt:incoming.importedAt, days };
}
export function downloadSummary(report, {from,to}) {
  if (!report?.days) return { value:null, reason:'apple_reports' };
  const days=Object.entries(report.days).filter(([day])=>(!from||day>=from)&&(!to||day<=to)).sort(([a],[b])=>a.localeCompare(b));
  if (!days.length) return { value:null, reason:'apple_reports', importedAt:report.importedAt };
  let first=0, repeat=0;
  const byTerritory={};
  for (const [,row] of days) {
    first+=row.first; repeat+=row.repeat;
    for (const [country,count] of Object.entries(row.territories)) byTerritory[country]=(byTerritory[country] || 0)+count;
  }
  return { value:first+repeat, first, repeat, reason:'apple_source', source:report.source, importedAt:report.importedAt,
    coverage:[days[0][0],days.at(-1)[0]], daysWithReports:days.length, daily:days.map(([day,row])=>[day,row.first+row.repeat]),
    territories:Object.entries(byTerritory).sort((a,b)=>b[1]-a[1]) };
}
