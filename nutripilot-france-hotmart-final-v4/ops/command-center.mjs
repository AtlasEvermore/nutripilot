import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { userWorkbook } from './command-sheet.mjs';
import { downloadSummary } from './command-apple.mjs';

const scrypt = promisify(crypto.scrypt);
const SESSION_MS = 8 * 60 * 60 * 1000;
const LOGIN_WINDOW = 15 * 60 * 1000;
const AUDIT_MS = 90 * 86400000;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const COOKIE = '__Secure-np_command';
const roles = Object.freeze({
  super_admin: ['users', 'identity', 'export', 'finance', 'insights', 'operations', 'audit'],
  admin: ['users', 'identity', 'finance', 'insights', 'operations', 'audit'],
  support: ['users', 'identity'],
  finance: ['finance'],
  analytics: ['insights'],
  read_only: [],
});
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const equal = (a, b) => a.length === b.length && crypto.timingSafeEqual(a, b);
const validInstant = value => {
  if (!value) return null;
  const ms = typeof value === 'number' ? value : Date.parse(value);
  return Number.isFinite(ms) && ms > 0 && ms <= 8.64e15 ? new Date(ms).toISOString() : null;
};
const cleanText = (value, max = 120) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const fold = value => value?.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const base32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function decodeTotpSecret(value) {
  if (typeof value !== 'string' || !/^[A-Z2-7]{32}$/.test(value)) return null;
  let bits = 0, buffer = 0;
  const bytes = [];
  for (const digit of value) {
    buffer = (buffer << 5) | base32.indexOf(digit);
    bits += 5;
    if (bits >= 8) { bits -= 8; bytes.push((buffer >> bits) & 255); }
  }
  return Buffer.from(bytes);
}
export function totpAt(secret, step) {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(step));
  const digest = crypto.createHmac('sha1', secret).update(message).digest();
  const offset = digest.at(-1) & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}
export async function provisionOperator(id, role, password) {
  if (!/^[a-z0-9][a-z0-9_-]{2,47}$/.test(id) || !Object.hasOwn(roles, role) || typeof password !== 'string' || password.length < 16 || password.length > 256) throw new Error('Invalid ID, role or password length');
  const salt = crypto.randomBytes(24);
  const digest = await scrypt(password, salt, 64);
  const random = crypto.randomBytes(20);
  let totp = '';
  let bits = 0, buffer = 0;
  for (const byte of random) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) { bits -= 5; totp += base32[(buffer >> bits) & 31]; }
  }
  return { id, role, passwordHash: `${salt.toString('hex')}:${digest.toString('hex')}`, totp };
}
function configuredOperators(raw, { requireTotp = true } = {}) {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 20) return new Map();
    const operators = new Map();
    for (const entry of parsed) {
      const match = /^([a-f0-9]{48}):([a-f0-9]{128})$/.exec(entry.passwordHash);
      const secret = decodeTotpSecret(entry.totp);
      if (!/^[a-z0-9][a-z0-9_-]{2,47}$/.test(entry.id) || !Object.hasOwn(roles, entry.role) || !match || (requireTotp && !secret) || operators.has(entry.id)) return new Map();
      operators.set(entry.id, { id: entry.id, role: entry.role, secret, salt: Buffer.from(match[1], 'hex'), digest: Buffer.from(match[2], 'hex'), revision: hash(`${entry.role}:${entry.passwordHash}:${entry.totp}`) });
    }
    return operators;
  } catch { return new Map(); }
}
function csvCell(value) {
  let text = String(value ?? '');
  if (/^[\u0000-\u0020]*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
export function accountRecord(email, entry, user = null, now = Date.now()) {
  if (!entry || !emailPattern.test(email) || (email.endsWith('@device.nutripilot.invalid') || email.endsWith('@users.nutripilot.app')) || entry.source === 'review' || !validInstant(entry.firstVerifiedAt || entry.lastActivatedAt)) return null;
  const end = validInstant(entry.accessUntil);
  const premium = entry.status === 'active' && (!end || Date.parse(end) > now);
  const original = validInstant(entry.firstVerifiedAt);
  return {
    id: hash(email), email,
    name: cleanText(entry.verifiedName) || cleanText(user?.profile?.name) || null,
    registeredAt: original,
    firstKnownAt: original || validInstant(entry.firstKnownAt || entry.lastActivatedAt),
    lastSignIn: validInstant(entry.lastActivatedAt),
    language: cleanText(user?.lang || entry.accountLanguage, 8) || null,
    method: ['apple','google','email'].includes(entry.accountMethod) ? entry.accountMethod : null,
    plan: premium ? cleanText(entry.plan) || 'premium' : 'free',
    status: premium ? 'premium' : 'free',
    subscription: entry.source === 'store' ? (premium ? 'active' : 'inactive') : null,
    accessUntil: end,
    onboarding: typeof user?.onboarding === 'boolean' ? user.onboarding : null,
  };
}
function dateBounds(params) {
  const from = params.get('from') || '', to = params.get('to') || '';
  const zone = cleanText(params.get('zone'), 64) || 'America/Sao_Paulo';
  const format = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' });
  const valid = value => !value || (DAY.test(value) && validInstant(value)?.slice(0, 10) === value);
  if (!valid(from) || !valid(to) || (from && to && from > to)) throw new RangeError('Invalid range');
  const day = time => {
    const parts = Object.fromEntries(format.formatToParts(new Date(time)).map(x => [x.type, x.value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  };
  const includes = time => time && (!from || day(time) >= from) && (!to || day(time) <= to);
  return { from, to, zone, day, includes };
}
function compactAccount(row, identity) {
  if (identity) return row;
  const { id, status, plan, registeredAt, subscription } = row;
  return { id, status, plan, registeredAt, subscription };
}
const unavailable = reason => ({ value: null, reason });

export function createCommandCenter({ env = process.env, mutate, readState, listAccounts, loadUser, loadInsights, loadApple, health, rateLimit, readJson, sendOwnerCode, now = Date.now }) {
  const ownerEmail = cleanText(env.NP_COMMAND_OWNER_EMAIL, 255).toLowerCase();
  const passwordOnly = Boolean(ownerEmail);
  const operators = configuredOperators(env.NP_COMMAND_OPERATORS, { requireTotp: !passwordOnly });
  const ownerValid = passwordOnly && emailPattern.test(ownerEmail) && ownerEmail.length <= 254;
  const setupAvailable = ownerValid && typeof sendOwnerCode === 'function';
  if (passwordOnly) {
    const owner = operators.get('owner');
    operators.clear();
    if (ownerValid && owner?.role === 'super_admin') {
      operators.set(owner.id, { ...owner, revision: hash(`password:${ownerEmail}:${owner.revision}`) });
    }
  }
  // Password set by the owner through the e-mail code flow; it takes precedence over the variable.
  const storedOwner = state => {
    const match = /^([a-f0-9]{48}):([a-f0-9]{128})$/.exec(state?.ownerCredential?.passwordHash || '');
    if (!ownerValid || !match) return null;
    return { id: 'owner', role: 'super_admin', salt: Buffer.from(match[1], 'hex'), digest: Buffer.from(match[2], 'hex'), revision: hash(`stored:${ownerEmail}:${state.ownerCredential.passwordHash}`) };
  };
  const actorFor = (id, state) => (passwordOnly && id === 'owner' && storedOwner(state)) || operators.get(id);
  const loginMode = passwordOnly ? 'password' : 'totp';
  const signInError = { error: 'sign_in', loginMode };
  const sessionDetails = actor => ({ role: actor.role, permissions: roles[actor.role], loginMode });
  const production = env.NODE_ENV === 'production';
  const origin = env.NP_COMMAND_ORIGIN;
  let configuredOrigin;
  try {
    const parsed = new URL(origin);
    if (parsed.origin === origin && (parsed.protocol === 'https:' || (!production && parsed.protocol === 'http:' && ['localhost','127.0.0.1'].includes(parsed.hostname)))) configuredOrigin = parsed.origin;
  } catch {}
  const enabled = (operators.size > 0 || setupAvailable) && Boolean(configuredOrigin);
  const cookieName = production || configuredOrigin?.startsWith('https:') ? COOKIE : 'np_command_local';
  const makeCookie = (id, age) => `${cookieName}=${id}; Path=/api/command-center; HttpOnly; SameSite=Strict; Max-Age=${age}${cookieName === COOKIE ? '; Secure' : ''}`;
  const cookie = req => String(req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith(cookieName + '='))?.slice(cookieName.length + 1) || '';
  const dummySalt = crypto.randomBytes(24);
  const dummyDigest = crypto.randomBytes(64);
  const reply = (res, status, body, headers = {}) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      ...headers,
    });
    res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
  };
  const audit = (state, action, operator) => {
    const at = now();
    state.audit = (state.audit || []).filter(row => row.at >= at - AUDIT_MS).slice(-1999);
    state.audit.push({ at, action, operator: operator?.id || null });
  };
  async function getSession(req) {
    const raw = cookie(req);
    if (!/^[A-Za-z0-9_-]{43}$/.test(raw)) return null;
    const key = hash(raw);
    const state = await readState();
    const session = state.sessions?.[key];
    const actor = actorFor(session?.id, state);
    if (!actor || session.exp <= now() || actor.revision !== session.revision) return null;
    return { actor, key };
  }
  async function login(req, res) {
    const address = req.socket?.remoteAddress || 'unknown';
    if (!await rateLimit('command:global', 80, LOGIN_WINDOW) || !await rateLimit('command:network:' + address, 35, LOGIN_WINDOW)) return reply(res, 429, { error: 'rate' });
    const input = await readJson(req, 4096);
    const identity = cleanText(input.id, passwordOnly ? 255 : 48).toLowerCase();
    const id = passwordOnly ? (identity === ownerEmail ? 'owner' : '') : identity;
    const password = typeof input.password === 'string' && input.password.length <= 256 ? input.password : '';
    if (!await rateLimit('command:operator:' + id, 8, LOGIN_WINDOW)) return reply(res, 429, { error: 'rate' });
    const actor = actorFor(id, passwordOnly ? await readState() : null);
    const digest = await scrypt(password, actor?.salt || dummySalt, 64);
    const passwordMatches = equal(digest, actor?.digest || dummyDigest) && Boolean(actor);
    const code = cleanText(input.code, 8);
    const step = Math.floor(now() / 30000);
    const matchedStep = !passwordOnly && actor && /^\d{6}$/.test(code) && [step, step - 1, step + 1].find(candidate => equal(Buffer.from(code), Buffer.from(totpAt(actor.secret, candidate))));
    const raw = crypto.randomBytes(32).toString('base64url');
    const result = await mutate(state => {
      state.used ||= {};
      state.sessions ||= {};
      state.sessions = Object.fromEntries(Object.entries(state.sessions).filter(([, session]) => session.exp > now()));
      const secondFactorMatches = passwordOnly || (matchedStep && (state.used[id] || 0) < matchedStep);
      if (!passwordMatches || !secondFactorMatches || Object.keys(state.sessions).length >= 100) {
        audit(state, 'login_denied');
        return false;
      }
      if (!passwordOnly) state.used[id] = matchedStep;
      if (actorFor(id, state)?.revision !== actor.revision) { audit(state, 'login_denied'); return false; }
      state.sessions[hash(raw)] = { id, revision: actor.revision, exp: now() + SESSION_MS };
      audit(state, 'login', actor);
      return true;
    });
    if (!result) return reply(res, 401, signInError);
    return reply(res, 200, sessionDetails(actor), { 'Set-Cookie': makeCookie(raw, SESSION_MS / 1000) });
  }
  async function setupCode(req, res) {
    const address = req.socket?.remoteAddress || 'unknown';
    if (!await rateLimit('command:setup:global', 20, LOGIN_WINDOW) || !await rateLimit('command:setup:network:' + address, 6, LOGIN_WINDOW)) return reply(res, 429, { error: 'rate' });
    const input = await readJson(req, 2048);
    const email = cleanText(input.email, 255).toLowerCase();
    if (email !== ownerEmail) return reply(res, 200, { ok: true });
    if (!await rateLimit('command:setup:owner', 5, LOGIN_WINDOW)) return reply(res, 429, { error: 'rate' });
    const code = String(crypto.randomInt(100000, 1000000));
    await mutate(state => { state.ownerSetup = { codeHash: hash(`setup:${code}`), exp: now() + 15 * 60000, tries: 0 }; audit(state, 'password_code'); });
    let sent = false;
    try { sent = await sendOwnerCode(ownerEmail, code); } catch {}
    if (!sent) { await mutate(state => { delete state.ownerSetup; }); return reply(res, 503, { error: 'unavailable' }); }
    return reply(res, 200, { ok: true });
  }
  async function setupPassword(req, res) {
    const address = req.socket?.remoteAddress || 'unknown';
    if (!await rateLimit('command:setup:global', 20, LOGIN_WINDOW) || !await rateLimit('command:setup:network:' + address, 12, LOGIN_WINDOW)) return reply(res, 429, { error: 'rate' });
    const input = await readJson(req, 4096);
    const email = cleanText(input.email, 255).toLowerCase();
    const code = cleanText(input.code, 8);
    const password = typeof input.password === 'string' ? input.password : '';
    if (password.length < 12 || password.length > 256) return reply(res, 400, { error: 'weak' });
    const salt = crypto.randomBytes(24);
    const digest = await scrypt(password, salt, 64);
    const passwordHash = `${salt.toString('hex')}:${digest.toString('hex')}`;
    const raw = crypto.randomBytes(32).toString('base64url');
    const actor = await mutate(state => {
      const pending = state.ownerSetup;
      if (!pending || pending.exp <= now() || pending.tries >= 5) { delete state.ownerSetup; audit(state, 'password_denied'); return null; }
      if (email !== ownerEmail || !/^\d{6}$/.test(code) || !equal(Buffer.from(hash(`setup:${code}`)), Buffer.from(pending.codeHash))) {
        pending.tries += 1;
        audit(state, 'password_denied');
        return null;
      }
      delete state.ownerSetup;
      state.ownerCredential = { passwordHash, setAt: new Date(now()).toISOString() };
      const owner = storedOwner(state);
      // A new password ends every earlier owner session.
      state.sessions = Object.fromEntries(Object.entries(state.sessions || {}).filter(([, session]) => session.id !== 'owner' && session.exp > now()));
      state.sessions[hash(raw)] = { id: 'owner', revision: owner.revision, exp: now() + SESSION_MS };
      audit(state, 'password_set', owner);
      return owner;
    });
    if (!actor) return reply(res, 401, { error: 'setup_code' });
    return reply(res, 200, sessionDetails(actor), { 'Set-Cookie': makeCookie(raw, SESSION_MS / 1000) });
  }
  const permission = (actor, key) => roles[actor.role].includes(key);
  const record = (event, actor) => mutate(state => audit(state, event, actor));
  const signedRead = async (actor, action, work) => {
    await record(action, actor);
    return work();
  };
  async function queryRows(params, { profiles = false } = {}) {
    const rows = await listAccounts();
    if (rows === null) return null;
    const needNames = profiles && (params.get('q') || params.get('sort') === 'name' || params.get('language'));
    const keys = needNames ? rows.filter(([email, entry]) => Boolean(accountRecord(email, entry)) && (!entry.verifiedName || params.get('language'))) : [];
    if (keys.length > 250) throw Object.assign(new Error('Name search is temporarily limited'), { statusCode: 422 });
    const userStates = new Map();
    for (let i = 0; i < keys.length; i += 12) {
      const batch = await Promise.all(keys.slice(i, i + 12).map(async ([email]) => [email, await loadUser(email)]));
      for (const [email, profile] of batch) userStates.set(email, profile);
    }
    return rows.map(([email, entry]) => accountRecord(email, entry, userStates.get(email), now())).filter(Boolean);
  }
  async function listUsers(params, actor, bounds, exporting) {
    const from = bounds.from, to = bounds.to;
    const q = fold(cleanText(params.get('q'), 140));
    const status = params.get('status') || '', language = cleanText(params.get('language'), 8);
    const sort = ['registeredAt','lastSignIn','name','email','status'].includes(params.get('sort')) ? params.get('sort') : 'registeredAt';
    const dir = params.get('direction') === 'asc' ? 1 : -1;
    const page = Math.min(500, Math.max(1, Number.parseInt(params.get('page'), 10) || 1));
    const loaded = await queryRows(params, { profiles: true });
    if (!loaded) throw Object.assign(new Error('Account window unavailable'), { statusCode: 503 });
    const starts = loaded.filter(row => (!from && !to || bounds.includes(row.registeredAt)) &&
      (!status || row.status === status) && (!language || row.language === language) &&
      (!q || [row.name, row.id, row.email].some(x => fold(x)?.includes(q))));
    starts.sort((a, b) => {
      if (!a[sort] && !b[sort]) return a.id.localeCompare(b.id);
      if (!a[sort]) return 1;
      if (!b[sort]) return -1;
      return dir * String(a[sort]).localeCompare(String(b[sort])) || a.id.localeCompare(b.id);
    });
    const selected = exporting ? starts : starts.slice((page - 1) * 25, page * 25);
    if (exporting && selected.length > 500) throw Object.assign(new Error('Narrow the export filters'), { statusCode: 422 });
    const hydrated = [];
    for (let start = 0; start < selected.length; start += 12) {
      const batch = await Promise.all(selected.slice(start, start + 12).map(async row => {
      if (row.name && row.language && row.onboarding !== null) return row;
      const user = await loadUser(row.email);
      return { ...row, name: row.name || cleanText(user?.profile?.name) || null,
        language: row.language || cleanText(user?.lang, 8) || null,
        onboarding: typeof user?.onboarding === 'boolean' ? user.onboarding : null };
      }));
      hydrated.push(...batch);
    }
    return { total: starts.length, page, pageSize: 25, users: hydrated.map(row => compactAccount(row, permission(actor, 'identity'))) };
  }
  async function overview(bounds, actor) {
    const accounts = await queryRows(new URLSearchParams());
    const dated = accounts?.filter(row => bounds.includes(row.registeredAt));
    const grouped = new Map();
    for (const row of dated || []) {
      const day = bounds.day(row.registeredAt);
      grouped.set(day, (grouped.get(day) || 0) + 1);
    }
    return { at: new Date(now()).toISOString(), from: bounds.from, to: bounds.to, zone: bounds.zone,
      accounts: accounts ? { total: accounts.length, new: dated.length, unknownRegistrationDate: accounts.filter(row => !row.registeredAt).length,
        premium: accounts.filter(row => row.status === 'premium').length, free: accounts.filter(row => row.status === 'free').length,
        activeStore: accounts.filter(row => row.subscription === 'active').length,
        monthly: accounts.filter(row => row.subscription === 'active' && row.plan.split(',').some(plan=>plan.endsWith('_monthly'))).length,
        annual: accounts.filter(row => row.subscription === 'active' && row.plan.split(',').some(plan=>plan.endsWith('_annual'))).length } : null,
      registrations: [...grouped].sort(([a], [b]) => a.localeCompare(b)),
      downloads: downloadSummary(await loadApple(), bounds), revenue: unavailable('financial_reports'),
      retention: unavailable('activity_history'),
      ...(permission(actor, 'insights') ? { insights: await loadInsights(bounds) } : {}),
    };
  }
  return async function handle(req, res, url) {
    const prefix = '/api/command-center/';
    if (!url.pathname.startsWith(prefix)) return false;
    const action = url.pathname.slice(prefix.length);
    const method = req.method;
    if (!enabled) return reply(res, 404, { error: 'disabled' }), true;
    if (method === 'POST' && (req.headers.origin !== configuredOrigin || !/^application\/json(?:;|$)/i.test(String(req.headers['content-type'] || '')))) {
      return reply(res, 403, { error: 'origin' }), true;
    }
    try {
      if (action === 'session' && method === 'POST') { await login(req, res); return true; }
      if (setupAvailable && action === 'owner/code' && method === 'POST') { await setupCode(req, res); return true; }
      if (setupAvailable && action === 'owner/password' && method === 'POST') { await setupPassword(req, res); return true; }
      const session = await getSession(req);
      if (!session) return reply(res, 401, signInError), true;
      const { actor, key } = session;
      if (!await rateLimit('command:session:' + key, 120, 60000)) return reply(res, 429, { error: 'rate' }), true;
      if (action === 'logout' && method === 'POST') {
        await mutate(state => { delete state.sessions[key]; audit(state, 'logout', actor); });
        return reply(res, 200, { ok: true }, { 'Set-Cookie': makeCookie('', 0) }), true;
      }
      const usersAction = action === 'users' || action === 'users/export';
      if (method !== (usersAction ? 'POST' : 'GET')) return reply(res, 405, { error: 'method' }), true;
      if (action === 'session') return reply(res, 200, sessionDetails(actor)), true;
      const required = { users: 'users', 'users/export': 'export', health: 'operations', audit: 'audit' }[action];
      if (required && !permission(actor, required)) return reply(res, 403, { error: 'permission' }), true;
      const params = usersAction
        ? new URLSearchParams(Object.entries(await readJson(req, 4096)).filter(([, value]) => typeof value === 'string'))
        : url.searchParams;
      if (action === 'overview') {
        const bounds = dateBounds(params);
        return reply(res, 200, await signedRead(actor, 'overview_read', () => overview(bounds, actor))), true;
      }
      if (action === 'users' || action === 'users/export') {
        const bounds = dateBounds(params);
        const exporting = action.endsWith('/export');
        const data = await signedRead(actor, exporting ? 'users_export' : 'users_read', () => listUsers(params, actor, bounds, exporting));
        if (!exporting) return reply(res, 200, data), true;
        const columns = ['id','name','email','registeredAt','firstKnownAt','lastSignIn','language','method','plan','status','subscription','accessUntil','onboarding'];
        if (params.get('format')==='xlsx') {
          const workbook=userWorkbook(Object.fromEntries(columns.map(key=>[key,key])),data.users);
          return reply(res,200,workbook,{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':'attachment; filename="nutripilot-users.xlsx"'}),true;
        }
        const csv = '\ufeff' + [columns.join(','), ...data.users.map(row => columns.map(key => csvCell(row[key])).join(','))].join('\r\n');
        return reply(res, 200, csv, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="nutripilot-users.csv"' }), true;
      }
      if (action === 'health') return reply(res, 200, await signedRead(actor, 'health_read', health)), true;
      if (action === 'audit') {
        await record('audit_read', actor);
        const state = await readState();
        return reply(res, 200, { events: (state.audit || []).filter(row => row.at >= now() - AUDIT_MS).slice(-100).reverse() }), true;
      }
      return reply(res, 404, { error: 'route' }), true;
    } catch (error) {
      const status = error instanceof RangeError ? 400 : [400,413,422,503].includes(error.statusCode) ? error.statusCode : 503;
      const code = { 400:'invalid', 413:'invalid', 422:'narrow', 503:'unavailable' }[status];
      return reply(res, status, { error: code }), true;
    }
  };
}
