// Deux moteurs, les mêmes fonctions SQL :
//  - en ligne : Supabase ;  - essai : PostgreSQL (PGlite) dans le navigateur.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const loadScript = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error('Chargement impossible')); document.head.append(s); });
const msg = m => /Failed to fetch|NetworkError|Load failed/i.test(m) ? 'Connexion impossible. Vérifiez votre réseau et réessayez.'
  : /Invalid login/i.test(m) ? 'E-mail ou mot de passe incorrect.' : /Email not confirmed/i.test(m) ? 'Confirmez d’abord votre e-mail avec le lien reçu.'
  : /already registered|users_email_key/i.test(m) ? 'Un compte existe déjà avec cet e-mail.' : /permission denied/i.test(m) ? 'Connectez-vous pour continuer.'
  : /rate limit/i.test(m) ? 'Trop de tentatives. Réessayez dans quelques minutes.' : /weak|at least \d+ char/i.test(m) ? 'Mot de passe trop faible : 8 caractères minimum.'
  : /invalid input syntax|out of range|violates/i.test(m) ? 'Une des informations saisies n’est pas valide.' : m;
const fail = e => { throw new Error(msg(e?.message || String(e))); };

async function online() {
  await loadScript('vendor/supabase.js');
  const sb = self.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: 'pkce' } });
  const uid = async () => (await sb.auth.getSession()).data.session?.user.id || null;
  const run = async p => { const r = await p.catch(fail); if (r.error) fail(r.error); return r.data; };
  return {
    test: false, uid,
    rpc: (f, p = {}) => run(Promise.resolve(sb.rpc(f, { p }))),
    async signUp({ email, password, ...meta }) { const d = await run(sb.auth.signUp({ email, password, options: { data: meta, emailRedirectTo: location.origin + location.pathname } })); return !!d.session; },
    signIn: (email, password) => run(sb.auth.signInWithPassword({ email, password })),
    signOut: () => run(sb.auth.signOut({ scope: 'local' })),
    reset: email => run(sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })),
    setPassword: password => run(sb.auth.updateUser({ password })),
    onRecovery: cb => sb.auth.onAuthStateChange(e => { if (e === 'PASSWORD_RECOVERY') cb(); }),
    async upload(bucket, blob, ext) { const path = `${await uid()}/${crypto.randomUUID()}.${ext}`; await run(sb.storage.from(bucket).upload(path, blob, { contentType: blob.type })); return path; },
    async fileUrl(bucket, path) { return bucket === 'photos' ? sb.storage.from('photos').getPublicUrl(path).data.publicUrl : (await run(sb.storage.from(bucket).createSignedUrl(path, 600))).signedUrl; },
    removeFile: (bucket, path) => run(sb.storage.from(bucket).remove([path])),
    async removeAllFiles() { const u = await uid(); for (const b of ['photos', 'prive']) { const l = await run(sb.storage.from(b).list(u, { limit: 1000 })); if (l.length) await run(sb.storage.from(b).remove(l.map(f => `${u}/${f.name}`))); } },
  };
}

async function local(progress) {
  const get = async (url, label, share) => { const r = await fetch(url); if (!r.ok) throw new Error('Fichier absent : ' + url); progress(label, share); return r; };
  progress('Préparation de la base d’essai', 5);
  const { PGlite } = await import('./vendor/pglite/index.js');
  const [w, i, d] = await Promise.all([get('vendor/pglite/pglite.wasm', 'Moteur chargé', 45), get('vendor/pglite/initdb.wasm', 'Moteur chargé', 20), get('vendor/pglite/pglite-data.wasm', 'Moteur chargé', 30)]);
  const [pgliteWasmModule, initdbWasmModule, fsBundle] = await Promise.all([w.arrayBuffer().then(b => WebAssembly.compile(b)), i.arrayBuffer().then(b => WebAssembly.compile(b)), d.blob()]);
  progress('Démarrage', 65);
  const VERSION = 'etovia-1', opt = { pgliteWasmModule, initdbWasmModule, fsBundle, relaxedDurability: true };
  let pg, kept = true;
  try { pg = await PGlite.create('idb://' + VERSION, opt); } catch { kept = false; pg = await PGlite.create({ ...opt, fsBundle }); }
  if (!(await pg.query("select 1 from pg_namespace where nspname='pret'")).rows.length) {
    progress('Création des tables et des exemples', 80);
    const sql = await (await get('sql/essai.json', 'Création des tables et des exemples', 85)).json(); // copie de local-auth, 1-base, 2-catalogue et exemples
    await pg.transaction(async t => { for (const s of sql) await t.exec(s); await t.exec('create table auth.files(path text primary key, data text not null); create schema pret;'); });
  }
  let u = null; try { u = localStorage.getItem('essai-uid'); } catch {}
  const setU = v => { u = v; try { v ? localStorage.setItem('essai-uid', v) : localStorage.removeItem('essai-uid'); } catch {} };
  const one = async (q, a) => (await pg.query(q, a).catch(fail)).rows[0]?.r;
  if (u && !(await one('select id r from auth.users where id=$1', [u]))) setU(null);
  return {
    test: true, kept, uid: async () => u,
    // Mêmes conditions qu'en ligne : rôle restreint + identité de l'utilisateur
    rpc: (f, p = {}) => pg.transaction(async t => {
      await t.exec(`set local role ${u ? 'authenticated' : 'anon'}`);
      await t.query("select set_config('request.jwt.claim.sub',$1,true)", [u || '']);
      return (await t.query(`select public.${f.replace(/\W/g, '')}($1::jsonb) r`, [p])).rows[0].r;
    }).catch(fail),
    async signUp({ email, password, ...meta }) { setU(await one('select auth.sign_up($1,$2,$3) r', [email, password, meta])); return true; },
    async signIn(email, password) { const i = await one('select auth.sign_in($1,$2) r', [email, password]); if (!i) throw new Error('E-mail ou mot de passe incorrect.'); setU(i); },
    async signOut() { setU(null); },
    async reset() { throw new Error('En version d’essai, aucun e-mail n’est envoyé.'); },
    async setPassword(pw) { await pg.query("update auth.users set hash=encode(sha256(convert_to(salt||$2,'UTF8')),'hex') where id=$1", [u, pw]).catch(fail); },
    onRecovery() {},
    async upload(bucket, blob, ext) { const path = `${u}/${crypto.randomUUID()}.${ext}`, data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); }); await pg.query('insert into auth.files values ($1,$2)', [path, data]).catch(fail); return path; },
    fileUrl: (b, path) => one('select data r from auth.files where path=$1', [path]),
    removeFile: (b, path) => one('delete from auth.files where path=$1 returning 1 r', [path]),
    removeAllFiles: () => one("delete from auth.files where path like $1||'/%' returning 1 r", [u]),
    async wipe() { setU(null); await pg.close(); await new Promise(r => { const q = indexedDB.deleteDatabase('/pglite/' + VERSION); q.onsuccess = q.onerror = q.onblocked = r; }); },
  };
}

export const connect = progress => SUPABASE_URL && SUPABASE_KEY ? online() : local(progress);
