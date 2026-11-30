import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createPostgresStore } from './postgres-store.mjs';
import { provisionOperator } from './command-center.mjs';
import { createAppleToken, fetchAppleDownloads } from './command-apple-api.mjs';
import { importDownloads, mergeDownloadReport } from './command-apple.mjs';

const [command,...args]=process.argv.slice(2);
async function main() {
  if (command==='provision') {
    const [id,role,file]=args;
    if (!id || !role || !file || args.length!==3 || !process.stdin.isTTY) throw new Error('Usage: command-center-cli.mjs provision ID ROLE PRIVATE_FILE (interactive TTY required)');
    const readline=await import('node:readline');
    const out=new (await import('node:stream')).Writable({write(_chunk,_encoding,done){done();}});
    process.stderr.write('Create a password (16–256 characters): ');
    const rl=readline.createInterface({input:process.stdin,output:out,terminal:true});
    let password;
    try { password=await new Promise((resolve,reject)=>{rl.once('SIGINT',()=>reject(new Error('Cancelled')));rl.question('',resolve);}); }
    finally {rl.close();process.stderr.write('\n');}
    const operator=await provisionOperator(id,role,password);
    await fs.writeFile(file, JSON.stringify([operator],null,2)+'\n',{flag:'wx',mode:0o600});
    process.stdout.write('Private provisioning file created. Enter its TOTP secret in the authenticator, then set NP_COMMAND_OPERATORS via the secret settings.\n');
    return;
  }
  if (command==='apple-downloads' || command==='apple-sync') {
    const [appId,processingDate,...files]=args;
    if (!['files','postgres'].includes(process.env.STORAGE_BACKEND) || (command==='apple-downloads' && (!files.length || files.length>50)) || (command==='apple-sync' && files.length)) {
      throw new Error('Set STORAGE_BACKEND; use apple-downloads APP_ID PROCESSING_DATE SEGMENT... or apple-sync APP_ID PROCESSING_DATE');
    }
    let buffers=[];
    if (command==='apple-sync') {
      if (!process.env.NP_ASC_PRIVATE_KEY_FILE) throw new Error('NP_ASC_PRIVATE_KEY_FILE is required');
      const token=createAppleToken({keyId:process.env.NP_ASC_KEY_ID,issuer:process.env.NP_ASC_ISSUER,
        privateKey:await fs.readFile(process.env.NP_ASC_PRIVATE_KEY_FILE)});
      buffers=await fetchAppleDownloads({appId,processingDate,token});
    } else {
      let size=0;
      for (const file of files) {
        const bytes=(await fs.stat(file)).size;
        if (bytes > 20*1024*1024 || (size+=bytes)>64*1024*1024) throw new Error('Apple segments exceed import limits');
        buffers.push(await fs.readFile(file));
      }
    }
    const incoming=importDownloads(buffers,{appId,processingDate});
    if (process.env.STORAGE_BACKEND==='postgres') {
      const store=await createPostgresStore();
      try {await store.mutate('command','apple-downloads',{},previous=>({value:mergeDownloadReport(previous,incoming)}));}
      finally {await store.close();}
    } else {
      if (!process.env.DATA_DIR || !path.isAbsolute(process.env.DATA_DIR)) throw new Error('Absolute DATA_DIR required');
      const output=path.join(process.env.DATA_DIR,'command-apple-downloads.json');
      const lock=await fs.open(output+'.lock','wx',0o600);
      const temp=output+'.'+crypto.randomUUID()+'.tmp';
      try {
        const previous=await fs.readFile(output,'utf8').then(JSON.parse).catch(error=>{if(error.code==='ENOENT')return {};throw error;});
        await fs.writeFile(temp,JSON.stringify(mergeDownloadReport(previous,incoming)),{flag:'wx',mode:0o600});
        await fs.rename(temp,output);
      } finally {await lock.close();await fs.rm(output+'.lock');await fs.rm(temp,{force:true});}
    }
    process.stdout.write(`Imported ${Object.keys(incoming.days).length} finalized day(s).\n`);
    return;
  }
  throw new Error('Commands: provision | apple-downloads | apple-sync');
}
main().catch(error=>{process.stderr.write((error.code ? 'Operation failed ('+error.code+')' : error.message)+'\n');process.exitCode=1;});
