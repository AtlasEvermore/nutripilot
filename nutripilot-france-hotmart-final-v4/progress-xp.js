// Progress is cumulative even when someone corrects a journal entry or syncs from an older device.
export const XP = Object.freeze({ meal: 10, workout: 40, calories: 25, sleep: 10, streak: 150, mission: 15 });

export function mergeXpLedgers(...sources) {
  const merged = {};
  for (const source of sources) {
    if (!source || typeof source !== 'object') continue;
    for (const [day, awards] of Object.entries(source)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !awards || typeof awards !== 'object') continue;
      for (const [rule, amount] of Object.entries(awards)) {
        const unit = rule.startsWith('mission:') ? XP.mission : rule !== 'mission' && Object.hasOwn(XP, rule) ? XP[rule] : 0;
        if (!unit || !Number.isSafeInteger(amount) || amount <= 0 || amount % unit) continue;
        if (rule.startsWith('mission:') && (!/^mission:(add|water|planner|training|menopause|checkin)$/.test(rule) || amount !== unit)) continue;
        const earned = merged[day] ||= {};
        earned[rule] = Math.max(earned[rule] || 0, amount);
      }
    }
  }
  return merged;
}

export function collectXp(ledger, { meals, workouts, sleep, missions, goal, today, nextDay }) {
  const earned = {};
  const counts = new Map();
  const validDay = day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) && day <= today;
  function add(day, rule, amount) {
    if (!validDay(day)) return;
    const item = earned[day] ||= {};
    item[rule] = (item[rule] || 0) + amount;
  }
  for (const meal of meals || []) {
    if (!validDay(meal?.day)) continue;
    const day = counts.get(meal.day) || { meals: 0, kcal: 0 };
    day.meals += 1;
    const kcal = Number(meal.total?.kcal);
    if (Number.isFinite(kcal) && kcal > 0) day.kcal += kcal;
    counts.set(meal.day, day);
  }
  let run = 0;
  let previous;
  for (const day of [...counts.keys()].sort()) {
    const { meals: count, kcal } = counts.get(day);
    add(day, 'meal', Math.min(count, 6) * XP.meal);
    if (goal > 0 && kcal > 0 && Math.abs(kcal - goal) <= goal * 0.1) add(day, 'calories', XP.calories);
    run = previous && nextDay(previous) === day ? run + 1 : 1;
    if (run % 7 === 0) add(day, 'streak', XP.streak);
    previous = day;
  }
  const registrations = new Set();
  for (const workout of workouts || []) {
    if (!validDay(workout?.day)) continue;
    const key = workout.at ? JSON.stringify([workout.day, workout.at, workout.programId, workout.sessionId]) : null;
    if (key && registrations.has(key)) continue;
    if (key) registrations.add(key);
    add(workout.day, 'workout', XP.workout);
  }
  for (const day of sleep || []) add(day, 'sleep', XP.sleep);
  for (const mission of new Set(missions)) add(today, `mission:${mission}`, XP.mission);
  return mergeXpLedgers(ledger, earned);
}

const BADGE_IDS = new Set([
  'first-meal', 'streak-3', 'streak-7', 'streak-30', 'scans-5', 'plan-7', 'water-7',
  'first-workout', 'workouts-10', 'workouts-50', 'weight-loss-1', 'weight-loss-5', 'favorites-3', 'meals-50',
]);

export function mergeEarnedBadges(...sources) {
  return [...new Set(sources.flatMap(source => Array.isArray(source) ? source.filter(id => BADGE_IDS.has(id)) : []))];
}

export function keepEarnedProgress(previous, next) {
  const merged = { ...next };
  if (previous?.xpLedger || next.xpLedger) merged.xpLedger = mergeXpLedgers(previous?.xpLedger, next.xpLedger);
  if (previous?.achievements || next.achievements) merged.achievements = mergeEarnedBadges(previous?.achievements, next.achievements);
  return merged;
}
