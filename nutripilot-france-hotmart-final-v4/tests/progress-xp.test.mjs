import test from 'node:test';
import assert from 'node:assert/strict';
import { XP, collectXp, keepEarnedProgress } from '../progress-xp.js';

const today = '2026-11-30';
const days = Array.from({ length: 7 }, (_, i) => `2026-11-${24 + i}`);
const nextDay = date => {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
const values = { meals: [], workouts: [], sleep: [], missions: [], goal: 2000, today, nextDay };

test('Daily XP deduplicates a workout and completed missions and awards a seven-day streak', () => {
  const workout = { day: today, at: today + 'T12:00:00Z', programId:'p', sessionId:'one' };
  const ledger = collectXp({}, {
    ...values,
    meals: [...days.map(day => ({ day, total: { kcal: 2000 } })), { day:'2026-12-01' }],
    workouts: [workout, workout, { ...workout, sessionId:'two' }],
    sleep: [today],
    missions: ['add', 'add', 'water'],
  });
  assert.equal(Object.keys(ledger).length, 7);
  assert.deepEqual(ledger[today], {
    meal: XP.meal, workout: 2 * XP.workout, calories: XP.calories, sleep: XP.sleep,
    streak: XP.streak, 'mission:add': XP.mission, 'mission:water': XP.mission,
  });
});

test('Journal edits and stale saves keep earned XP and sync distinct daily missions', () => {
  const first = collectXp({}, { ...values, meals: [{ day: today, total: { kcal:2000 } }], missions:['add'] });
  const afterEdit = collectXp(first, { ...values, goal: 2500, missions:['water'] });
  assert.deepEqual(afterEdit[today], { meal: 10, calories: 25, 'mission:add': 15, 'mission:water': 15 });
  assert.deepEqual(keepEarnedProgress({ xpLedger:afterEdit }, { xpLedger:first }).xpLedger, afterEdit);
  assert.deepEqual(keepEarnedProgress({ xpLedger:afterEdit }, { meals:[] }).xpLedger, afterEdit);
});


test('A synced badge remains unlocked even when an older device saves without it', () => {
  const previous = { achievements:['first-meal','streak-7'] };
  const next = { achievements:['first-meal','water-7','unrecognized-badge'], meals:[] };
  assert.deepEqual(keepEarnedProgress(previous,next).achievements,['first-meal','streak-7','water-7']);
});
