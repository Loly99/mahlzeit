// mahlzeit weekly auto-plan. Runs on GitHub Actions (see .github/workflows/mahlzeit.yml).
// 1) Talks to Supabase on every run, so the free project never looks inactive.
// 2) From PLAN_DAY on (default Friday), creates next week's plan if there isn't one yet,
//    using your settings, favourites and own recipes. It never overwrites a plan you already made.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const URL_ = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_KEY || '';
const PLAN_DAY = (process.env.PLAN_DAY || 'fri').toLowerCase().slice(0, 3);
if (!URL_ || !KEY) { console.error('Add SUPABASE_URL and SUPABASE_SERVICE_KEY as repository secrets.'); process.exit(1); }

async function rest(p, opts = {}) {
  const r = await fetch(`${URL_}/rest/v1/${p}`, {...opts, headers: {apikey: KEY, ...(KEY.startsWith('sb_') ? {} : {Authorization: `Bearer ${KEY}`}), 'Content-Type': 'application/json', ...(opts.headers || {})}});
  const t = await r.text();
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${t}`);
  return t ? JSON.parse(t) : null;
}
const enc = encodeURIComponent;

// Load the same recipes, prices and planner the app uses
const ctx = vm.createContext({console, Date, Math, JSON, Intl, Object, Array, Set, Map, String, Number});
vm.runInContext(fs.readFileSync(path.join(here, '..', 'mahlzeit-engine.js'), 'utf8'), ctx);

const settingsRows = await rest(`docs?select=data&path=eq.${enc('settings/main')}`);
const recipeRows = await rest(`docs?select=path,data&path=like.${enc('recipes/*')}`);
const settings = Object.assign({people: 2, target: 60, max: 85, desserts: true, lunchLeftovers: true, favs: {}, hidden: {}}, settingsRows[0] ? settingsRows[0].data : {});
const custom = {}; recipeRows.forEach(r => { if (r.data && r.data.n && Array.isArray(r.data.ing)) custom[r.path.split('/')[1]] = Object.assign({}, r.data, {id: r.path.split('/')[1]}); });
console.log(`Supabase OK · ${Object.keys(custom).length} own recipes · ${settings.people} people · goal €${settings.target}`);

const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const today = days[new Date().getDay()];
const order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const offsets = [0];
if (order.indexOf(today) >= order.indexOf(PLAN_DAY)) offsets.push(1);

const docOf = {}; // week id -> saved week document, so next week can roll over from this one
const loadWeek = async id => { if (id in docOf) return docOf[id]; const rows = await rest(`docs?select=data&path=eq.${enc('weeks/' + id)}`); return (docOf[id] = rows.length ? rows[0].data : null); };
for (const off of offsets) {
  ctx.__in = {custom, settings, off};
  const info = vm.runInContext('weekInfo(__in.off)', ctx);
  if (await loadWeek(info.id)) { console.log(`Week ${info.id}: already planned — left as it is.`); continue; }
  // last week's saved document: what is still at home and what was never bought roll over into the new week
  const pinfo = vm.runInContext('weekInfo(__in.off - 1)', ctx);
  ctx.__in.prev = await loadWeek(pinfo.id);
  const res = vm.runInContext(`(() => {
    CUSTOM = __in.custom; rebuildRecipes();
    const st = __in.settings, info = weekInfo(__in.off), pinfo = weekInfo(__in.off - 1), prev = __in.prev;
    const favs = {}; allRecipes().forEach(r => { const f = st.favs && st.favs[r.id] !== undefined ? !!st.favs[r.id] : !!r.fav; if (f) favs[r.id] = 1; });
    const home = carryHome(prev);
    const o = {people: st.people, month: info.month, have: home.have, needPantry: {}, hidden: Object.assign({}, st.hidden, st.removed), favs, target: st.target, max: st.max,
      lunchLeftovers: st.lunchLeftovers !== false, ratings: st.ratings || {}, themes: st.themes || {}, desserts: st.desserts !== false, seed: (Date.now() + __in.off * 104729 + Math.floor(Math.random() * 1e9)) >>> 0, attempts: 400};
    const po = Object.assign({}, o, {month: pinfo.month, have: {}});
    o.useUp = carryUseUp(home.have); o.softUp = carrySoftUp(carryUnbought(prev, emptyPlan(), o, po));
    const best = generatePlan(o);
    if (!best) return null;
    return {best, home, extras: carryUnbought(prev, best.plan, o, po), nHome: Object.keys(home.have).length};
  })()`, ctx);
  if (!res) { console.log(`Week ${info.id}: couldn't build a plan.`); continue; }
  const {best, home, extras} = res;
  const doc = {plan: best.plan, checked: {}, have: home.have, homeX: home.homeX, needPantry: {}, extras, skipRec: {}, auto: true, autoAt: new Date().toISOString()};
  docOf[info.id] = JSON.parse(JSON.stringify(doc));
  await rest('docs', {method: 'POST', headers: {Prefer: 'resolution=merge-duplicates'}, body: JSON.stringify({path: 'weeks/' + info.id, data: doc, updated_at: new Date().toISOString()})});
  const dinners = order.map(d => best.plan[d].D.r).filter(Boolean).map(id => (vm.runInContext(`RMAP[${JSON.stringify(id)}]`, ctx) || {}).n);
  console.log(`Week ${info.id}: new plan saved (≈ €${best.list.till.toFixed(2)}): ${dinners.join(', ')}`);
  console.log(`  rolled over: ${Object.keys(home.homeX).length} item(s) still at home, ${Object.keys(extras).length} item(s) not bought last week`);
}
// Lets the workflow make one small commit a week, so GitHub keeps the schedule switched on.
fs.writeFileSync(path.join(here, 'last-run.txt'), vm.runInContext('weekInfo(0).id', ctx) + '\n');
