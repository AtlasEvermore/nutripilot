import { createHash, createPrivateKey, sign } from 'node:crypto';
import { reportDay } from './command-apple.mjs';

const origin = 'https://api.appstoreconnect.apple.com';
const MAX_SEGMENT = 20 * 1024 * 1024;
const MAX_TOTAL = 64 * 1024 * 1024;
const encode = object => Buffer.from(JSON.stringify(object)).toString('base64url');
const supportedReport = /^(app store downloads|app store downloads standard)$/i;
const opaqueId = value => /^[A-Za-z0-9._-]{1,100}$/.test(value) && value !== '.' && value !== '..';

export function createAppleToken({ keyId, issuer, privateKey, now = Date.now() }) {
  if (!/^[A-Z0-9]{10}$/.test(keyId) || !/^[a-f0-9-]{36}$/i.test(issuer)) throw new Error('Invalid App Store Connect key configuration');
  const key = createPrivateKey(privateKey);
  if (key.asymmetricKeyType !== 'ec' || key.asymmetricKeyDetails?.namedCurve !== 'prime256v1') throw new Error('Expected an App Store Connect P-256 key');
  const iat = Math.floor(now / 1000);
  const payload = encode({ alg:'ES256',kid:keyId,typ:'JWT' })+'.'+encode({ iss:issuer,iat,exp:iat+600,aud:'appstoreconnect-v1' });
  return payload+'.'+sign('sha256',Buffer.from(payload),{key,dsaEncoding:'ieee-p1363'}).toString('base64url');
}
function segmentUrl(value) {
  const url = new URL(value);
  if (url.protocol!=='https:' || url.port || url.username || url.password ||
    !/^[a-z0-9][a-z0-9-]*\.s3(?:[.-][a-z0-9-]+)?\.amazonaws\.com$/.test(url.hostname)) throw new Error('Unexpected report segment host');
  return url;
}
async function limitedBytes(res, cap) {
  const read = res.body.getReader();
  const chunks=[];
  let size=0;
  try {
    for (;;) {
      const { done,value }=await read.read();
      if (done) return Buffer.concat(chunks,size);
      size+=value.length;
      if (size>cap) throw new Error('Apple response exceeds the size limit');
      chunks.push(Buffer.from(value));
    }
  } finally { await read.cancel().catch(()=>{}); }
}
export async function fetchAppleDownloads({ appId, processingDate, token, fetcher = fetch }) {
  if (!/^\d{6,18}$/.test(appId)) throw new Error('Invalid Apple app ID');
  reportDay(processingDate);
  async function retrieve(url, authenticated, cap) {
    for (let attempt=0;attempt<3;attempt++) {
      const res=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(15000),
        headers:authenticated ? { Authorization:'Bearer '+token,Accept:'application/json' } : {}});
      if (res.ok) return limitedBytes(res,cap);
      await res.body?.cancel().catch(()=>{});
      if ((res.status!==429 && res.status<500) || attempt===2) throw new Error('Apple report request failed ('+res.status+')');
      const delay=Number(res.headers.get('Retry-After'));
      await new Promise(resolve=>setTimeout(resolve,Math.min(3000,delay>0?delay*1000:500*2**attempt)));
    }
  }
  async function list(path, params = {}) {
    const query=new URLSearchParams({limit:'50',...params});
    let next=new URL('/v1/'+path+'?'+query,origin);
    const rows=[];
    for(let page=0;next&&page<5;page++){
      if(next.origin!==origin || next.pathname!=='/v1/'+path) throw new Error('Unexpected Apple pagination link');
      const data=JSON.parse((await retrieve(next,true,1024*1024)).toString('utf8'));
      if (!Array.isArray(data.data)) throw new Error('Unexpected Apple report response');
      rows.push(...data.data);
      next=data.links?.next?new URL(data.links.next):null;
    }
    if(next) throw new Error('Apple pagination limit exceeded');
    return rows;
  }
  const requests=await list('apps/'+appId+'/analyticsReportRequests',{'filter[accessType]':'ONGOING'});
  const active=requests.find(row=>row.attributes?.accessType==='ONGOING' && !row.attributes?.stoppedDueToInactivity && opaqueId(row.id));
  if (!active) throw new Error('No authorized ongoing Analytics Reports request for this app');
  const reports=await list('analyticsReportRequests/'+active.id+'/reports');
  const report=reports.find(row=>supportedReport.test(row.attributes?.name) && opaqueId(row.id));
  if (!report) throw new Error('The App Store Downloads standard report is unavailable');
  const instances=await list('analyticsReports/'+report.id+'/instances',{'filter[granularity]':'DAILY','filter[processingDate]':processingDate});
  const instance=instances.find(row=>row.attributes?.processingDate===processingDate && row.attributes?.granularity==='DAILY' && opaqueId(row.id));
  if (!instance) throw new Error('The daily report is not available for this processing date');
  const segments=await list('analyticsReportInstances/'+instance.id+'/segments');
  if(!segments.length || segments.length>50) throw new Error('Unsupported Apple segment count');
  const unique=new Set(), buffers=[];
  let size=0;
  for (const row of segments) {
    if (unique.has(row.id)) continue;
    unique.add(row.id);
    const {url,checksum,sizeInBytes}=row.attributes || {};
    if (!opaqueId(row.id) || !/^[a-f0-9]{32}$/i.test(checksum) || !Number.isSafeInteger(sizeInBytes) || sizeInBytes<1 || sizeInBytes>MAX_SEGMENT || (size+=sizeInBytes)>MAX_TOTAL) throw new Error('Invalid Apple segment metadata');
    const data=await retrieve(segmentUrl(url),false,sizeInBytes);
    if (data.length!==sizeInBytes || createHash('md5').update(data).digest('hex')!==checksum.toLowerCase()) throw new Error('Apple segment integrity check failed');
    buffers.push(data);
  }
  return buffers;
}
