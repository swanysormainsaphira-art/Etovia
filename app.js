import { connect } from './db.js';
import { h, ic, $, S, actions, forms, changes, rpc, toast, closeSheet, go, render, setChrome, refreshMe, data, cityInput } from './ui.js';
import { newPassword } from './client.js';
import './pro.js';
import './admin.js';

const NAV = { client: [['accueil', 'Accueil', 'home'], ['explorer', 'Explorer', 'search'], ['reservations', 'Réservations', 'calendar'], ['favoris', 'Favoris', 'heart'], ['compte', 'Compte', 'user']],
  pro: [['agenda', 'Agenda', 'calendar'], ['demandes', 'Demandes', 'message-2'], ['prestations', 'Prestations', 'tag'], ['fiche', 'Ma fiche', 'building-store'], ['compte', 'Compte', 'user']],
  admin: [['admin', 'Aperçu', 'chart-bar'], ['admin-pros', 'Pros', 'users'], ['admin-signalements', 'Alertes', 'flag'], ['admin-metiers', 'Métiers', 'briefcase'], ['admin-reglages', 'Réglages', 'settings']] };
setChrome(() => {
  const m = S.me, r = S.route, name = S.cfg.settings.site_name, links = NAV[m?.role || 'client'].map(([k, t, i]) => h`<a href="#${k}" ${r === k || k === 'compte' && ['statistiques', 'avis', 'formules', 'notifications', 'connexion'].includes(r) ? 'aria-current=page' : ''}>${ic(i)}${t}</a>`).join('');
  document.title = name; $('#tabs').innerHTML = links;
  $('#top').innerHTML = h`<div class="w"><a class="logo" href="#${m?.role === 'pro' ? 'agenda' : m?.role === 'admin' ? 'admin' : 'accueil'}"><b></b>${name}</a><nav aria-label="Menu"></nav>${m ? h`<a class="ib" href="#notifications" aria-label="Notifications${m.unread ? `, ${m.unread} non lues` : ''}">${ic('bell')}${m.unread ? h`<span class="dot">${m.unread}</span>` : ''}</a>` : h`<a class="b s" href="#connexion">Se connecter</a>`}</div>`;
  $('#top nav').innerHTML = links;
  $('#foot').innerHTML = h`<div class="w row">${S.cfg.contents.map(c => h`<a href="#page-${c.slug}">${c.title}</a>`)}${S.cfg.settings.contact_email ? h`<span>Contact : ${S.cfg.settings.contact_email}</span>` : ''}</div>`;
  if (S.api.test) { $('#trial').hidden = false; $('#trial').innerHTML = h`<div class="row"><span><strong>Version d’essai</strong><br>${S.api.kept ? 'Pros fictifs, données sur cet appareil' : 'Pros fictifs, rien n’est gardé'}</span><select id="who" aria-label="Essayer en tant que">${[['', 'Visiteur'], ['client@essai.fr', 'Client'], ['pro@essai.fr', 'Pro'], ['admin@essai.fr', 'Admin'], ['autre', 'Mon compte']].filter(x => x[0] !== 'autre' || m && !/^(client|pro|admin)@essai\.fr$/.test(m.email)).map(([v, t]) => h`<option value="${v}" ${v === (m ? /^(client|pro|admin)@essai\.fr$/.test(m.email) ? m.email : 'autre' : '') ? 'selected' : ''}>${v === 'autre' || !v ? t : 'Côté ' + t.toLowerCase()}</option>`)}<option value="wipe">Tout effacer</option></select></div>`; }
});
changes.who = async el => { const v = el.value; if (v === 'autre') return; if (v === 'wipe') { await S.api.wipe(); location.hash = ''; location.reload(); return; } if (v) await S.api.signIn(v, 'essai1234'); else await S.api.signOut(); await refreshMe(); S.back = null; go(v.startsWith('pro') ? 'agenda' : v.startsWith('admin') ? 'admin' : 'accueil'); };
actions.skip = () => $('#main').focus();

const problem = (e, box) => { const m = e?.message || 'Une erreur est survenue.'; if (box?.isConnected) { box.textContent = m; box.scrollIntoView({ block: 'nearest' }); } else toast(m); };
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-a]'); if (!e.target.closest('.sugg')) document.querySelectorAll('.sugg').forEach(x => x.remove());
  if (e.target.id === 'sheet') return closeSheet(); if (!el) { if (e.target.closest('dialog a[href^="#"]')) closeSheet(); return; }
  if (el.tagName === 'A' && el.getAttribute('href') === '#main') e.preventDefault(); if (el.dataset.busy) return;
  el.dataset.busy = 1; try { await actions[el.dataset.a]?.(el.dataset, el); } catch (x) { problem(x); } finally { delete el.dataset.busy; }
});
document.addEventListener('submit', async e => {
  const f = e.target; if (!f.dataset.f) return; e.preventDefault(); const b = f.querySelector('button.b:not([type=button])'), err = f.querySelector('.err'); if (b?.disabled) return; if (err) err.textContent = ''; if (b) b.disabled = true;
  try { await forms[f.dataset.f](data(f), f); if (S.me) refreshMe().then(() => {}).catch(() => {}); } catch (x) { problem(x, err); } finally { if (b) b.disabled = false; }
});
document.addEventListener('change', async e => { const t = e.target, f = t.dataset.up ? changes.upload : changes[t.id] || changes[t.name]; if (f) try { await f(t); } catch (x) { problem(x); t.value = ''; } });
document.addEventListener('input', e => { if (e.target.dataset.city !== undefined) cityInput(e.target); });
addEventListener('hashchange', () => render());

try {
  S.api = await connect((t, n) => { const m = $('#boot-msg'); if (m) { m.textContent = t + '…'; $('#boot-bar').value = Math.max($('#boot-bar').value, n); } });
  S.cfg = await rpc('app_config'); await refreshMe(); S.api.onRecovery(newPassword); await render();
} catch (e) { console.error(e); $('#boot-msg').textContent = 'Ouverture impossible : ' + e.message; $('#boot-bar')?.remove(); }
// Nouvelles notifications : vérification discrète, page visible uniquement
setInterval(async () => { if (S.me && !document.hidden) try { const n = S.me.unread; await refreshMe(); if (S.me && S.me.unread > n) { toast('Vous avez une nouvelle notification'); const b = document.querySelector('#top [href="#notifications"]'); if (b) { b.querySelector('.dot')?.remove(); b.insertAdjacentHTML('beforeend', `<span class="dot">${+S.me.unread}</span>`); } } } catch {} }, 60000);
