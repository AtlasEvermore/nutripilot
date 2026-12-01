import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import net from 'node:net';
import { gzipSync } from 'node:zlib';
import { accountRecord, decodeTotpSecret, provisionOperator, totpAt } from '../ops/command-center.mjs';
import { downloadSummary, importDownloads, mergeDownloadReport } from '../ops/command-apple.mjs';

const APP = '6826838334';
const header = 'Date\tApp Apple Identifier\tDownload Type\tCounts\tTerritory\n';
const dayRow = (day,type,count,country='FRA',id=APP) => [day,id,type,count,country].join('\t')+'\n';
test('Apple downloads preserve closed daily batches, ignore updates, and replace earlier batches with corrections', () => {
  const now=Date.parse('2026-11-30T13:00:00Z');
  const older=Buffer.from(header+dayRow('2026-11-26','First-time Download',2)+dayRow('2026-11-26','Redownload',1)+dayRow('2026-11-26','Manual update',50)+dayRow('2026-11-27','Redownload',12));
  const newer=Buffer.from(header+dayRow('2026-11-26','First-time Download',3)+dayRow('2026-11-26','Redownload',4,'BRA')+dayRow('2026-11-27','Redownload',6)+dayRow('2026-11-26','Redownload',40,'FRA','1234567'));
  const first=importDownloads([older],{appId:APP,processingDate:'2026-11-28',now});
  assert.equal(first.days['2026-11-27'],undefined);
  const corrected=importDownloads([gzipSync(newer),newer],{appId:APP,processingDate:'2026-11-29',now});
  const merged=mergeDownloadReport(mergeDownloadReport(null,first),corrected);
  const summary=downloadSummary(mergeDownloadReport(merged,first),{from:'2026-11-26',to:'2026-11-27'});
  assert.equal(summary.value,13);
  assert.deepEqual(summary.daily,[['2026-11-26',7],['2026-11-27',6]]);
  assert.deepEqual(summary.territories,[['FRA',9],['BRA',4]]);
  assert.equal(downloadSummary(merged,{from:'2026-11-29'}).value,null);
  assert.throws(()=>importDownloads([newer],{appId:APP,processingDate:'2026-02-31',now}),/Invalid Apple report day/);
});

test('Command directory includes verified accounts only, keeps dates unknown for legacy and excludes synthetic identities', () => {
  const valid={ status:'active', plan:'complete_annual', source:'store', lastActivatedAt:'2026-11-30T01:00:00Z', accessUntil:Date.parse('2026-12-05T00:00:00Z') };
  const row=accountRecord('person@example.test',valid,{profile:{name:'Camille',weight:70},meals:[{}]},Date.parse('2026-11-30'));
  assert.equal(row.name,'Camille');
  assert.equal(row.registeredAt,null);
  assert.equal(row.firstKnownAt,'2026-11-30T01:00:00.000Z');
  assert.equal(row.subscription,'active');
  assert.equal(JSON.stringify(row).includes('weight'),false);
  assert.equal(accountRecord('pending@example.test',{status:'none'}),null);
  assert.equal(accountRecord('fake@users.nutripilot.app',valid),null);
  assert.equal(accountRecord('fake@device.nutripilot.invalid',valid),null);
  assert.equal(accountRecord('review@example.test',{...valid,source:'review'}),null);
});

async function boot(t, operators, ledger, ownerEmail = '') {
  const root = path.resolve(import.meta.dirname,'..');
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),'nutripilot-command-test-'));
  await fs.mkdir(path.join(dir,'users'));
  await fs.writeFile(path.join(dir,'entitlements.json'), JSON.stringify(ledger));
  const id=crypto.createHash('sha256').update('legacy@example.test').digest('hex');
  await fs.writeFile(path.join(dir,'users',id+'.json'),JSON.stringify({profile:{name:'=HYPERLINK("unsafe")',weight:70},lang:'pt',onboarding:true,meals:['never-exposed']}));
  const service=net.createServer();
  service.listen(0,'127.0.0.1');
  await once(service,'listening');
  const port=service.address().port;
  await new Promise(resolve=>service.close(resolve));
  const origin='http://127.0.0.1:'+port;
  const child=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env, NODE_ENV:'test',STORAGE_BACKEND:'files',APP_URL:origin,NP_COMMAND_ORIGIN:origin,
    NP_COMMAND_OPERATORS:JSON.stringify(operators),NP_COMMAND_OWNER_EMAIL:ownerEmail,AI_ENABLED:'false',FX_URL:'http://127.0.0.1:1',PORT:String(port),DATA_DIR:dir,ACCESS_TOKEN_SECRET:'synthetic-command-test-access-secret',
    BACKUP_ENCRYPTION_KEY:'',RESEND_API_KEY:'',RESEND_FROM:''},stdio:['ignore','ignore','ignore']});
  t.after(async()=>{if(child.exitCode===null){const done=once(child,'exit');child.kill();await done;} await fs.rm(dir,{recursive:true,force:true});});
  for(let i=0;i<120;i++){
    try{if((await fetch(origin+'/api/health')).ok) return {origin,dir};}catch{}
    if(child.exitCode!==null) break;
    await new Promise(resolve=>setTimeout(resolve,25));
  }
  throw new Error('Isolated app failed to start');
}

test('HTTP command center enforces MFA, origin, role permissions, pagination, export safety and revocation',async t=>{
  const password='synthetic-admin-test-password';
  const owner=await provisionOperator('owner','super_admin',password);
  const analytics=await provisionOperator('analyst','analytics',password);
  const ledger={
    'legacy@example.test':{status:'none',lastActivatedAt:'2026-11-22T12:00:00Z'},
    'camille@example.test':{status:'active',source:'store',plan:'complete_annual',firstVerifiedAt:'2026-11-30T01:30:00Z',lastActivatedAt:'2026-11-30T02:00:00Z',verifiedName:'Camílle'},
    'unverified@example.test':{status:'none',createdAt:'2026-11-28T01:00:00Z'},
  };
  for(let i=0;i<26;i++) ledger[`verified-${String(i).padStart(2,'0')}@example.test`]={status:'none',firstVerifiedAt:'2026-11-20T12:00:00Z'};
  const {origin,dir}=await boot(t,[owner,analytics],ledger);
  const api=(action,{body,cookie,otherOrigin,token}={})=>fetch(origin+'/api/command-center/'+action,{method:body===undefined?'GET':'POST',headers:{...(cookie?{Cookie:cookie}:{}),...(token?{Authorization:'Bearer '+token}:{}),...(body===undefined?{}:{Origin:otherOrigin||origin,'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});
  const code = operator => totpAt(decodeTotpSecret(operator.totp),Math.floor(Date.now()/30000));
  const login = operator => api('session',{body:{id:operator.id,password,code:code(operator)}});
  assert.equal((await api('overview')).status,401);
  assert.equal((await api('users',{token:'customer-token',body:{}})).status,401);
  assert.equal((await api('session',{body:{id:owner.id,password,code:code(owner)},otherOrigin:'https://example.test'})).status,403);
  assert.equal((await api('session',{body:{id:owner.id,password,code:'wrong'}})).status,401);
  const valid = await login(owner);
  assert.equal(valid.status,200);
  assert.match(valid.headers.get('set-cookie'),/HttpOnly; SameSite=Strict/);
  assert.equal((await valid.json()).role,'super_admin');
  const cookie=valid.headers.get('set-cookie').split(';')[0];
  const replay=await api('session',{body:{id:owner.id,password,code:code(owner)}});
  assert.equal(replay.status,401);
  const analyst=await login(analytics);
  assert.equal(analyst.status,200);
  const other=analyst.headers.get('set-cookie').split(';')[0];
  assert.equal((await api('users',{cookie:other,body:{}})).status,403);
  assert.equal((await api('users/export',{cookie:other,body:{}})).status,403);
  const dash=await (await api('overview?from=2026-11-29&to=2026-11-29&zone=America%2FSao_Paulo',{cookie})).json();
  assert.equal(dash.accounts.total,28);
  assert.equal(dash.accounts.new,1);
  assert.equal(dash.accounts.unknownRegistrationDate,1);
  assert.equal(dash.downloads.value,null);
  assert.equal((await api('overview?from=2026-02-31',{cookie})).status,400);
  const matches=await (await api('users',{cookie,body:{q:'camille',status:'premium'}})).json();
  assert.equal(matches.users[0].email,'camille@example.test');
  assert.equal(matches.users.length,1);
  const page2=await (await api('users',{cookie,body:{page:'2'}})).json();
  assert.equal(page2.users.length,3);
  const exportResponse=await api('users/export',{cookie,body:{q:'legacy@example.test'}});
  assert.match(exportResponse.headers.get('content-disposition'),/nutripilot-users.csv/);
  const csv=await exportResponse.text();
  assert.match(csv,/"'=HYPERLINK/);
  assert.doesNotMatch(csv,/70|never-exposed|unverified@example/);
  const logText=JSON.stringify(await (await api('audit',{cookie})).json());
  assert.match(logText,/users_export/);
  assert.doesNotMatch(logText,/legacy@example|camille@example|HYPERLINK/);
  assert.equal((await api('logout',{cookie,body:{}})).status,200);
  assert.equal((await api('overview',{cookie})).status,401);
  const data=JSON.parse(await fs.readFile(path.join(dir,'command-center.json'),'utf8'));
  assert.equal(Object.hasOwn(data.sessions,cookie.split('=')[1]),false);
  const page=await fetch(origin+'/command-center');
  assert.equal(page.status,200);
  assert.equal(page.headers.get('cache-control'),'no-store');
  assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
});

test('Owner email mode accepts only the configured email and password, without a code', async t => {
  const password = 'synthetic-owner-password-tests';
  const email = 'owner@example.test';
  const { totp: _unused, ...owner } = await provisionOperator('owner', 'super_admin', password);
  const other = await provisionOperator('other', 'super_admin', password);
  const { origin } = await boot(t, [owner, other], {}, email);
  const url = origin + '/api/command-center/session';
  const login = (id, inputPassword) => fetch(url, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, password: inputPassword }),
  });
  const anonymous = await fetch(url);
  assert.equal(anonymous.status, 401);
  assert.deepEqual(await anonymous.json(), { error: 'sign_in', loginMode: 'password' });
  for (const id of ['owner', 'other', 'other@example.test']) assert.equal((await login(id, password)).status, 401);
  assert.equal((await login(email, 'incorrect password')).status, 401);
  const valid = await login(email.toUpperCase(), password);
  assert.equal(valid.status, 200);
  assert.match(valid.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
  assert.equal((await valid.json()).role, 'super_admin');
  for (let attempt = 0; attempt < 6; attempt++) assert.equal((await login(email, 'incorrect password')).status, 401);
  assert.equal((await login(email, password)).status, 429);
});

test('App Store Connect sync authenticates only Apple API requests and verifies every report segment', async () => {
  const { createAppleToken, fetchAppleDownloads } = await import('../ops/command-apple-api.mjs');
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve:'prime256v1' });
  const key=privateKey.export({ format:'pem', type:'pkcs8' });
  const token=createAppleToken({keyId:'ABC1234567',issuer:'00000000-0000-0000-0000-000000000000',privateKey:key});
  const [head,claims,signature]=token.split('.');
  assert.equal(JSON.parse(Buffer.from(claims,'base64url')).aud,'appstoreconnect-v1');
  assert.equal(crypto.verify('sha256',Buffer.from(head+'.'+claims),{key:publicKey,dsaEncoding:'ieee-p1363'},Buffer.from(signature,'base64url')),true);
  const payload=gzipSync(Buffer.from(header+dayRow('2026-11-26','First-time Download',2)));
  const processingDate='2026-11-29';
  const meta={id:'segment-01',attributes:{sizeInBytes:payload.length,checksum:crypto.createHash('md5').update(payload).digest('hex'),url:'https://report-bucket.s3.us-west-2.amazonaws.com/segment'}};
  const route={
    ['/v1/apps/'+APP+'/analyticsReportRequests']:[{id:'request',attributes:{accessType:'ONGOING'}}],
    '/v1/analyticsReportRequests/request/reports':[{id:'report-standard',attributes:{name:'App Store Downloads Standard'}}],
    '/v1/analyticsReports/report-standard/instances':[{id:'instance',attributes:{processingDate,granularity:'DAILY'}}],
    '/v1/analyticsReportInstances/instance/segments':[meta],
  };
  const fetcher=async (url,{headers})=>{
    if(url.origin==='https://api.appstoreconnect.apple.com'){
      assert.equal(headers.Authorization,'Bearer '+token);
      assert.ok(route[url.pathname]);
      return Response.json({data:route[url.pathname]});
    }
    assert.equal(headers.Authorization,undefined);
    assert.equal(url.hostname,'report-bucket.s3.us-west-2.amazonaws.com');
    return new Response(payload);
  };
  assert.deepEqual(await fetchAppleDownloads({appId:APP,processingDate,token,fetcher}),[payload]);
  meta.attributes.checksum='0'.repeat(32);
  await assert.rejects(fetchAppleDownloads({appId:APP,processingDate,token,fetcher}),/integrity check/);
  meta.attributes.url='https://127.0.0.1/segment';
  await assert.rejects(fetchAppleDownloads({appId:APP,processingDate,token,fetcher}),/Unexpected report segment host/);
});
