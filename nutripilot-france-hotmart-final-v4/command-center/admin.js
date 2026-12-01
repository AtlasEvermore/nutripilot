const mainRoot = document.getElementById('app');
const copy = {
  content: ['Ir para o conteúdo', 'Skip to content'],
  title: ['Visão executiva', 'Executive dashboard'],
  intro: ['Acompanhe cadastros verificados, acesso ao ecossistema e sinais operacionais do NutriPilot.', 'Monitor verified registrations, ecosystem access and NutriPilot operations.'],
  users: ['Usuários cadastrados', 'Users Management'],
  usersIntro: ['Pesquise contas verificadas. Abra uma conta para ver os campos de cadastro e assinatura que estão disponíveis.', 'Search verified accounts. Open an account to see available registration and subscription fields.'],
  subscriptions: ['Assinaturas e receita', 'Subscriptions & Revenue'],
  intel: ['Inteligência do produto', 'Product Intelligence'],
  health: ['Saúde do sistema', 'System Health'],
  audit: ['Auditoria', 'Audit Logs'],
  overviewGroup: ['Visão geral', 'Overview'],
  management: ['Gestão', 'Management'],
  operations: ['Operações', 'Operations'],
  signIn: ['Acesso administrativo', 'Administrator sign-in'],
  signInDetail: ['Use sua conta administrativa e o código do aplicativo autenticador.', 'Use your administrator account and the code from your authenticator app.'],
  ownerSignInDetail: ['Entre com seu e-mail e sua senha.', 'Sign in with your email and password.'],
  ownerEmail: ['E-mail', 'Email'],
  ownerSignInError: ['E-mail ou senha inválidos.', 'Invalid email or password.'],
  setupLink: ['Criar ou redefinir senha', 'Create or reset password'],
  setupTitle: ['Criar ou redefinir senha', 'Create or reset password'],
  setupDetail: ['Informe o e-mail do proprietário. Enviaremos um código de 6 dígitos.', 'Enter the owner email. We will send a 6-digit code.'],
  setupSend: ['Enviar código', 'Send code'],
  setupSent: ['Se o e-mail estiver correto, o código chega em instantes. Ele vale 15 minutos.', 'If the email is correct, the code arrives shortly. It is valid for 15 minutes.'],
  setupCode: ['Código recebido por e-mail', 'Code from email'],
  newPassword: ['Nova senha (mínimo 12 caracteres)', 'New password (at least 12 characters)'],
  confirmPassword: ['Repita a nova senha', 'Repeat the new password'],
  setupSave: ['Salvar senha e entrar', 'Save password and sign in'],
  backToLogin: ['Voltar para o login', 'Back to sign-in'],
  weak: ['A senha precisa ter pelo menos 12 caracteres.', 'The password must have at least 12 characters.'],
  mismatch: ['As senhas não são iguais.', 'The passwords do not match.'],
  setup_code: ['Código inválido ou expirado. Peça um novo código.', 'Invalid or expired code. Request a new code.'],
  id: ['Identificador', 'Operator ID'], password: ['Senha', 'Password'], code: ['Código do autenticador', 'Authenticator code'],
  enter: ['Entrar', 'Sign in'], logout: ['Sair', 'Sign out'], loading: ['Carregando…', 'Loading…'],
  disabled: ['O acesso administrativo ainda está desativado neste ambiente.', 'Administrator access is disabled in this environment.'],
  sign_in: ['Credenciais ou código inválidos. Use um novo código do autenticador.', 'Invalid credentials or code. Use a new authenticator code.'],
  unavailable: ['Serviço temporariamente indisponível.', 'Service temporarily unavailable.'],
  unknown: ['Indisponível', 'Unavailable'],
  none: ['Sem registros no período.', 'No records in this period.'],
  permission: ['Seu perfil não possui acesso a esta função.', 'Your role cannot access this feature.'],
  narrow: ['Reduza os filtros ou tente um período menor.', 'Narrow the filters or try a shorter period.'],
  invalid: ['Revise o período ou o fuso informado.', 'Check the date range or time zone.'],
  rate: ['Muitas solicitações. Aguarde antes de tentar novamente.', 'Too many requests. Wait before trying again.'],
  origin: ['Acesse pelo endereço oficial configurado para o painel.', 'Use the configured administrative URL.'],
  toggleNav: ['Alternar menu', 'Toggle navigation'],
  appearance: ['Aparência', 'Appearance'], light: ['Claro', 'Light'], dark: ['Escuro', 'Dark'],
  language: ['Idioma', 'Language'], filters: ['Filtros', 'Filters'],
  period: ['Período de cadastro', 'Registration period'], zone: ['Fuso horário', 'Time zone'],
  today: ['Hoje', 'Today'], yesterday: ['Ontem', 'Yesterday'], week: ['Últimos 7 dias', 'Last 7 days'], month30: ['Últimos 30 dias', 'Last 30 days'], days90: ['Últimos 90 dias', 'Last 90 days'],
  month: ['Mês atual', 'This month'], year: ['Ano atual', 'This year'], all: ['Desde o início', 'All time'], allStatuses: ['Todos', 'All'], custom: ['Personalizado', 'Custom range'],
  from: ['De', 'From'], to: ['Até', 'To'], apply: ['Aplicar', 'Apply'], refresh: ['Atualizar', 'Refresh'], last: ['Consultado em', 'Retrieved at'],
  name: ['Nome', 'Name'], email: ['E-mail', 'Email'], uid: ['ID', 'ID'], registeredAt: ['Cadastro verificado', 'Verified registration'],
  firstKnownAt: ['Primeiro registro disponível', 'First available record'], lastSignIn: ['Última autenticação', 'Last authentication'], method: ['Método', 'Method'],
  plan: ['Plano', 'Plan'], status: ['Acesso', 'Access'], subscription: ['Assinatura na loja', 'Store subscription'], accessUntil: ['Acesso até', 'Access until'], onboarding: ['Onboarding', 'Onboarding'],
  completed: ['Concluído', 'Completed'], incomplete: ['Incompleto', 'Incomplete'], active: ['Ativa', 'Active'], inactive: ['Inativa', 'Inactive'],
  emailMethod: ['Código por e-mail', 'Email code'], free: ['Gratuito', 'Free'], premium: ['Premium', 'Premium'],
  lookup: ['Buscar por nome, e-mail ou ID', 'Search by name, email or ID'], sort: ['Ordenar por', 'Sort by'], direction: ['Ordem', 'Order'],
  asc: ['Crescente', 'Ascending'], desc: ['Decrescente', 'Descending'], previous: ['Anterior', 'Previous'], next: ['Próxima', 'Next'],
  export: ['Exportar CSV', 'Export CSV'], xlsx: ['Exportar Excel', 'Export Excel'],
  monthly: ['Contas com plano mensal','Accounts with a monthly plan'], annual: ['Contas com plano anual','Accounts with an annual plan'], details: ['Detalhes da conta', 'Account details'], close: ['Fechar', 'Close'],
  real: ['Fonte: contas verificadas do NutriPilot', 'Source: verified NutriPilot accounts'],
  registered: ['Cadastros verificados', 'Verified accounts'], new: ['Novos cadastros', 'New registrations'], unknownDate: ['Sem data original', 'Original date unknown'],
  chart: ['Cadastros por dia', 'Registrations by day'], chartLimit: ['Até os 30 dias mais recentes com cadastros no intervalo selecionado.', 'Up to the most recent 30 days with registrations in the selected range.'],
  countsNote: ['Cadastros incluem apenas contas verificadas. O estoque de contas e planos reflete o momento da consulta.', 'Registrations include verified accounts only. Account and plan totals are current snapshots.'],
  downloads: ['Downloads da App Store', 'App Store downloads'], firstDownloads: ['Primeiros downloads', 'First-time downloads'], repeatDownloads: ['Redownloads', 'Redownloads'],
  apple_source: ['Fonte: App Store Downloads Standard. Primeiros downloads e redownloads em dias com relatório fechado.', 'Source: App Store Downloads Standard. First-time downloads and redownloads on reported days.'],
  downloadDays: ['Dias com relatório', 'Reported days'],
  downloadCoverage: ['Cobertura', 'Coverage'],
  territories: ['Downloads por território', 'Downloads by territory'],
  apple_reports: ['Relatório oficial da Apple ainda indisponível.', 'Official Apple report is unavailable.'],
  financial_reports: ['Relatórios financeiros da Apple ainda indisponíveis.', 'Apple financial reports are unavailable.'],
  revenue: ['Receita', 'Revenue'], retention: ['Retenção', 'Retention'], activity_history: ['Histórico de atividade indisponível.', 'Activity history is unavailable.'],
  activeStore: ['Contas com assinatura ativa', 'Accounts with active subscriptions'], storeNote: ['Contas verificadas com acesso vigente, conforme o estado conciliado pelo servidor. Compras anônimas ficam fora dessa contagem.', 'Verified accounts with current access according to the server reconciliation. Anonymous purchases are outside this count.'],
  eventSource: ['Eventos anônimos do NutriPilot por dia UTC. Contagens de eventos, sem identificação ou conversão individual.', 'Anonymous NutriPilot events by UTC day. Counts represent events without identification or individual conversion.'],
  StartQuiz: ['Inícios de quiz', 'Quiz starts'], CompleteQuiz: ['Quizzes concluídos', 'Completed quizzes'], ViewPaywall: ['Visualizações da oferta', 'Offer views'],
  MealSaved: ['Refeições registradas', 'Meal entries'], WorkoutDone: ['Treinos concluídos', 'Completed workouts'], WeekPlanGenerated: ['Planos semanais gerados', 'Weekly plans generated'],
  backend: ['Armazenamento', 'Storage'], uptimeSeconds: ['Tempo online (segundos)', 'Uptime (seconds)'], memoryBytes: ['Memória do processo (MiB)', 'Process memory (MiB)'], revision: ['Revisão', 'Revision'],
  emailConfigured: ['Envio de e-mail configurado', 'Email configured'], revenueCatConfigured: ['RevenueCat configurado', 'RevenueCat configured'], analysisConfigured: ['Análise configurada', 'Analysis configured'],
  writable: ['Armazenamento gravável', 'Storage writable'], offsiteBackupAt: ['Último backup externo informado', 'Last reported offsite backup'], yes: ['Sim', 'Yes'], no: ['Não', 'No'],
  at: ['Horário', 'Timestamp'], action: ['Evento', 'Event'], operator: ['Operador', 'Operator'],
  login: ['Login aprovado','Successful login'], login_denied: ['Login recusado','Login denied'], users_read: ['Consulta de usuários','User lookup'], users_export: ['Exportação de usuários','User export'], overview_read: ['Consulta do painel','Dashboard read'], health_read: ['Consulta operacional','System check'], audit_read: ['Consulta de auditoria','Audit viewed'],
};
const icons = {
  title: '<path d="M3 3h18v18H3zM3 11h18M10 11v10"/>',
  users: '<circle cx="12" cy="8" r="4"/><path d="M4 22v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
  subscriptions: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-15 5h4"/>',
  intel: '<path d="M3 3v18h18M8 16v-4m5 4V7m5 9v-6"/>',
  health: '<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  audit: '<path d="M6 3h10l3 4v14H6zM10 10h5m-5 4h5"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
};
const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch]));
const icon = name => `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const read = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
let locale = read('np-command-lang', 'pt') === 'en' ? 'en' : 'pt';
let theme = read('np-command-theme', 'dark') === 'light' ? 'light' : 'dark';
let passwordOnly = false;
let zone = 'America/Sao_Paulo';
let page = 'title', session = null, rows = [], epoch = 0, updateTimer, collapsed = false;
let filters = { period:'month30', from:'', to:'', q:'', status:'', language:'', sort:'registeredAt', direction:'desc', page:'1' };
const t = key => copy[key]?.[locale === 'en' ? 1 : 0] || key;
const format = value => new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'pt-BR').format(value);
const date = value => value ? new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'pt-BR', { dateStyle:'short', timeStyle:'short', timeZone:zone }).format(new Date(value)) : '—';
const option = (id, key, selected) => `<option value="${safe(id)}" ${id === selected ? 'selected' : ''}>${safe(t(key))}</option>`;
const fieldValue = value => value == null ? '—' : safe(value);
const brand = () => '<div class="brand"><img src="/icon.svg" alt="" width="40" height="40"><span><b>NutriPilot</b><small>Command Center</small></span></div>';
const preferences = () => `<select aria-label="${t('language')}" data-pref="locale">${option('pt','Português (BR)',locale)}${option('en','English',locale)}</select><select aria-label="${t('appearance')}" data-pref="theme">${option('dark','dark',theme)}${option('light','light',theme)}</select>`;
const navTo = (key) => `<button data-page="${key}" aria-label="${t(key)}" ${page===key ? 'aria-current="page"' : ''}>${icon(key)} <span>${t(key)}</span></button>`;
const can = key => session?.permissions?.includes(key);
const notice = (message, error = false) => `<p class="notice ${error?'error':''}" role="${error?'alert':'status'}">${safe(t(message))}</p>`;
function applyTheme() {
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = locale === 'en' ? 'en' : 'pt-BR';
  document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#eef6f7' : '#0b111b';
  document.getElementById('skip').textContent = t('content');
}
async function request(path, body, raw = false) {
  const options = body === undefined ? {} : { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) };
  const res = await fetch('/api/command-center/' + path, { ...options, cache:'no-store', credentials:'same-origin', signal:AbortSignal.timeout(16000) });
  if (!res.ok) {
    const info = await res.json().catch(() => ({}));
    throw Object.assign(new Error(info.error || 'unavailable'), { status:res.status, loginMode:info.loginMode });
  }
  return raw ? res.blob() : res.json();
}
function loginView(error) {
  setupStep = null;
  applyTheme();
  const id = passwordOnly
    ? `<label>${t('ownerEmail')}<input name="id" type="email" autocomplete="username" required maxlength="254"></label>`
    : `<label>${t('id')}<input name="id" autocomplete="username" required maxlength="48"></label>`;
  const code = passwordOnly ? '' : `<label>${t('code')}<input name="code" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></label>`;
  const setup = passwordOnly ? `<button type="button" class="link-button" data-owner-setup>${t('setupLink')}</button>` : '';
  const form = `<p class="muted">${t(passwordOnly ? 'ownerSignInDetail' : 'signInDetail')}</p><form class="login-form" id="admin-login">${id}<label>${t('password')}<input name="password" type="password" autocomplete="current-password" required maxlength="256"></label>${code}<button class="primary">${t('enter')}</button></form>${setup}`;
  mainRoot.innerHTML = `<main id="main" tabindex="-1" class="login-shell"><section class="login-intro">${brand()}<h1>NutriPilot<br>Command Center</h1><p>Intelligent Business &amp; Performance Management</p></section><section class="inset login-card"><div class="login-controls">${preferences()}</div><h2>${t('signIn')}</h2><div id="login-feedback">${error ? notice(error,true) : ''}</div>${error==='disabled' ? '' : form}</section></main>`;
}
let setupEmail = '', setupStep = null;
function setupView(step = 'email', message = '', isError = false) {
  setupStep = step;
  applyTheme();
  const body = step === 'email'
    ? `<p class="muted">${t('setupDetail')}</p><form class="login-form" id="owner-code"><label>${t('ownerEmail')}<input name="email" type="email" autocomplete="username" required maxlength="254" value="${safe(setupEmail)}"></label><button class="primary">${t('setupSend')}</button></form>`
    : `<form class="login-form" id="owner-password"><label>${t('setupCode')}<input name="code" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></label><label>${t('newPassword')}<input name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="256"></label><label>${t('confirmPassword')}<input name="confirm" type="password" autocomplete="new-password" required minlength="12" maxlength="256"></label><button class="primary">${t('setupSave')}</button></form>`;
  mainRoot.innerHTML = `<main id="main" tabindex="-1" class="login-shell"><section class="login-intro">${brand()}<h1>NutriPilot<br>Command Center</h1><p>Intelligent Business &amp; Performance Management</p></section><section class="inset login-card"><div class="login-controls">${preferences()}</div><h2>${t('setupTitle')}</h2><div id="login-feedback">${message ? notice(message,isError) : ''}</div>${body}<button type="button" class="link-button" data-owner-login>${t('backToLogin')}</button></section></main>`;
}
function shell() {
  applyTheme();
  mainRoot.innerHTML = `<div class="shell" data-collapsed="${collapsed}"><aside id="navigation">${brand()}<nav aria-label="NutriPilot"><h2>${t('overviewGroup')}</h2>${navTo('title')}${can('users')||can('finance')?`<h2>${t('management')}</h2>`:''}${can('users')?navTo('users'):''}${can('finance')?navTo('subscriptions'):''}${can('insights')?navTo('intel'):''}${can('operations')||can('audit')?`<h2>${t('operations')}</h2>`:''}${can('operations')?navTo('health'):''}${can('audit')?navTo('audit'):''}</nav></aside><div class="workspace"><header class="toolbar"><button type="button" aria-controls="navigation" aria-expanded="${!collapsed}" aria-label="${t('toggleNav')}" data-toggle-nav>${icon('menu')}</button><div>${preferences()}<button data-logout>${t('logout')}</button></div></header><main id="main" tabindex="-1"><header class="hero"><div><h1>${t(page)}</h1>${page==='title'||page==='users'?`<p>${t(page==='title'?'intro':'usersIntro')}</p>`:''}</div><button type="button" data-refresh>${t('refresh')}</button></header>${['title','users','subscriptions','intel'].includes(page)?filterForm():''}<div id="feedback" aria-live="polite"></div><div id="result"></div></main></div></div><dialog id="record-dialog" aria-labelledby="record-title"></dialog>`;
}
function isoDay(dateValue, timeZone = zone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone}).formatToParts(dateValue).map(part=>[part.type,part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
function getParams() {
  const today = isoDay(new Date());
  const previous = (delta) => isoDay(new Date(Date.parse(today + 'T12:00:00Z') + delta * 86400000),'UTC');
  const periods = { today:[today,today], yesterday:[previous(-1),previous(-1)], week:[previous(-6),today], month30:[previous(-29),today], days90:[previous(-89),today], month:[today.slice(0,7)+'-01',today], year:[today.slice(0,4)+'-01-01',today], all:['',''], custom:[filters.from,filters.to] };
  const [from,to] = periods[filters.period];
  return { ...filters, from, to, zone };
}
function filterForm() {
  const period = filters.period;
  const search = page==='users' ? `<label>${t('lookup')}<input type="search" name="q" value="${safe(filters.q)}" maxlength="140"></label><label>${t('status')}<select name="status">${option('','allStatuses',filters.status)}${option('free','free',filters.status)}${option('premium','premium',filters.status)}</select></label><label>${t('language')}<input name="language" maxlength="8" value="${safe(filters.language)}" placeholder="pt"></label><label>${t('sort')}<select name="sort">${['registeredAt','lastSignIn','name','email','status'].map(x=>option(x,x,filters.sort)).join('')}</select></label><label>${t('direction')}<select name="direction">${option('desc','desc',filters.direction)}${option('asc','asc',filters.direction)}</select></label>` : '';
  return `<section class="inset"><form id="filters" class="filters" aria-label="${t('filters')}">${search}<label>${t('period')}<select name="period">${['today','yesterday','week','month30','days90','month','year','all','custom'].map(p=>option(p,p,period)).join('')}</select></label><label data-custom ${period!=='custom'?'hidden':''}>${t('from')}<input type="date" name="from" value="${safe(filters.from)}"></label><label data-custom ${period!=='custom'?'hidden':''}>${t('to')}<input type="date" name="to" value="${safe(filters.to)}"></label><label>${t('zone')}<input list="zones" name="zone" value="${safe(zone)}" maxlength="64"><datalist id="zones"><option>America/Sao_Paulo</option><option>Europe/Paris</option><option>UTC</option></datalist></label><button type="submit" class="primary">${t('apply')}</button>${page==='users'&&can('export')?`<button type="button" data-export="csv">${t('export')}</button><button type="button" data-export="xlsx">${t('xlsx')}</button>`:''}</form></section>`;
}
function metric(label, value, detail) {
  return `<article class="metric"><h3>${t(label)}</h3><strong>${value == null ? '—' : fieldValue(typeof value==='number' ? format(value) : value)}</strong><small>${t(value == null ? detail || 'unknown' : detail)}</small></article>`;
}
function chart(list) {
  const recent = list.slice(-30);
  if (!recent.length) return notice('none');
  const max = Math.max(1,...recent.map(([,value])=>value));
  return `<div class="chart">${recent.map(([label,value])=>`<div class="bar-row"><span>${safe(t(label))}</span><meter aria-label="${safe(t(label))}" min="0" max="${max}" value="${value}"></meter><b>${format(value)}</b></div>`).join('')}</div>`;
}
function overviewView(data) {
  const a = data.accounts;
  const d = data.downloads;
  const downloadPanel = d.value == null ? '' : `<section class="inset"><header><h2>${t('downloads')}</h2><small>${t('last')} ${date(d.importedAt)}</small></header><p class="muted">${t('apple_source')} ${t('downloadCoverage')} ${safe(d.coverage.join(' — '))} · ${t('downloadDays')} ${format(d.daysWithReports)}</p><div class="grid">${metric('firstDownloads',d.first,'apple_source')}${metric('repeatDownloads',d.repeat,'apple_source')}</div>${chart(d.daily)}<h2>${t('territories')}</h2>${chart(d.territories.slice(0,10))}</section>`;
  const summary = page === 'subscriptions'
    ? metric('activeStore',a?.activeStore,'real')+metric('monthly',a?.monthly,'real')+metric('annual',a?.annual,'real')+metric('revenue',data.revenue.value,data.revenue.reason)
    : metric('registered',a?.total,'real')+metric('new',a?.new,'real')+metric('free',a?.free,'real')+metric('premium',a?.premium,'real')+metric('downloads',data.downloads.value,data.downloads.reason)+metric('retention',data.retention.value,data.retention.reason);
  if (page === 'subscriptions') return `<div class="grid">${summary}</div><p class="muted">${t('storeNote')}</p>`;
  if (page === 'intel') return `<section class="inset"><h2>${t('intel')}</h2><p class="muted">${t('eventSource')}</p>${chart(Object.entries(data.insights?.events || {}))}</section>`;
  return `<div class="grid">${summary}</div><section class="inset"><header><h2>${t('chart')}</h2><small>${t('last')} ${date(data.at)}</small></header><p class="muted">${t('chartLimit')}</p>${a ? chart(data.registrations) : notice('unavailable',true)}<p class="muted">${t('countsNote')} ${a ? t('unknownDate')+' · '+format(a.unknownRegistrationDate) : ''}</p></section>${downloadPanel}`;
}
const userFields = ['name','email','registeredAt','plan','status','subscription'];
function userValue(key, row) {
  const value = row[key];
  if (value == null) return '—';
  if (['registeredAt','firstKnownAt','lastSignIn','accessUntil'].includes(key)) return date(value);
  if (key==='onboarding') return t(value ? 'completed' : 'incomplete');
  if (key==='method' && value==='email') return t('emailMethod');
  return t(value);
}
function userView(data) {
  rows = data.users;
  return `<section class="inset"><header><h2>${t('users')}</h2><span class="chip">${format(data.total)}</span></header>${rows.length ? `<div class="table-wrap" tabindex="0" role="region" aria-label="${t('users')}"><table><thead><tr>${userFields.map(key=>`<th scope="col">${t(key)}</th>`).join('')}</tr></thead><tbody>${rows.map((row,index)=>`<tr><td><button data-record="${index}">${safe(row.name||row.email||row.id.slice(0,12))}</button></td>${userFields.slice(1).map(key=>`<td>${fieldValue(userValue(key,row))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:notice('none')}<div class="pagination"><button data-paging="-1" ${data.page<=1?'disabled':''}>${t('previous')}</button><span>${data.page} / ${Math.max(1,Math.ceil(data.total/data.pageSize))}</span><button data-paging="1" ${data.page*data.pageSize>=data.total?'disabled':''}>${t('next')}</button></div></section>`;
}
function healthView(data) {
  return `<div class="grid">${Object.entries(data).map(([key,value])=>metric(key,typeof value==='boolean'?t(value?'yes':'no'):key==='offsiteBackupAt'&&value?date(value):key==='memoryBytes'&&value?Math.round(value/1048576):value,'')).join('')}</div>`;
}
function auditView(data) {
  return `<section class="inset"><h2>${t('audit')}</h2>${data.events.length?`<div class="table-wrap" tabindex="0" role="region" aria-label="${t('audit')}"><table><thead><tr><th scope="col">${t('at')}</th><th scope="col">${t('action')}</th><th scope="col">${t('operator')}</th></tr></thead><tbody>${data.events.map(event=>`<tr><td>${date(event.at)}</td><td>${safe(t(event.action))}</td><td>${fieldValue(event.operator)}</td></tr>`).join('')}</tbody></table></div>`:notice('none')}</section>`;
}
function readFilters(form) {
  const input = Object.fromEntries(new FormData(form));
  try {
    new Intl.DateTimeFormat('en',{timeZone:input.zone});
  } catch { document.getElementById('feedback').innerHTML=notice('invalid',true); return false; }
  zone = input.zone;
  delete input.zone;
  filters = { ...filters, ...input, page:'1' };
  return true;
}
async function load() {
  const ticket = ++epoch;
  const result = document.getElementById('result');
  const feedback = document.getElementById('feedback');
  if (!result || !feedback) return;
  feedback.innerHTML = notice('loading');
  result.setAttribute('aria-busy','true');
  try {
    const params = getParams();
    let data, view;
    if (page==='users') { data=await request('users',params); view=userView; }
    else if (page==='health') { data=await request('health'); view=healthView; }
    else if (page==='audit') { data=await request('audit'); view=auditView; }
    else { data=await request('overview?'+new URLSearchParams({ from:params.from,to:params.to,zone })); view=overviewView; }
    if (ticket !== epoch) return;
    result.innerHTML = view(data);
    feedback.innerHTML = '';
  } catch (error) {
    if (ticket !== epoch) return;
    if (error.status===401) { session=null; passwordOnly=error.loginMode==='password'; loginView(); return; }
    result.replaceChildren();
    feedback.innerHTML = notice(copy[error.message] ? error.message : 'unavailable',true);
  } finally { result.removeAttribute('aria-busy'); }
}
mainRoot.addEventListener('click', event => {
  if (event.target.closest('[data-owner-setup]')) { setupView(); mainRoot.querySelector('input')?.focus(); }
  else if (event.target.closest('[data-owner-login]')) { loginView(); mainRoot.querySelector('input')?.focus(); }
});
mainRoot.addEventListener('submit', async event => {
  if (event.target.id === 'owner-code' || event.target.id === 'owner-password') {
    event.preventDefault();
    event.stopImmediatePropagation();
    const form = event.target, button = form.querySelector('button.primary'), feedback = document.getElementById('login-feedback');
    const data = Object.fromEntries(new FormData(form));
    if (form.id === 'owner-password') {
      if (data.password.length < 12) { feedback.innerHTML = notice('weak',true); return; }
      if (data.password !== data.confirm) { feedback.innerHTML = notice('mismatch',true); form.elements.confirm.value=''; form.elements.confirm.focus(); return; }
    }
    button.disabled = true;
    feedback.innerHTML = notice('loading');
    try {
      if (form.id === 'owner-code') {
        setupEmail = data.email.trim();
        await request('owner/code', { email:setupEmail });
        setupView('code', 'setupSent');
        mainRoot.querySelector('input[name="code"]')?.focus();
      } else {
        session = await request('owner/password', { email:setupEmail, code:data.code, password:data.password });
        passwordOnly = true;
        shell();
        document.getElementById('main').focus();
        await load();
      }
    } catch (error) {
      if (form.elements.password) { form.elements.password.value=''; form.elements.confirm.value=''; }
      feedback.innerHTML = notice(copy[error.message] ? error.message : 'unavailable',true);
      button.disabled = false;
    }
    return;
  }
  event.preventDefault();
  if (event.target.matches('#filters') && readFilters(event.target)) { await load(); return; }
  if (!event.target.matches('#admin-login')) return;
  const form = event.target;
  const button = event.submitter;
  const feedback = document.getElementById('login-feedback');
  button.disabled = true;
  feedback.innerHTML = notice('loading');
  try {
    session = await request('session',Object.fromEntries(new FormData(form)));
    passwordOnly = session.loginMode === 'password';
    form.reset();
    shell();
    document.getElementById('main').focus();
    await load();
  } catch (error) {
    form.elements.password.value = '';
    if (form.elements.code) form.elements.code.value = '';
    const message = passwordOnly && error.message === 'sign_in' ? 'ownerSignInError' : error.message;
    feedback.innerHTML = notice(copy[message] ? message : 'unavailable',true);
    button.disabled = false;
    form.elements.password.focus();
  }
});
mainRoot.addEventListener('input', event => {
  if (event.target.name !== 'q') return;
  clearTimeout(updateTimer);
  updateTimer=setTimeout(() => {
    filters = { ...filters, q:event.target.value, page:'1' };
    if (page==='users') void load();
  },350);
});
mainRoot.addEventListener('change', event => {
  const el = event.target;
  if (el.dataset.pref==='theme') {
    theme=el.value;
    save('np-command-theme',theme);
    applyTheme();
  } else if (el.dataset.pref==='locale') {
    locale=el.value;save('np-command-lang',locale);
    if (session) { shell();void load(); } else if (setupStep) setupView(setupStep); else loginView();
    mainRoot.querySelector('[data-pref="locale"]')?.focus();
  } else if (el.name==='period') {
    mainRoot.querySelectorAll('[data-custom]').forEach(label => { label.hidden=el.value!=='custom'; });
  }
});
mainRoot.addEventListener('click', async event => {
  const button=event.target.closest('button');
  if (!button) return;
  if (button.dataset.page) {
    clearTimeout(updateTimer);
    if (button.dataset.page==='users' && page!=='users') filters={...filters, period:'all',page:'1'};
    page=button.dataset.page;
    shell();document.getElementById('main').focus();
    await load();
  } else if (button.hasAttribute('data-toggle-nav')) {
    collapsed=!collapsed;
    mainRoot.querySelector('.shell').dataset.collapsed=String(collapsed);
    button.setAttribute('aria-expanded',String(!collapsed));
  } else if (button.hasAttribute('data-refresh')) {
    await load();
  } else if (button.dataset.paging) {
    filters.page=String(Number(filters.page)+Number(button.dataset.paging));
    await load();
  } else if (button.dataset.record) {
    const row=rows[Number(button.dataset.record)];
    const dialog=document.getElementById('record-dialog');
    dialog.innerHTML = `<header><h2 id="record-title">${t('details')}</h2><button type="button" data-close>${t('close')}</button></header><dl>${['id','name','email','registeredAt','firstKnownAt','lastSignIn','language','method','plan','status','subscription','accessUntil','onboarding'].map(key=>`<dt>${t(key==='id'?'uid':key)}</dt><dd>${fieldValue(userValue(key,row))}</dd>`).join('')}</dl>`;
    dialog.showModal();
  } else if (button.hasAttribute('data-close')) {
    button.closest('dialog').close();
  } else if (button.hasAttribute('data-logout')) {
    try { await request('logout',{}); session=null; rows=[]; ++epoch; page='title'; filters.q=''; loginView(); }
    catch { document.getElementById('feedback').innerHTML=notice('unavailable',true); }
  } else if (button.hasAttribute('data-export')) {
    if (!readFilters(button.form)) return;
    button.disabled=true;
    try {
      const format=button.dataset.export;
      const blob=await request('users/export',{...getParams(),format},true);
      const url=URL.createObjectURL(blob);
      const link=document.createElement('a');link.href=url;link.download='nutripilot-users.'+format;link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    } catch (error) { document.getElementById('feedback').innerHTML=notice(copy[error.message]?error.message:'unavailable',true); }
    finally { button.disabled=false; }
  }
});
applyTheme();
mainRoot.innerHTML = notice('loading');
try {
  session=await request('session');
  passwordOnly=session.loginMode==='password';
  shell();
  await load();
} catch (error) {
  passwordOnly=error.loginMode==='password';
  loginView(error.status===401 ? null : copy[error.message] ? error.message : 'unavailable');
}
