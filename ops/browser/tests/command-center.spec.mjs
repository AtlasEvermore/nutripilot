import { test, expect } from '@playwright/test';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { decodeTotpSecret, provisionOperator, totpAt } from '../../../nutripilot-france-hotmart-final-v4/ops/command-center.mjs';

for (const method of ['MFA', 'owner email']) test(`Admin dashboard signs in with ${method}, searches accounts, exports Excel, switches appearance and signs out`, async ({page})=>{
  const dir = await mkdtemp(path.join(os.tmpdir(),'np-command-browser-'));
  const password='synthetic-browser-command-password';
  const ownerEmail=method==='owner email' ? 'dashboard-owner@example.test' : '';
  const operator=await provisionOperator(ownerEmail ? 'owner' : 'browser-owner','super_admin',password);
  const socket=net.createServer();
  socket.listen(0,'127.0.0.1');
  await once(socket,'listening');
  const port=socket.address().port, origin='http://127.0.0.1:'+port;
  await new Promise(resolve=>socket.close(resolve));
  const when=new Date();
  await writeFile(path.join(dir,'entitlements.json'),JSON.stringify({
    'camille@example.test':{status:'active',source:'store',plan:'complete_annual',firstVerifiedAt:when.toISOString(),verifiedName:'Camille'},
  }));
  const appRoot=path.resolve(import.meta.dirname,'../../../nutripilot-france-hotmart-final-v4');
  const child=spawn(process.execPath,['server.mjs'],{cwd:appRoot,stdio:'ignore',env:{...process.env,
    NODE_ENV:'test',STORAGE_BACKEND:'files',PORT:String(port),DATA_DIR:dir,APP_URL:origin,
    ACCESS_TOKEN_SECRET:'isolated-browser-admin-secret-never-production',NP_COMMAND_ORIGIN:origin,
    NP_COMMAND_OPERATORS:JSON.stringify([operator]),NP_COMMAND_OWNER_EMAIL:ownerEmail,AI_ENABLED:'false',FX_URL:'http://127.0.0.1:1',
    BACKUP_ENCRYPTION_KEY:'',RESEND_API_KEY:'',RESEND_FROM:'',
  }});
  test.setTimeout(60000);
  try {
    await expect.poll(async()=>fetch(origin+'/api/health').then(r=>r.ok).catch(()=>false)).toBe(true);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(origin+'/command-center');
    await expect(page.getByRole('heading',{name:'Acesso administrativo'})).toBeVisible();
    await page.getByLabel(ownerEmail ? 'E-mail' : 'Identificador',{exact:true}).fill(ownerEmail || operator.id);
    await page.getByLabel('Senha').fill(password);
    const authenticator=page.getByLabel('Código do autenticador');
    if (ownerEmail) await expect(authenticator).toHaveCount(0);
    else await authenticator.fill(totpAt(decodeTotpSecret(operator.totp),Math.floor(Date.now()/30000)));
    await page.getByRole('button',{name:'Entrar',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Visão executiva'})).toBeVisible();
    await expect(page.getByRole('heading',{name:'Cadastros verificados'})).toBeVisible();
    await page.getByRole('button',{name:'Usuários cadastrados',exact:true}).click();
    await page.getByRole('searchbox').fill('camille');
    await expect(page.getByRole('button',{name:'Camille',exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Camille',exact:true}).click();
    await expect(page.getByRole('dialog')).toContainText('camille@example.test');
    await page.getByRole('button',{name:'Fechar',exact:true}).click();
    const downloading=page.waitForEvent('download');
    await page.getByRole('button',{name:'Exportar Excel',exact:true}).click();
    expect((await downloading).suggestedFilename()).toBe('nutripilot-users.xlsx');
    await page.getByLabel('Aparência').selectOption('light');
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
    await page.getByRole('combobox',{name:'Idioma',exact:true}).selectOption('en');
    await expect(page.getByRole('heading',{name:'Users Management',exact:true}).first()).toBeVisible();
    expect(await page.locator('body').evaluate(el=>el.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
    await page.getByRole('button',{name:'Sign out',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Administrator sign-in'})).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    if(child.exitCode===null){const done=once(child,'exit');child.kill();await done;}
    await rm(dir,{recursive:true,force:true});
  }
});

test('Owner can open the e-mail password setup from the sign-in screen', async ({ page }) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'np-command-setup-'));
  const socket = net.createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = socket.address().port, origin = 'http://127.0.0.1:' + port;
  await new Promise(resolve => socket.close(resolve));
  const appRoot = path.resolve(import.meta.dirname, '../../../nutripilot-france-hotmart-final-v4');
  const child = spawn(process.execPath, ['server.mjs'], { cwd: appRoot, stdio: 'ignore', env: { ...process.env,
    NODE_ENV: 'test', STORAGE_BACKEND: 'files', PORT: String(port), DATA_DIR: dir, APP_URL: origin,
    ACCESS_TOKEN_SECRET: 'isolated-browser-setup-secret-never-production', NP_COMMAND_ORIGIN: origin,
    NP_COMMAND_OPERATORS: '', NP_COMMAND_OWNER_EMAIL: 'setup-owner@example.test', AI_ENABLED: 'false', FX_URL: 'http://127.0.0.1:1',
    BACKUP_ENCRYPTION_KEY: '', RESEND_API_KEY: '', RESEND_FROM: '',
  } });
  test.setTimeout(60000);
  try {
    await expect.poll(async () => fetch(origin + '/api/health').then(r => r.ok).catch(() => false)).toBe(true);
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(origin + '/command-center');
    await page.getByRole('button', { name: 'Criar ou redefinir senha' }).click();
    await expect(page.getByRole('heading', { name: 'Criar ou redefinir senha' })).toBeVisible();
    await page.getByLabel('E-mail').fill('setup-owner@example.test');
    // Without an e-mail provider the server reports that the code could not be sent.
    await page.getByRole('button', { name: 'Enviar código' }).click();
    await expect(page.getByRole('alert')).toContainText('indisponível');
    await page.route('**/api/command-center/owner/code', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
    await page.getByRole('button', { name: 'Enviar código' }).click();
    await expect(page.getByLabel('Código recebido por e-mail')).toBeVisible();
    await page.getByLabel('Código recebido por e-mail').fill('123456');
    await page.getByLabel('Nova senha (mínimo 12 caracteres)').fill('first-owner-password');
    await page.getByLabel('Repita a nova senha').fill('different-password');
    await page.getByRole('button', { name: 'Salvar senha e entrar' }).click();
    await expect(page.getByRole('alert')).toContainText('não são iguais');
    await page.getByLabel('Repita a nova senha').fill('first-owner-password');
    await page.getByRole('button', { name: 'Salvar senha e entrar' }).click();
    await expect(page.getByRole('alert')).toContainText('Código inválido ou expirado');
    await page.getByRole('button', { name: 'Voltar para o login' }).click();
    await expect(page.getByRole('heading', { name: 'Acesso administrativo' })).toBeVisible();
    const width = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(width).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  } finally {
    if (child.exitCode === null) { const done = once(child, 'exit'); child.kill(); await done; }
    await rm(dir, { recursive: true, force: true });
  }
});
