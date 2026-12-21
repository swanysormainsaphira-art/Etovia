// Outils d'affichage communs
import { ICONS } from './icons.js';
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = v => v == null || v === false ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(esc).join('') : String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Tout ce qui est inséré avec h`...` est échappé automatiquement.
export const h = (s, ...v) => new Raw(s.reduce((a, p, i) => a + p + (i < v.length ? (/aria-pressed="$/.test(p) ? String(!!v[i]) : esc(v[i])) : ''), ''));
export const ic = n => new Raw(`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.tool}</svg>`);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const S = { api: null, me: null, cfg: null, route: '', search: { q: '', city: null, km: 30 }, back: null };
export const actions = {}, forms = {}, changes = {}, routes = {};
export const rpc = (f, p) => S.api.rpc(f, p);

const TZ = 'Europe/Paris', F = o => { const f = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, ...o }); return d => f.format(new Date(d)).replace(/(^| )1 (?=\p{L})/u, '$11er '); };
export const time = F({ hour: '2-digit', minute: '2-digit' }), dayLong = F({ weekday: 'long', day: 'numeric', month: 'long' }), dayShort = F({ day: 'numeric', month: 'short' }), dateFull = F({ day: 'numeric', month: 'long', year: 'numeric' });
export const when = d => `${dayLong(d)} à ${time(d)}`;
const iso = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
export const dayKey = (d = new Date()) => iso.format(new Date(d));              // AAAA-MM-JJ à Paris
export const addDays = (k, n) => { const d = new Date(k + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const noon = k => new Date(k + 'T12:00:00Z');
export const minutes = d => { const [a, b] = time(d).split(':'); return +a * 60 + +b; };
export function parisISO(day, hm) {                                             // heure de Paris → instant exact
  const t = new Date(`${day}T${hm}:00Z`), s = new Date(t.toLocaleString('sv-SE', { timeZone: TZ }).replace(' ', 'T') + 'Z');
  return new Date(2 * t - s).toISOString();
}
export const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const toMin = s => { const [a, b] = s.split(':'); return +a * 60 + +b; };
export const DOW = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const eur = c => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(c / 100);
export const cents = v => v === '' || v == null ? null : Math.round(parseFloat(String(v).replace(',', '.')) * 100);
export const dur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
export const price = s => s.price_cents == null ? 'Sur devis' : (s.price_from ? 'dès ' : '') + eur(s.price_cents);
export const MODES = { instant: ['Réservation immédiate', 'bolt'], request: ['Avec confirmation', 'hourglass'], quote: ['Sur devis', 'file-text'] };
export const STATUS = { pending: ['À confirmer', 'warn'], confirmed: ['Confirmé', 'ok'], declined: ['Refusé', 'bad'], cancelled: ['Annulé', 'bad'], done: ['Terminé', ''], no_show: ['Client absent', 'bad'] };
export const QSTATUS = { sent: ['Envoyée', 'warn'], info: ['Précisions demandées', 'warn'], offered: ['Devis reçu', 'ok'], accepted: ['Accepté', 'ok'], declined: ['Refusée', 'bad'], cancelled: ['Close', 'bad'] };
export const tag = ([t, c]) => h`<span class="tag ${c}">${t}</span>`;
export const rate = p => p.reviews ? h`<span class="st">${ic('star')}${String(p.rating).replace('.', ',')}</span> <span class="mute sm">(${p.reviews} avis)</span>` : h`<span class="mute sm">Pas encore d’avis</span>`;
export const empty = (i, t, p, btn = '') => h`<div class="empty">${ic(i)}<h2>${t}</h2><p class="mute">${p}</p>${btn}</div>`;
export const cover = (p, cls = '', extra = '') => { const f = p.cover || p.photo; return h`<div class="cv ${cls}">${f ? h`<img alt="" data-file="photos:${f}">` : ic(p.icon || 'tool')}${extra}</div>`; };

let tt; export function toast(m) { $('#toast').textContent = m; clearTimeout(tt); tt = setTimeout(() => $('#toast').textContent = '', 4500); }
export function sheet(title, body) {
  const d = $('#sheet'); d.innerHTML = h`<div class="sh"><h2 id="sheet-title">${title}</h2><button class="ib" data-a="close" aria-label="Fermer">${ic('x')}</button></div><div class="sb">${body}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; hydrate(d);
}
export const closeSheet = () => { const d = $('#sheet'); if (d.open) d.close(); };
actions.close = closeSheet;
export const ask = (title, text, act, data = {}, label = 'Confirmer', extra = '') => sheet(title, h`<p>${text}</p><form data-f="${act}">${Object.entries(data).map(([k, v]) => h`<input type="hidden" name="${k}" value="${v}">`)}${extra}<p class="err" role="alert"></p><div class="row"><button class="b">${label}</button><button type="button" class="b line" data-a="close">Retour</button></div></form>`);
// Remplit les images : adresse publique en ligne, copie locale en essai
export function hydrate(root = document) { $$('img[data-file]', root).forEach(async i => { const [b, ...p] = i.dataset.file.split(':'); delete i.dataset.file; try { const u = await S.api.fileUrl(b, p.join(':')); if (u) i.src = u; else i.remove(); } catch { i.remove(); } }); }
export const go = r => { if (location.hash.slice(1) === r) render(); else location.hash = r; };
let turn = 0;
export async function render(keep) {
  const my = ++turn, raw = decodeURIComponent(location.hash.slice(1)) || 'accueil', key = raw.startsWith('p-') ? 'p-' : raw.startsWith('page-') ? 'page-' : raw;
  S.route = raw; const y = scrollY, main = $('#main'); chrome();
  if (!keep) { closeSheet(); main.innerHTML = '<p class="spin">Chargement…</p>'; scrollTo(0, 0); }
  let out; try { out = await (routes[key] || routes.accueil)(raw.slice(key.length)); } catch (e) { out = h`<div class="w page">${empty('alert-triangle', 'Ça n’a pas marché', e.message, h`<button class="b" data-a="retry">Réessayer</button>`)}</div>`; }
  if (my !== turn || !out) return;
  main.innerHTML = out; hydrate(main); if (keep) scrollTo(0, y); after.forEach(f => f()); after.length = 0;
}
export const after = [];
actions.retry = () => render();
let chrome = () => {}; export const setChrome = f => chrome = f;
export async function refreshMe() { S.me = await rpc('me'); }
export const need = role => { if (!S.me) { S.back = S.route; go('connexion'); return true; } if (role && S.me.role !== role) { go('accueil'); return true; } };
export const data = f => Object.fromEntries([...new FormData(f)].filter(([, v]) => typeof v === 'string'));
export async function shrink(file, max = 1280) {                                  // réduit les photos avant envoi et retire leur position GPS
  const url = URL.createObjectURL(file); try { const i = new Image(); i.src = url; await i.decode(); const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(r, 'image/jpeg', .8)); }
  catch { throw new Error('Cette image ne peut pas être lue. Essayez en JPEG ou PNG.'); } finally { URL.revokeObjectURL(url); }
}
// Champ ville avec suggestions
import { findCity } from './cities.js';
export const cityField = (id, c, label = 'Ville ou code postal') => h`<label for="${id}">${label}<span class="f">${ic('map-pin')}<input id="${id}" data-city autocomplete="off" placeholder="Paris, 69003…" value="${c?.name || ''}" data-lat="${c?.lat}" data-lng="${c?.lng}" data-cp="${c?.cp || ''}"></span></label>`;
let ct; export function cityInput(i) { i.dataset.lat = i.dataset.lng = ''; clearTimeout(ct); ct = setTimeout(async () => { const v = i.value, l = await findCity(v); if (i.value !== v || !i.isConnected) return; i.parentNode.querySelector('.sugg')?.remove(); if (l.length) i.insertAdjacentHTML('afterend', h`<span class="sugg">${l.map(c => h`<button type="button" data-a="city" data-lat="${c.lat}" data-lng="${c.lng}" data-cp="${c.cp}" data-n="${c.name}">${c.name} <span class="mute sm">${c.cp}</span></button>`)}</span>`); }, 180); }
actions.city = (d, el) => { const i = el.closest('.f').querySelector('input'); i.value = d.n; Object.assign(i.dataset, { lat: d.lat, lng: d.lng, cp: d.cp }); el.parentNode.remove(); i.focus(); };
export async function readCity(i) { const v = i.value.trim(); if (!v) return null; if (!i.dataset.lat) { const c = (await findCity(v))[0]; if (!c) throw new Error(S.api.test ? 'Ville inconnue. La version d’essai ne connaît que les grandes villes.' : 'Ville introuvable. Vérifiez l’orthographe ou le code postal.'); return c; } return { name: v, cp: i.dataset.cp, lat: +i.dataset.lat, lng: +i.dataset.lng }; }
// Choix d'un créneau
export const P = {};
export async function slotPicker(service, ignore) { Object.assign(P, { service, ignore, from: dayKey(), pick: null, day: null }); await loadSlots(); }
async function loadSlots() { const box = $('#slotbox'); if (!box) return; box.innerHTML = '<p class="spin">Recherche des créneaux…</p>'; P.days = await rpc('get_slots', { service: P.service, from: P.from, days: 14, ignore: P.ignore || '' }) || []; P.day = P.days.find(d => d.slots.length)?.day; P.pick = null; drawSlots(); }
function drawSlots() {
  const box = $('#slotbox'); if (!box) return; const d = P.days.find(x => x.day === P.day), x = $('.days', box)?.scrollLeft || 0;
  box.innerHTML = h`<div class="row between"><button type="button" class="ib" data-a="slotweek" data-n="-14" aria-label="Jours précédents" ${P.from <= dayKey() ? 'disabled hidden' : ''}>${ic('chevron-left')}</button><strong>${dayShort(noon(P.from))} – ${dayShort(noon(addDays(P.from, 13)))}</strong><button type="button" class="ib" data-a="slotweek" data-n="14" aria-label="Jours suivants">${ic('chevron-right')}</button></div>
  <div class="days">${P.days.map(q => h`<button type="button" class="${q.slots.length ? '' : 'no'}" data-a="slotday" data-d="${q.day}" aria-pressed="${q.day === P.day}" aria-label="${dayLong(noon(q.day))}, ${q.slots.length} créneaux"><span>${dayLong(noon(q.day)).slice(0, 3)}.</span><b>${+q.day.slice(8)}</b></button>`)}</div>
  ${d ? d.slots.length ? h`<p class="mute sm">${dayLong(noon(d.day))}, heure de Paris</p><div class="slots">${d.slots.map(t => h`<button type="button" data-a="slot" data-t="${t}" aria-pressed="${t === P.pick}">${time(t)}</button>`)}</div>` : h`<p class="note">Aucun créneau libre ce jour-là.</p>` : h`<p class="note">Aucun créneau libre sur ces deux semaines. Regardez les suivantes.</p>`}`; $('.days', box).scrollLeft = x;
}
actions.slotweek = d => { P.from = addDays(P.from, +d.n); if (P.from < dayKey()) P.from = dayKey(); return loadSlots(); };
actions.slotday = d => { P.day = d.d; P.pick = null; drawSlots(); }; actions.slot = d => { P.pick = d.t; drawSlots(); };
