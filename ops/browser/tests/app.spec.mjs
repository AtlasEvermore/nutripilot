import { test, expect } from '@playwright/test';

const routes = ['app', 'modules', 'program', 'recipes', 'shopping', 'training', 'menopause', 'scanner', 'nutrients', 'supplements', 'sleep', 'coach', 'progress', 'profile', 'goal', 'settings', 'support', 'plans', 'evolution', 'diary', 'targets', 'planner', 'insights', 'guides', 'tour', 'legal'];
const seed = async (page, language = 'pt', session = {}) => page.addInitScript(({ language, session }) => {
  // Synthetic, unsigned guest state; this never grants access to a protected server endpoint.
  localStorage.setItem('nutripilot_v7', JSON.stringify({
    lang: language, basicsDone: true, helloSeen: true, onboarding: true,
    premium: false, accessToken: '', accountToken: '',
    profile: { name: 'Browser Test', age: 35, height: 170, weight: 70, target: 70, goal: 'maintain', sex: 'other', activity: 1.375, goalSet: true },
    ...session,
  }));
}, { language, session });

async function healthyScreen(page, route) {
  await page.goto(`/#${route}`);
  await expect(page.locator('#app')).not.toBeEmpty();
  await expect(page.locator('.error-state')).toHaveCount(0);
  expect(await page.evaluate(() => window.__npErrors || [])).toEqual([]);
  // Body overflow is hidden by design; inspect actual child bounds as well as scrollWidth.
  const overflow = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return [...document.querySelectorAll('#app .mobile-app, #app .screen, #app .app-head')]
      .some(el => { const r = el.getBoundingClientRect(); return r.left < -1 || r.right > width + 1; });
  });
  expect(overflow, `${route}: primary layout stays within the viewport`).toBe(false);
}

test.describe('First launch on a phone in Portuguese', () => {
test.use({ locale: 'pt-BR' });
test('First launch opens in the device language, with no language screen and no fabricated trial offer', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.hello-cta')).toBeVisible();
  await expect(page.locator('.lang-card')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt');
  await expect(page.locator('.hello-cta')).toContainText('Criar meu programa');
  await expect(page.locator('.hello-cta')).not.toContainText(/\d+\s+dias.*(?:teste|grátis)/i);
  // The language button still lets the person choose, and that choice is kept.
  await page.locator('.lang-chip').first().click();
  await page.locator('[data-lang="en"]').click();
  await page.locator('.welcome-cta [data-lang-ok]').click();
  await expect(page.locator('.hello-cta')).toContainText('Create my programme');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(errors).toEqual([]);
});
});

for (const language of ['pt', 'en', 'fr', 'ar']) {
  test(`All main screens render in ${language} without a runtime error or primary layout overflow`, async ({ page }) => {
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await seed(page, language);
    for (const route of routes) await healthyScreen(page, route);
    await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    expect(errors).toEqual([]);
  });
}

test('Every module image loads and discovery leads to its own space before Plans', async ({ page }, testInfo) => {
  await seed(page);
  await page.goto('/#modules');
  const images = page.locator('.app-grid .module-art img');
  await expect(images).toHaveCount(9);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  await expect(page.locator('.mod-price, .kit-card, .launcher .mod-cards')).toHaveCount(0);
  await expect(page.locator('.launcher')).not.toContainText(/jours gratuits|dias grátis|\/\s*(?:mês|mois)|Économisez/i);
  await page.evaluate(() => window.scrollTo(0,0));
  await testInfo.attach('apps', { body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png' });
  await page.locator('.app-icon.m-nut').click();
  await expect(page.locator('.lock-overlay')).toBeVisible();
  await expect(page.locator('.locked-blur')).toBeEmpty();
  const previewImage=page.locator('.lock-overlay .story-visual img');
  await expect(previewImage).toBeVisible();
  await expect.poll(()=>previewImage.evaluate(el=>el.complete && el.naturalWidth>0)).toBe(true);
  await testInfo.attach('module-preview', { body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png' });
  await page.locator('.lock-overlay [data-module-buy]').click();
  await expect(page.locator('.plans-page')).toBeVisible();
  await expect(page.locator('[data-plans-tab="modules"]')).toHaveAttribute('aria-selected','true');
  // Select the French storefront context before comparing the web catalog's annual EUR price.
  await page.locator('.plan-location > summary').click();
  await page.locator('[data-country]').selectOption('FR');
  await page.locator('.plan-location > summary').click();
  // Monthly is shown first and pre-selected; the annual price is one tap away.
  await page.locator('[data-period="annual"]').first().click();
  await expect(page.locator('[data-period="annual"]').first()).toHaveClass(/active/);
  await expect(page.locator('.kit-row')).toContainText(/€.*\/\s*ano/);
  await testInfo.attach('plans', { body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png' });
});

test('Protected APIs reject the synthetic guest regardless of local display state', async ({ page }) => {
  await seed(page);
  await page.goto('/#modules');
  const response = await page.request.post('/api/user/state', { data: { state: { meals: [{ title: 'synthetic' }] } } });
  expect(response.status()).toBe(401);
});

for (const status of [503, 401]) {
  test(`Startup handles access response ${status} without losing local data or granting unverified access`, async ({ page }) => {
    await seed(page, 'pt', { premium: true, accessToken: 'synthetic-invalid-session', subscriptionPlan: 'complete_annual' });
    await page.route('**/api/access/status', route => route.fulfill({ status, json: { error: 'synthetic response', premium: false } }));
    await page.goto('/#modules');
    await expect(page.locator('.launcher')).toBeVisible();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('nutripilot_v7')));
    expect(saved.accessToken).toBe(status === 401 ? '' : 'synthetic-invalid-session');
    expect(saved.premium).toBe(false);
    expect(saved.profile.name).toBe('Browser Test');
  });
}

test('Purpose filters narrow discovery without losing modules, keyboard focus or navigation', async ({page},testInfo) => {
  await seed(page);await page.goto('/#modules');
  for(const [category,count] of [['nourish',5],['move',2],['restore',2],['all',9]]) {
    const button=page.locator(`[data-discovery-filter="${category}"]`);
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed','true');
    await expect(button).toBeFocused();
    await expect(page.locator('.app-grid .app-icon')).toHaveCount(count);
    if(category==='move') {
      await expect(page.locator('.app-grid .m-train')).toBeVisible();
      await expect(page.locator('.app-grid .m-sleep')).toHaveCount(0);
    }
  }
  await page.locator('.discovery-library').scrollIntoViewIfNeeded();
  await testInfo.attach('module-journeys',{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
  await page.goto('/#app');
  await testInfo.attach('today',{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
});

test('Monthly choice stays monthly through comparison, selection and the confirmation page',async({page},testInfo)=>{
  await seed(page);await page.goto('/#plans');
  await page.locator('.plan-location > summary').click();
  await page.locator('[data-country]').selectOption('BR');
  await expect(page.locator('[data-country]')).toHaveValue('BR');
  await expect(page.locator('.plan-location')).toHaveAttribute('open','');
  await expect(page.locator('.plan-location > summary')).toContainText('BRL');
  await page.locator('[data-currency]').selectOption('USD');
  await expect(page.locator('.plan-location > summary')).toContainText('USD');
  await page.locator('.plan-location > summary').click();
  await page.locator('[data-period="monthly"]').click();
  await expect(page.locator('[data-period="monthly"]')).toHaveClass(/active/);
  await page.locator('[data-plans-tab="modules"]').click();
  await expect(page.locator('.plan-choice')).toHaveCount(6);
  await testInfo.attach('plan-comparison',{body:await page.screenshot({fullPage:true,animations:'disabled'}),contentType:'image/png'});
  await page.locator('.plan-choice[data-choose-plan="nutrition"]').click();
  await expect(page.locator('.pw-period[data-period="monthly"]')).toHaveAttribute('aria-checked','true');
  await expect(page.locator('.pw-period[data-period="annual"]')).toHaveAttribute('aria-checked','false');
  await testInfo.attach('plan-confirmation',{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
});

test('Journeys and plans adapt at narrow phone, large phone, tablet and desktop widths with motion reduced',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await seed(page);
  for(const width of [320,390,820,1440]) {
    await page.setViewportSize({width,height:900});
    for(const route of ['modules','plans']) {
      await healthyScreen(page,route);
      const overflow=await page.locator('.discovery-hero,.discovery-card,.discovery-filters,.plans-intro,.kit-row,.plan-choice,.plans-tabs').evaluateAll(els=>els.some(el=>{const r=el.getBoundingClientRect();return r.left < -1 || r.right > document.documentElement.clientWidth+1;}));
      expect(overflow,`${route} at ${width}`).toBe(false);
    }
  }
  await page.goto('/#modules');
  expect(await page.locator('.dp-node').first().evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});

async function actualCapture(page,testInfo,name){
  await page.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo({top:0,behavior:'instant'});});
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
  const path=testInfo.outputPath(`${testInfo.project.name}-${name}.png`);
  await page.screenshot({path,animations:'disabled'});
  await testInfo.attach(name,{path,contentType:'image/png'});
}

test('Mission focus changes real catalog content and opens the corresponding module',async({page},testInfo)=>{
  await seed(page);await page.goto('/#app');
  await expect(page.locator('.mission-control')).toBeVisible();
  await actualCapture(page,testInfo,'main-nutrition');
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('nutripilot_v7')).profile);
  for(const id of ['training','sleep','nutrition']){
    const choice=page.locator(`[data-mission-focus="${id}"]`);await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed','true');await expect(choice).toBeFocused();
    await expect(page.locator('.mission-control')).toHaveClass(new RegExp(`focus-${id}`));
    await expect(page.locator('.mission-reading strong')).not.toHaveText('');
  }
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('nutripilot_v7')).profile)).toEqual(before);
  await page.locator('[data-mission-focus="training"]').click();
  await actualCapture(page,testInfo,'main-movement');
  await page.locator('.mission-launch [data-go="training"]').click();
  await expect(page).toHaveURL(/#training$/);await expect(page.locator('.lock-overlay')).toBeVisible();
});

test('Command navigation supports accents, keyboard selection, focus return and local-only access',async({page},testInfo)=>{
  await seed(page);await page.goto('/#modules');
  const opener=page.locator('.workspace-command');await opener.click();
  const input=page.locator('#command-search');await expect(input).toBeFocused();await expect(page.locator('#app')).toHaveAttribute('inert','');
  await input.fill('sono');await expect(page.locator('[data-command-go="sleep"]')).toBeVisible();
  await actualCapture(page,testInfo,'navigation-center');
  await input.press('Enter');await expect(page).toHaveURL(/#sleep$/);
  await expect(page.locator('#app')).not.toHaveAttribute('inert','');
  await page.locator('.workspace-command').click();await page.locator('#command-search').fill('no-result-7291');
  await expect(page.locator('[data-command-go]')).toHaveCount(0);
  await page.keyboard.press('Escape');await expect(page.locator('.workspace-command')).toBeFocused();
  await page.keyboard.press('Control+k');await expect(page.locator('#command-search')).toBeFocused();
  await page.keyboard.press('Tab');await expect(page.locator('.modal-wrap :focus')).toHaveCount(1);
  await page.keyboard.press('Escape');await expect(page.locator('.command-sheet')).toHaveCount(0);
  expect((await page.request.post('/api/user/state',{data:{state:{meals:[]}}})).status()).toBe(401);
});

test('Authenticated UI workspaces render without granting a synthetic account server access',async({page},testInfo)=>{
  test.setTimeout(60000);
  // UI-only scenario: the identity response is simulated. No store purchase or valid server token exists.
  await seed(page,'pt',{premium:true,accessToken:'synthetic-interface-only',subscriptionPlan:'complete_annual',weights:[{day:'2026-10-20',value:72},{day:'2026-10-23',value:71.5},{day:'2026-10-26',value:71}]});
  await page.route('**/api/access/status',r=>r.fulfill({status:200,json:{premium:true,plan:'complete_annual',email:'interface@example.invalid'}}));
  await page.route('**/api/user/state',r=>r.fulfill({status:200,json:{state:null}}));
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  for(const route of routes){
    await healthyScreen(page,route);
    if(['app','program','recipes','training','menopause','sleep','progress','profile','settings'].includes(route)){
      await expect(page.locator('.locked-blur')).toHaveCount(0);
      await actualCapture(page,testInfo,`workspace-${route}`);
    }
  }
  expect(errors).toEqual([]);
  expect((await page.request.post('/api/user/state',{data:{state:{meals:[]}}})).status()).toBe(401);
});


test('Day dial places the nine real modules on the person\'s day, with touch, keyboard and no profile mutation',async({page},testInfo)=>{
 await seed(page);await page.goto('/#modules');
 await expect(page.locator('[data-pulse]')).toHaveCount(9);
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('nutripilot_v7')).profile);
 const first=page.locator('[data-pulse="0"]');await first.click();
 await expect(first).toHaveAttribute('aria-pressed','true');
 await first.press('End');await expect(page.locator('[data-pulse="8"]')).toBeFocused();
 await expect(page.locator('[data-pulse="8"]')).toHaveAttribute('aria-pressed','true');
 await first.focus();await first.press('ArrowRight');
 await expect(page.locator('[data-pulse="1"]')).toBeFocused();
 await expect(page.locator('#dp-detail [data-go="program"]')).toBeVisible();
 await expect(page.locator('.dp-c-time')).toHaveText('08:00');
 await page.locator('.day-pulse').scrollIntoViewIfNeeded();
 const capture=testInfo.outputPath(`${testInfo.project.name}-day-dial.png`);
 await page.screenshot({path:capture,animations:'disabled'});await testInfo.attach('day-dial',{path:capture,contentType:'image/png'});
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('nutripilot_v7')).profile)).toEqual(before);
 const training=await page.locator('.dp-node').evaluateAll(els=>els.findIndex(el=>el.querySelector('svg')&&el.getAttribute('aria-label').startsWith('18:00')));
 expect(training).toBeGreaterThan(-1);
 await page.locator(`[data-pulse="${training}"]`).click();
 await page.locator('#dp-detail [data-go="training"]').click();
 await expect(page).toHaveURL(/#training$/);await expect(page.locator('.lock-overlay')).toBeVisible();
});

test('Day dial stays inside narrow screens, plays the day, respects reduced motion and reverses RTL arrows',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await seed(page,'ar');await page.goto('/#modules');
 for(const width of [320,390,820,1440]){
  await page.setViewportSize({width,height:900});
  const outside=await page.locator('.day-pulse,.dp-node,.dp-open').evaluateAll(els=>els.some(el=>{const r=el.getBoundingClientRect();return r.left < -1 || r.right>document.documentElement.clientWidth+1;}));
  expect(outside,`Day dial bounds at ${width}`).toBe(false);
 }
 const first=page.locator('[data-pulse="1"]');await first.focus();await first.press('ArrowLeft');
 await expect(page.locator('[data-pulse="2"]')).toBeFocused();
 expect(await page.locator('.dp-node').first().evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 await page.locator('[data-pulse-play]').click();await expect(page.locator('.day-pulse.playing')).toHaveCount(1);
 await expect(page.locator('[data-pulse="1"]')).toHaveAttribute('aria-pressed','true',{timeout:4000});
 await page.locator('[data-pulse-play]').click();await expect(page.locator('.day-pulse.playing')).toHaveCount(0);
});

test('NEXUS derives live actions from logs, explains them and preserves manual entry',async({page},testInfo)=>{
 await seed(page,'pt',{premium:true,accessToken:'synthetic-interface-only',subscriptionPlan:'complete_annual'});
 await page.route('**/api/access/status',r=>r.fulfill({status:200,json:{premium:true,plan:'complete_annual',email:'interface@example.invalid'}}));
 await page.route('**/api/user/state',r=>r.fulfill({status:200,json:{state:null}}));
 await page.goto('/#app');await expect(page.locator('.nexus-panel')).toBeVisible();
 await expect(page.locator('[data-signal-select]')).toHaveCount(4);
 await expect(page.locator('[data-signal-select="meals"]')).toHaveAttribute('aria-pressed','true');
 await actualCapture(page,testInfo,'nexus');
 await page.locator('.nexus-why summary').click();await expect(page.locator('.nexus-why p')).toContainText('refeições');
 await page.locator('[data-signal-action="meals"]').click();await expect(page.locator('#manual-search')).toBeVisible();
 await page.locator('.modal-wrap [data-close]').first().click();
 await page.locator('[data-signal-select="water"]').click();await page.locator('[data-signal-action="water"]').click();
 await expect(page.locator('.water-tile')).toBeInViewport();
 await page.locator('.water-actions [data-water="250"]').click();
 await expect(page.locator('[data-signal-select="water"] small')).toContainText('250');
 const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('nutripilot_v7')));expect(state.meals).toHaveLength(0);
 await page.locator('[data-signal-select="sleep"]').click();await expect(page.locator('#nexus-focus .nexus-detail p')).toContainText('Nenhuma noite');
 await page.locator('[data-signal-action="sleep"]').click();await expect(page).toHaveURL(/#sleep$/);await expect(page.locator('#sl-bed')).toBeVisible();
 expect((await page.request.post('/api/user/state',{data:{state:{meals:[]}}})).status()).toBe(401);
});

async function authenticatedUI(page,session={}){
 await seed(page,'pt',{premium:true,accessToken:'synthetic-interface-only',subscriptionPlan:'complete_annual',...session});
 await page.route('**/api/access/status',r=>r.fulfill({status:200,json:{premium:true,plan:'complete_annual',email:'interface@example.invalid'}}));
 await page.route('**/api/user/state',r=>r.fulfill({status:200,json:{state:null}}));
}

test('Local commands require explicit water confirmation, support undo and open contextual recipe search',async({page},testInfo)=>{
 await authenticatedUI(page);await page.goto('/#app');await page.locator('.workspace-command').click();
 let input=page.locator('#command-search');await input.fill('bebi 250 ml');await expect(page.locator('[data-command-intent]')).toContainText('250');
 expect(await page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('nutripilot_v7')).water||{}).reduce((a,b)=>a+b,0))).toBe(0);
 await input.press('Enter');await expect(page.locator('.command-confirm')).toBeVisible();await expect(page.locator('[data-command-back]')).toBeFocused();
 await page.locator('[data-command-back]').click();await expect(page.locator('#command-search')).toBeFocused();
 await page.locator('#command-search').fill('bebi 250 ml');await page.locator('#command-search').press('Enter');
 const shot=testInfo.outputPath(`${testInfo.project.name}-local-command.png`);await page.screenshot({path:shot,animations:'disabled'});await testInfo.attach('local-command',{path:shot,contentType:'image/png'});
 await page.locator('[data-command-confirm]').click();await expect(page.locator('.command-confirm')).toHaveCount(0);
 expect(await page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('nutripilot_v7')).water).reduce((a,b)=>a+b,0))).toBe(250);
 await page.locator('.np-undo button').click();expect(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('nutripilot_v7')).water))).toHaveLength(0);
 await page.locator('.workspace-command').click();await page.locator('#command-search').fill('receitas com frango');await page.locator('#command-search').press('Enter');
 await expect(page).toHaveURL(/#recipes$/);await expect(page.locator('#recipe-search')).toHaveValue('frango');
 await page.locator('.workspace-command').click();await page.locator('#command-search').fill('registrar refeição');await page.locator('#command-search').press('Enter');await expect(page.locator('#manual-search')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('.workspace-command')).toBeFocused();
});

test('Meal scenario previews preserve records until explicitly saving the simulated portion',async({page},testInfo)=>{
 await authenticatedUI(page);await page.goto('/#recipes');await page.locator('.recipe-grid [data-recipe-id]').first().click();
 await expect(page.locator('.scenario-panel')).toBeVisible();const base=Number((await page.locator('.recipe-hero-stats b').first().textContent()).replace(/\D/g,''));
 await page.locator('.scenario-panel summary').click();
 await page.locator('#scenario-factor').evaluate(el=>{el.value='1.5';el.dispatchEvent(new Event('input',{bubbles:true}));});
 await expect(page.locator('#scenario-portion')).toContainText('1,50');
 await expect(page.locator('.scenario-row').first()).not.toContainText('Meta 0');
 await expect(page.locator('.scenario-row').first()).toContainText(/Meta [1-9]/);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('nutripilot_v7')).meals)).toHaveLength(0);
 await page.locator('.scenario-panel').scrollIntoViewIfNeeded();const shot=testInfo.outputPath(`${testInfo.project.name}-meal-scenario.png`);await page.screenshot({path:shot,animations:'disabled'});await testInfo.attach('meal-scenario',{path:shot,contentType:'image/png'});
 await page.locator('[data-scenario-add]').click();
 const meals=await page.evaluate(()=>JSON.parse(localStorage.getItem('nutripilot_v7')).meals);expect(meals).toHaveLength(1);expect(meals[0].total.kcal).toBe(Math.round(base*1.5));
});

test('PULSE explores real dated records and compares coverage without inventing missing activity',async({page},testInfo)=>{
 const {today,yesterday}=await page.evaluate(()=>{
   const localKey=date=>new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10);
   const date=new Date();
   const today=localKey(date);
   date.setDate(date.getDate()-1);
   return {today,yesterday:localKey(date)};
 });
 await authenticatedUI(page,{meals:[{id:'historical-test',day:yesterday,title:'Synthetic meal',total:{kcal:400,protein:25,carbs:40,fat:12,fiber:6}}],water:{[today]:500},sleepLog:{[today]:{bed:'23:00',wake:'07:00'}},workoutLog:[{day:yesterday,sessionId:'synthetic-test'}]});
 await page.goto('/#progress');await expect(page.locator('[data-history-day]')).toHaveCount(7);
 await page.locator(`[data-history-day="${today}"]`).click();await expect(page.locator('#history-detail')).toContainText('500 ml');await expect(page.locator('#history-detail')).toContainText('8,0 h');
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('nutripilot_v7')).profile);
 await page.locator(`[data-history-day="${yesterday}"]`).click();await expect(page.locator('#history-detail')).toContainText('1 refeição registrada');await expect(page.locator('#history-detail')).toContainText('Sem registro');
 await page.locator('.history-evidence summary').click();await expect(page.locator('.history-comparison strong').first()).toHaveText('1/7');
 await page.locator('.history-panel').scrollIntoViewIfNeeded();const shot=testInfo.outputPath(`${testInfo.project.name}-pulse-history.png`);await page.screenshot({path:shot,animations:'disabled'});await testInfo.attach('pulse-history',{path:shot,contentType:'image/png'});
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('nutripilot_v7')).profile)).toEqual(before);await expect(page).toHaveURL(/#progress$/);
});

test('Every module subtab remains reachable and renders after the technology expansion',async({page})=>{
 test.setTimeout(120000);page.setDefaultTimeout(8000);await authenticatedUI(page);const errors=[];page.on('pageerror',e=>errors.push(e.message));let visited=0;
 for(const [id,route] of [['nutrition','program'],['recipes','recipes'],['training','training'],['menopause','menopause'],['nutrients','nutrients'],['supplements','supplements'],['sleep','sleep']]){
  await page.goto(`/#${route}`);await expect(page.locator('.mobile-app.quantum-workspace')).toHaveAttribute('data-workspace',id);await expect(page.locator(`.bottom-nav [data-app-tab^="${id}:"]:visible`).first()).toBeVisible();await expect(page.locator('.error-state')).toHaveCount(0);
  let keys;
  const more=page.locator(`.bottom-nav [data-app-more="${id}"]`);
  if(await more.isVisible()){await more.click();keys=await page.locator('.modal-wrap [data-app-tab]').evaluateAll(els=>els.map(e=>e.dataset.appTab));await page.locator('.modal-wrap [data-close]').first().click();}
  else keys=await page.locator('.bottom-nav [data-app-tab]:visible').evaluateAll(els=>els.map(e=>e.dataset.appTab));
  for(const key of keys){
   const direct=page.locator(`.bottom-nav [data-app-tab="${key}"]:visible`);
   if(await direct.count())await direct.click();else{await page.locator(`.bottom-nav [data-app-more="${id}"]`).click();await page.locator(`.modal-wrap [data-app-tab="${key}"]`).click();}
   await expect(page.locator('.error-state')).toHaveCount(0);await expect(page.locator('#app .screen')).not.toBeEmpty();
   const outside=await page.locator('#app .mobile-app,#app .screen,#app .app-head').evaluateAll(els=>els.some(el=>{const r=el.getBoundingClientRect();return r.left < -1 || r.right > document.documentElement.clientWidth+1;}));expect(outside,key).toBe(false);visited++;
  }
 }
 expect(visited).toBeGreaterThanOrEqual(37);expect(errors).toEqual([]);expect(await page.evaluate(()=>window.__npErrors || [])).toEqual([]);
});

test('Recipe sheets retain their close control, contain keyboard focus and return to the opener',async({page},testInfo)=>{
 await authenticatedUI(page);await page.goto('/#recipes');const opener=page.locator('.recipe-grid [data-recipe-id]').first();await opener.click();
 const close=page.locator('.modal-wrap .sheet-head [data-close]').first();await expect(close).toBeFocused();
 await page.keyboard.press('Shift+Tab');await expect(page.locator('.modal-wrap :focus')).toHaveCount(1);await page.keyboard.press('Tab');await expect(close).toBeFocused();
 await page.locator('[data-servings="1"]').click();await expect(page.locator('[data-servings="1"]')).toBeFocused();
 await page.locator('.scenario-panel summary').click();await page.locator('.modal-wrap .sheet').evaluate(el=>{el.scrollTop=el.scrollHeight;});
 await expect(close).toBeInViewport();const closeBounds=await close.boundingBox();expect(closeBounds.y).toBeGreaterThanOrEqual(0);
 const shot=testInfo.outputPath(`${testInfo.project.name}-recipe-sheet-final.png`);await page.screenshot({path:shot,animations:'disabled'});await testInfo.attach('recipe-sheet-final',{path:shot,contentType:'image/png'});
 await page.keyboard.press('Escape');await expect(page.locator('.modal-wrap')).toHaveCount(0);await expect(opener).toBeFocused();
 await page.goto('/#app');const menu=page.locator('[data-drawer]').first();await menu.click();await expect(page.locator('.drawer-wrap [data-drawer-close]')).toBeFocused();
 await page.keyboard.press('Shift+Tab');await expect(page.locator('.drawer-wrap :focus')).toHaveCount(1);await page.keyboard.press('Escape');await expect(page.locator('.drawer-wrap')).toHaveCount(0);await expect(menu).toBeFocused();
});

test('Paused services explain availability, preserve a coach draft and keep local tools accessible',async({page},testInfo)=>{
 await authenticatedUI(page);let providerRequests=0;page.on('request',r=>{if(/\/api\/(coach|compose|fridge|restaurant|smart-swap)$/.test(new URL(r.url()).pathname))providerRequests++;});
 await page.goto('/#coach');await expect(page.locator('.provider-availability')).toBeVisible();await expect(page.locator('[data-coach-send]')).toBeDisabled();
 await page.locator('#coach-input').fill('Rascunho local de teste');await page.locator('[data-coach-mode="training"]').click();await expect(page.locator('#coach-input')).toHaveValue('Rascunho local de teste');
 const shot=testInfo.outputPath(`${testInfo.project.name}-local-tools-final.png`);await page.screenshot({path:shot,animations:'disabled'});await testInfo.attach('local-tools-final',{path:shot,contentType:'image/png'});
 await page.locator('.provider-availability [data-open-command]').click();await page.keyboard.press('Escape');await expect(page.locator('.provider-availability [data-open-command]')).toBeFocused();
 await expect.poll(()=>page.evaluate(()=>Boolean(history.state?.npOverlay))).toBe(false);
 await page.goto('/#planner');await expect(page.locator('.provider-availability')).toBeVisible();await expect(page.locator('[data-compose]')).toBeDisabled();
 await page.locator('.provider-availability [data-go="recipes"]').click();await expect(page.locator('#recipe-grid')).not.toBeEmpty();expect(providerRequests).toBe(0);
});

test('Live window resizing preserves a draft, open recipe and keyboard return path',async({page},testInfo)=>{
 await authenticatedUI(page);const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:390,height:844});await page.goto('/#coach');
 await page.locator('#coach-input').fill('Rascunho preservado ao redimensionar');
 for(const viewport of [{width:820,height:720},{width:844,height:390},{width:390,height:600}]){
  await page.setViewportSize(viewport);await expect(page.locator('#coach-input')).toHaveValue('Rascunho preservado ao redimensionar');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
 await page.goto('/#recipes');const opener=page.locator('.recipe-grid [data-recipe-id]').first();await opener.click();
 for(const viewport of [{width:820,height:720},{width:844,height:390},{width:390,height:600}]){
  await page.setViewportSize(viewport);const close=page.locator('.modal-wrap .sheet-head [data-close]').first();
  await expect(close).toBeInViewport();await expect(page.locator('.modal-wrap')).toHaveCount(1);
  const bounds=await page.locator('.modal-wrap .sheet').boundingBox();expect(bounds.x).toBeGreaterThanOrEqual(-1);expect(bounds.x+bounds.width).toBeLessThanOrEqual(viewport.width+1);
  await testInfo.attach(`resized-${viewport.width}x${viewport.height}`,{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
 }
 await page.keyboard.press('Escape');await expect(opener).toBeFocused();expect(errors).toEqual([]);
});

test('Asymmetric iOS safe regions keep navigation and modal controls reachable after resizing',async({page})=>{
 await authenticatedUI(page);await page.goto('/#recipes');
 for(const [viewport,insets] of [[{width:466,height:678},{left:0,right:64,top:0,bottom:24}],[{width:820,height:720},{left:30,right:0,top:24,bottom:24}],[{width:1200,height:820},{left:30,right:64,top:24,bottom:24}]]){
  await page.setViewportSize(viewport);await page.evaluate(insets=>{document.documentElement.classList.add('cap-ios');for(const [side,value]of Object.entries(insets))document.documentElement.style.setProperty(`--safe-area-inset-${side}`,`${value}px`);},insets);
  for(const locator of [page.locator('.app-head-row'),page.locator('.bottom-nav')]){
   const b=await locator.boundingBox();expect(b.x).toBeGreaterThanOrEqual(insets.left-1);expect(b.x+b.width).toBeLessThanOrEqual(viewport.width-insets.right+1);
  }
  const opener=page.locator('.recipe-grid [data-recipe-id]').first();await page.locator('#recipe-search').focus();await opener.click();const close=page.locator('.modal-wrap .sheet-head [data-close]').first();await expect(close).toBeInViewport();const b=await close.boundingBox();expect(b.x+b.width).toBeLessThanOrEqual(viewport.width-insets.right+1);expect(b.y).toBeGreaterThanOrEqual(insets.top-1);await page.keyboard.press('Escape');await expect(opener).toBeFocused();
 }
});

test('Drawer stats keep full height and Training preview opens live animated demos', async ({ page }) => {
  await seed(page); await page.goto('/#app');
  await page.locator('[data-drawer]').first().click();
  const stats = page.locator('.drawer-stats');
  await expect(stats).toBeVisible();
  const clip = await stats.evaluate(el => el.scrollHeight - el.clientHeight);
  expect(clip, 'drawer stats are not clipped').toBeLessThanOrEqual(2);
  await page.keyboard.press('Escape');
  await page.goto('/#training');
  const tiles = page.locator('.demo-tile');
  await expect(tiles.first()).toBeVisible();
  expect(await tiles.count()).toBeGreaterThanOrEqual(6);
  await expect(page.locator('.demo-tile .move-svg').first()).toBeVisible();
  await tiles.first().click();
  await expect(page.locator('.modal-wrap .ex-demo .move-svg')).toBeVisible();
  expect(await page.evaluate(() => window.__npErrors || [])).toEqual([]);
});

test('In the iPhone app Plans shows only the real store subscription, with store prices and no builder', async ({ page }) => {
  await page.addInitScript(() => {
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {} };
    window.NutriPilotNative = { currency: 'BRL', purchase: async () => ({}), restore: async () => ({}), trialDays: 0,
      products: { np_complete_monthly: { price: 49.9 }, np_complete_annual: { price: 299.9 } } };
  });
  await seed(page); await page.goto('/#plans');
  await expect(page.locator('.holo-plan')).toBeVisible();
  await expect(page.locator('.plans-tabs, [data-plans-tab], [data-build-mod], .price-table')).toHaveCount(0);
  await expect(page.locator('.hp-price')).toContainText('49,90');
  await page.locator('[data-period="annual"]').first().click();
  await expect(page.locator('.hp-price')).toContainText('299,90');
  await expect(page.locator('[data-restore]').first()).toBeVisible();
  await expect(page.locator('.legal-links a[href^="/terms"]')).toHaveCount(1);
  expect(await page.evaluate(() => window.__npErrors || [])).toEqual([]);
});


test('Weight goal takes fast increments and saves a typed gain target without replacing the controls', async ({ page }) => {
  await seed(page, 'pt', { profile: { name: 'Goal Test', age: 35, height: 170, weight: 70.2, target: 70.2, goal: 'maintain', sex: 'other', goalSet: true } });
  await page.goto('/#goal');
  // Wait for the start-up requests: a late first render must not replace the controls mid-tap.
  await page.waitForLoadState('networkidle');
  const target = page.locator('#goal-target');
  await target.fill('73.2');
  const plus = page.locator('[data-goal-step="target:0.5"]');
  await plus.click(); await plus.click();
  await expect(target).toHaveValue('74.2');
  await expect(page.locator('#goal-range')).toHaveValue('74.2');
  expect(await plus.evaluate(el => getComputedStyle(el).touchAction)).toBe('manipulation');
  await target.fill('251');
  await expect(page.locator('[data-goal-save]')).toBeDisabled();
  await target.fill('74.3');
  await page.locator('[data-goal-save]').click();
  await expect(page).toHaveURL(/#progress$/);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('nutripilot_v7')).profile);
  expect(saved).toMatchObject({ weight: 70.2, target: 74.3, goal: 'gain' });
});

test('The iOS wrapper disables gesture zoom while display settings persist across a reload', async ({ page }) => {
  await seed(page);
  await page.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {} }; });
  await page.goto('/#settings');
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /maximum-scale=1/);
  await page.locator('[data-display-scale]').selectOption('115');
  expect(await page.evaluate(() => getComputedStyle(document.body).zoom)).toBe('1.15');
  await page.reload();
  await expect(page.locator('[data-display-scale]')).toHaveValue('115');
  await page.locator('[data-display-scale]').selectOption('100');
  expect(await page.evaluate(() => getComputedStyle(document.body).zoom)).toBe('1');
});

test('Apps opens the entire ecosystem even on the menopause track and loads both new photos', async ({ page }) => {
  await seed(page, 'pt', { profile: { name:'Photo Test', age: 45, height: 165, weight: 66, target: 66, goal: 'maintain', track: 'menopause' } });
  await page.goto('/#modules');
  const cta = page.locator('.discovery-actions [data-scroll="discovery-library"]');
  await expect(cta).toContainText('Descubra o ecossistema de saúde');
  await cta.click();
  await expect(page).toHaveURL(/#modules$/);
  for (const id of ['nutrients','supplements']) {
    const photo = page.locator(`.discovery-library .app-icon[data-go="${id}"] img`);
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toHaveAttribute('src', id === 'nutrients' ? '/artwork/nutrients.webp?v=2' : '/artwork/supplements.webp');
    await expect.poll(() => photo.evaluate(el => el.complete && el.naturalWidth === 600)).toBe(true);
  }
});

test('Home previews nine connected modules with their own content and actions', async ({ page }) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await seed(page);
  await page.goto('/#app');
  await page.locator('.mx-preview-options').evaluate((node) => { node.dataset.retained = 'true'; });
  for (const id of ['nutrition','training','sleep','recipes','scanner','menopause','nutrients','supplements','coach']) {
    await page.locator(`[data-mission-focus="${id}"]`).click();
    const panel = page.locator('#mission-preview');
    await expect(panel).toHaveAttribute('data-preview-module', id);
    await expect(panel.locator('.mx-meals button,.mt-list li,.mx-preview-details li').first()).toBeVisible();
    await expect(panel.locator('button.btn')).toHaveAttribute('data-go', id === 'nutrition' ? 'program' : id);
  }
  await expect(page.locator('.mx-preview-options')).toHaveAttribute('data-retained', 'true');
  const card = page.locator('.mx-preview-options [data-mission-focus="nutrients"]');
  await expect(card.locator('.mg-copy b')).toBeVisible();
  await expect(card.locator('.mg-copy small')).toBeVisible();
  expect(await card.locator('.mg-copy').evaluate((copy) =>
    copy.querySelector('small').getBoundingClientRect().top >= copy.querySelector('b').getBoundingClientRect().bottom
  )).toBe(true);
});

test('A muscle quiz continues without a deadline and asks about real home equipment', async ({ page }) => {
  await seed(page, 'fr', {
    basicsFilled: { name: true, age: true, height: true, weight: true },
    profile: { name: 'Quiz Test', age: 32, height: 173, weight: 69, target: 69, goal: 'maintain', sex: 'male' },
  });
  await page.goto('/#app');
  await page.locator('[data-track="muscle"]').click();
  const answer = async value => {
    await page.locator(`[data-ob-value="${value}"]`).click();
    await page.locator('[data-ob-next]').click();
  };
  await expect(page.locator('.question h1')).toHaveText('Vous êtes…');
  await expect(page.locator('[data-ob-back]')).toBeHidden();
  await answer('male');
  await page.locator('#ob-field').fill('73');
  await page.locator('[data-ob-next]').click();
  await page.locator('[data-ob-skip]').click();
  await expect(page.locator('.question h1')).toHaveText('À quoi ressemble votre semaine ?');
  await answer('1.375');
  await answer('home');
  await expect(page.locator('.question h1')).toHaveText('Avez-vous des haltères chez vous ?');
  await answer('none');
  await answer('beginner');
  await answer('2');
  await expect(page.locator('.question h1')).toHaveText('Quelle zone voulez-vous développer en priorité ?');
});

for (const [track, answers, expected] of [
  ['lose', ['male', '65', 'skip', '1.375'], 'À quel rythme voulez-vous avancer ?'],
  ['menopause', ['female', 'peri', '1.375', 'none'], 'Qu’est-ce qui vous gêne le plus en ce moment ?'],
  ['eat', ['other', '1.375', 'none'], 'Qu’aimeriez-vous améliorer en premier ?'],
]) {
  test(`The ${track} quiz uses the chosen objective and asks its relevant follow-up`, async ({ page }) => {
    await seed(page, 'fr', { basicsFilled: { name: true, age: true, height: true, weight: true } });
    await page.goto('/#app');
    await page.locator(`[data-track="${track}"]`).click();
    await expect(page.locator('.question h1')).toHaveText('Vous êtes…');
    for (const answer of answers) {
      if (answer === 'skip') {
        await page.locator('[data-ob-skip]').click();
        continue;
      }
      if (answer === '65') await page.locator('#ob-field').fill(answer);
      else await page.locator(`[data-ob-value="${answer}"]`).click();
      await page.locator('[data-ob-next]').click();
    }
    await expect(page.locator('.question h1')).toHaveText(expected);
  });
}

test('New users choose one objective and the detailed quiz reuses it', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('nutripilot_v7', JSON.stringify({ lang:'fr', helloSeen:true })));
  await page.goto('/#basics');
  await page.locator('#b-name').fill('Camille');
  await page.locator('#b-age').fill('42');
  await page.locator('#b-objective').selectOption('gain');
  await page.locator('#b-weight').fill('70');
  await page.locator('#b-height').fill('172');
  await page.locator('[data-basics-ok]').click();
  await expect(page).toHaveURL(/#onboarding$/);
  await expect(page.locator('.question h1')).toHaveText('Vous êtes…');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('nutripilot_v7')));
  expect(saved.profile).toMatchObject({ name:'Camille', goal:'gain', track:'muscle' });
  expect(saved.basicsFilled.goal).toBe(true);
});

test('Day appearance remains across routes and reload and restores the original dark palette', async ({page}) => {
  await seed(page, 'pt');
  await page.goto('/#app');
  const html=page.locator('html');
  await expect(html).toHaveAttribute('data-appearance','night');
  const background=await page.locator('body').evaluate(body=>getComputedStyle(body).backgroundColor);
  const controls=page.locator('.app-head .appearance-controls');
  await expect(controls.locator('[data-go="lang"]')).toBeVisible();
  const toggle=controls.locator('[data-toggle-appearance]');
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  const header = await controls.boundingBox();
  expect(header.x + header.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  const top = await page.locator('.app-head').evaluate(el => {
    document.documentElement.classList.add('cap-ios');
    document.documentElement.style.setProperty('--safe-area-inset-top', '12px');
    const inset = getComputedStyle(document.body, '::before');
    return { y: el.getBoundingClientRect().top, height: inset.height, color: inset.backgroundColor, opacity: inset.opacity, header: getComputedStyle(el).backgroundColor };
  });
  expect(top).toEqual({ y: 12, height: '12px', color: top.header, opacity: '1', header: 'rgb(203, 214, 226)' });

  const initialViewport = page.viewportSize();
  for (const [width,scale] of [[320,'1'],[390,'1.3'],[320,'1.3']]) {
    await page.setViewportSize({width,height:initialViewport.height});
    await html.evaluate((el,value)=>el.style.setProperty('--np-display-scale',value),scale);
    const clipped = await page.locator('.mx-head .app-head-row > *, .nx-node, .mission-intro h1, .mission-launch button').evaluateAll(elements =>
      elements.flatMap(el => {
        const box = el.getBoundingClientRect();
        const parent = el.closest('.nexus, .app-head, .mission-intro').getBoundingClientRect();
        if (box.left >= parent.left - 1 && box.right <= parent.right + 1) return [];
        return [{ className: el.className, text: el.textContent.trim(), left: box.left, right: box.right, parentLeft: parent.left, parentRight: parent.right }];
      }));
    expect(clipped, `Day layout at ${width}px and scale ${scale}`).toEqual([]);
  }
  await html.evaluate(el=>el.style.removeProperty('--np-display-scale'));
  await page.setViewportSize(initialViewport);
  await expect(html).toHaveAttribute('data-appearance','day');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#CBD6E2');
  await page.goto('/#app');
  await expect(page.locator('#mission-preview')).toBeVisible();
  expect(await page.locator('body').evaluate(body=>getComputedStyle(body).backgroundColor)).not.toBe(background);
  await page.reload();
  await expect(html).toHaveAttribute('data-appearance','day');
  await page.goto('/#settings');
  await page.locator('select[data-appearance]').selectOption('night');
  await expect(html).toHaveAttribute('data-appearance','night');
  expect(await page.locator('body').evaluate(body=>getComputedStyle(body).backgroundColor)).toBe(background);
});

async function runAssessment(page, answers = {}) {
  await page.locator('[data-as-next]').click(); // intro
  for (let guard = 0; guard < 60; guard++) {
    if (await page.locator('[data-as-finish]').count()) return;
    const q = page.locator('[data-as-step]');
    await expect(q).toHaveCount(1);
    const id = await q.getAttribute('data-as-step');
    const want = answers[id];
    if (await page.locator('#as-kg').count()) {
      if (want && want.kg) { await page.locator('#as-kg').fill(String(want.kg)); await page.locator('#as-reps').fill(String(want.reps)); await page.locator('[data-as-next]').click(); }
      else await page.locator('[data-as-skip]').click();
    } else if (await page.locator('[data-as-m]').count()) {
      const picks = want || [(await page.locator('[data-as-m="none"]').count()) ? 'none' : await page.locator('[data-as-m]').first().getAttribute('data-as-m')];
      for (const v of picks) await page.locator(`[data-as-m="${v}"]`).click();
      await page.locator('[data-as-next]').click();
    } else {
      const preselected = page.locator('[data-as-v].selected');
      const option = want ? page.locator(`[data-as-v="${want}"]`) : (await preselected.count()) ? preselected.first() : page.locator('[data-as-v]').first();
      await option.click();
    }
    // Never two screens drawn on top of each other.
    await expect(page.locator('.onboard.assess')).toHaveCount(1);
  }
  throw new Error('assessment did not finish');
}

test('Personalised assessment reuses the first questionnaire, adjusts the plan and saves the anamnesis', async ({ page }) => {
  test.setTimeout(90000);
  // UI-only scenario: the identity response is simulated, as in the workspace test.
  await seed(page, 'pt', { premium: true, accessToken: 'synthetic-interface-only', subscriptionPlan: 'complete_annual', profile: { name: 'Browser Test', age: 35, height: 178, weight: 84, target: 78, goal: 'lose', sex: 'male', activity: 1.55, mealsPerDay: 3, dailyKcal: 2100, protein: 150, allergies: 'lactose', cooking: '15-30 min', budget: 'standard', trainPlace: 'gym', trainLevel: 'advanced', trainDays: 3, sessionLength: 45, goalSet: true } });
  await page.route('**/api/access/status', r => r.fulfill({ status: 200, json: { premium: true, plan: 'complete_annual', email: 'interface@example.invalid' } }));
  await page.route('**/api/user/state', r => r.fulfill({ status: 200, json: { state: null } }));
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#training');
  await expect(page.locator('[data-assess="training"]')).toContainText('Crie sua avaliação personalizada');
  await expect(page.locator('[data-assess="training"]')).not.toContainText('min');
  await page.locator('[data-assess="training"]').click();
  await expect(page.locator('.assess-intro')).toContainText('perguntas');
  const parq = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`parq${i}`, 'no']));
  await runAssessment(page, { ...parq, limits: ['knee'], bench: { kg: 80, reps: 8 }, rir: '1-2' });
  await expect(page.locator('.assess-changes')).toContainText('72,5 kg');
  const training = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('nutripilot_v7')); const program = s.customPrograms.find((x) => x.id === s.workoutProgram); return { loads: s.startLoads, days: s.trainingWeekdays, saved: s.anamnesis.training, ex: program.sessions.flatMap((x) => x.ex.map((e) => e[0])) }; });
  expect(training.loads.bench).toBe(72.5);
  expect(training.days).toEqual([1, 3, 5]);
  expect(training.saved.fromMain).toEqual(expect.arrayContaining(['days', 'time', 'equip']));
  expect(training.saved.a.parq0).toBe('no');
  expect(training.saved.a.limits).toEqual(['knee']);
  expect(training.ex.some((id) => ['lunge', 'split-squat', 'step-up', 'leg-ext'].includes(id))).toBe(false);
  await page.locator('[data-as-finish]').click();
  await expect(page).toHaveURL(/#training$/);
  await page.locator('[data-assess-review="training"]').click();
  await expect(page.locator('.assess-answers li')).not.toHaveCount(0);
  await page.goto('/#program');
  await page.locator('[data-assess="nutrition"]').click();
  // Allergies, budget and cooking time come from the first questionnaire and are never asked again.
  await runAssessment(page, { dislikes: ['mushrooms'], loves: ['chicken'], dinner: '19:30', eatOut: '3', water: 'low', skill: 'beginner', batch: 'batch', lunchbox: 'daily' });
  await expect(page.locator('.assess-changes')).toContainText('19:30');
  const nutrition = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('nutripilot_v7')); const meals = s.weekPlan.flatMap((d) => d.meals); return { allergies: s.profile.allergies, out: meals.filter((m) => m.restaurant).length, water: s.waterGoal, mushrooms: meals.some((m) => (m.ingredients || []).some((i) => i.name === 'Champignons')), asked: Object.keys(s.anamnesis.nutrition.a) }; });
  expect(nutrition.allergies).toBe('lactose');
  expect(nutrition.out).toBe(3);
  expect(nutrition.water).toBe(3000);
  expect(nutrition.mushrooms).toBe(false);
  expect(nutrition.asked).not.toContain('allergies');
  await page.goto('/#profile');
  await expect(page.locator('.pf-anamnesis [data-assess-review]')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('Sleep, menopause, supplements and vitamins anamneses save answers, adjust their space and stay editable', async ({ page }) => {
  test.setTimeout(120000);
  await seed(page, 'pt', { premium: true, accessToken: 'synthetic-interface-only', subscriptionPlan: 'complete_annual', profile: { name: 'Browser Test', age: 47, height: 165, weight: 72, target: 66, goal: 'lose', sex: 'female', activity: 1.4, mealsPerDay: 3, dailyKcal: 1700, protein: 110, goalSet: true } });
  await page.route('**/api/access/status', r => r.fulfill({ status: 200, json: { premium: true, plan: 'complete_annual', email: 'interface@example.invalid' } }));
  await page.route('**/api/user/state', r => r.fulfill({ status: 200, json: { state: null } }));
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const flows = [
    ['sleep', '#sleep', { bed: '23:30', wake: '06:30', caffeine: 'late', screens: 'daily', snore: 'yes', disturb: ['thoughts'] }],
    ['menopause', '#menopause', { stage: 'irregular' }],
    ['supplements', '#supplements', { pregnant: 'no' }],
    ['nutrients', '#nutrients', {}],
  ];
  for (const [mod, route, answers] of flows) {
    await page.goto('/' + route);
    const card = page.locator(`[data-assess="${mod}"]`).first();
    await expect(card, mod).toBeVisible();
    await card.click();
    await runAssessment(page, answers);
    await expect(page.locator('.assess-changes li').first(), mod).toBeVisible();
    // Nothing overlaps on the summary: every change line sits inside the screen.
    const clipped = await page.locator('.assess-changes li').evaluateAll(els => els.some(el => { const r = el.getBoundingClientRect(); return r.left < -1 || r.right > document.documentElement.clientWidth + 1; }));
    expect(clipped, mod).toBe(false);
    await page.locator('[data-as-finish]').click();
    const saved = await page.evaluate((m) => JSON.parse(localStorage.getItem('nutripilot_v7')).anamnesis?.[m], mod);
    expect(saved?.a, mod).toBeTruthy();
    await expect(page.locator(`[data-assess-review="${mod}"]`).first(), mod).toBeVisible();
  }
  const sleep = await page.evaluate(() => JSON.parse(localStorage.getItem('nutripilot_v7')).sleepPrefs);
  expect(sleep.bed).toBe('23:30');
  await page.goto('/#profile');
  await expect(page.locator('.pf-anamnesis [data-assess-review]')).toHaveCount(4);
  await expect(page.locator('.pf-anamnesis [data-assess]')).toHaveCount(2);
  // Review and update: the saved answers come back preselected.
  await page.locator('.pf-anamnesis [data-assess-review="sleep"]').click();
  await expect(page.locator('.assess-answers li')).not.toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Discover button scrolls to the apps, and signing out removes the e-mail everywhere', async ({ page }) => {
  await seed(page, 'pt', { premium: true, accessToken: 'synthetic-interface-only', subscriptionPlan: 'complete_annual', accountEmail: 'pessoa@example.invalid', accountToken: 'synthetic-account', premiumEmail: 'pessoa@example.invalid' });
  await page.route('**/api/access/status', r => r.fulfill({ status: 200, json: { premium: true, plan: 'complete_annual', email: 'pessoa@example.invalid' } }));
  await page.route('**/api/user/state', r => r.fulfill({ status: 200, json: { state: null } }));
  await page.route('**/api/config', async r => { const res = await r.fetch(); const json = await res.json(); json.supportEmail = 'pessoal@hotmail.invalid'; await r.fulfill({ response: res, json }); });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#modules');
  const library = page.locator('#discovery-library');
  await expect(library).toBeAttached();
  const before = await library.evaluate(el => el.getBoundingClientRect().top);
  expect(before).toBeGreaterThan(await page.evaluate(() => innerHeight));
  await page.locator('[data-scroll="discovery-library"]').click();
  await expect.poll(async () => library.evaluate(el => el.getBoundingClientRect().top), { timeout: 4000 }).toBeLessThan(260);
  await expect(page).toHaveURL(/#modules$/);
  // The menu shows the signed-in account, never the support address.
  await page.locator('[data-drawer]').first().click();
  await expect(page.locator('.drawer-account')).toContainText('pessoa@example.invalid');
  await expect(page.locator('.drawer-wrap')).not.toContainText('hotmail');
  await page.locator('.drawer-account [data-logout]').click();
  await expect(page.locator('.drawer-wrap')).toHaveCount(0);
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('nutripilot_v7')));
  expect([s.premium, s.accessToken, s.accountToken, s.accountEmail, s.premiumEmail]).toEqual([false, '', '', '', '']);
  await page.locator('[data-drawer]').first().click();
  await expect(page.locator('.drawer-account')).not.toContainText('pessoa@example.invalid');
  await page.locator('.drawer-account [data-signin="email"]').click();
  await expect(page.locator('#acc-email')).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe('Store account linking', () => {
  // WebKit sends a service worker's requests outside Playwright routing: block it so the synthetic answers apply.
  test.use({ serviceWorkers: 'block' });
test('In the iPhone app, linking an e-mail keeps the App Store subscription and links it to the account', async ({ page }) => {
  await page.addInitScript(() => {
    window.__rc = { id: '$RCAnonymousID:0123456789abcdef0123456789abcdef', calls: [] };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { Purchases: {
      configure: async () => {}, getProducts: async () => ({ products: [] }), addCustomerInfoUpdateListener: () => {},
      logIn: async ({ appUserID }) => { window.__rc.calls.push('logIn'); window.__rc.id = appUserID; return {}; },
      logOut: async () => { window.__rc.calls.push('logOut'); window.__rc.id = '$RCAnonymousID:ffffffffffffffffffffffffffffffff'; return {}; },
      restorePurchases: async () => { window.__rc.calls.push('restore'); return {}; },
      getAppUserID: async () => ({ appUserID: window.__rc.id }),
    } } };
  });
  await seed(page, 'pt', { premium: true, accessToken: 'synthetic-device', subscriptionPlan: 'complete_annual' });
  await page.route('**/api/config', async r => { const res = await r.fetch(); const json = await res.json(); json.revenuecat = { ios: 'appl_synthetic' }; await r.fulfill({ response: res, json }); });
  await page.route('**/api/user/state', r => r.fulfill({ status: 200, json: { state: null } }));
  await page.route('**/api/access/status', r => r.fulfill({ status: 200, json: { premium: true, plan: 'complete_annual' } }));
  await page.route('**/api/access/request', r => r.fulfill({ status: 200, json: { ok: true } }));
  await page.route('**/api/access/verify', r => r.fulfill({ status: 200, json: { ok: true, premium: false, token: 'synthetic-account' } }));
  await page.route('**/api/iap/verify', async r => { const auth = r.request().headers().authorization || ''; await r.fulfill({ status: 200, json: auth.includes('synthetic-account') ? { ok: true, premium: true, email: 'pessoa@example.invalid', plan: 'complete_annual', token: 'synthetic-linked' } : { ok: true, premium: true, device: true, token: 'synthetic-device' } }); });
  await page.goto('/#settings');
  // The store connection finishes at start-up (it may refresh the screen once).
  await page.waitForFunction(() => window.NutriPilotNative && window.NutriPilotNative.purchase);
  await page.waitForLoadState('networkidle');
  await page.locator('[data-drawer]').first().click();
  await page.locator('.drawer-account [data-signin="email"]').click();
  await page.locator('#acc-email').fill('pessoa@example.invalid');
  await page.locator('[data-acc-send]').click();
  await page.locator('#acc-code').fill('123456');
  await page.locator('[data-acc-verify]').click();
  await expect.poll(async () => (await page.evaluate(() => JSON.parse(localStorage.getItem('nutripilot_v7')))).accessToken).toBe('synthetic-linked');
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('nutripilot_v7')));
  expect(s.premium).toBe(true);
  expect(s.premiumEmail).toBe('pessoa@example.invalid');
  // Signing out also resets the store identity on the phone.
  await page.goto('/#settings');
  await page.locator('.screen [data-logout]').click();
  expect(await page.evaluate(() => window.__rc.calls)).toContain('logOut');
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('nutripilot_v7')));
  expect([after.premium, after.accessToken, after.accountEmail]).toEqual([false, '', '']);
});
});
