-- Envoi réel des e-mails par Brevo (gratuit jusqu'à 300 par jour).
-- AVANT : dans Supabase > Integrations > Vault, crée deux secrets :
--   brevo_key    = ta clé API Brevo
--   brevo_sender = l'adresse expéditrice validée dans Brevo
create extension if not exists pg_net;
create or replace function app.html(t text) returns text language sql immutable as $$
  select replace(replace(replace(replace(t,'&','&amp;'),'<','&lt;'),'>','&gt;'),'"','&quot;') $$;
create or replace function app.send_email() returns trigger language plpgsql security definer set search_path='' as $$
declare k text; s text; n text := app.setting('site_name')#>>'{}'; r bigint; begin
  select decrypted_secret into k from vault.decrypted_secrets where name='brevo_key';
  select decrypted_secret into s from vault.decrypted_secrets where name='brevo_sender';
  if k is null or s is null then return new; end if;
  select net.http_post(url:='https://api.brevo.com/v3/smtp/email',
    headers:=jsonb_build_object('api-key',k,'content-type','application/json','accept','application/json'),
    body:=jsonb_build_object('sender',jsonb_build_object('name',n,'email',s),'to',jsonb_build_array(jsonb_build_object('email',new.recipient)),'subject',new.subject,
      'htmlContent','<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#241b3a"><h2 style="color:#5b3cc4">'||app.html(n)||'</h2><h3>'||app.html(new.subject)||'</h3><p style="line-height:1.6">'||app.html(new.body)||'</p></div>')) into r;
  -- « sent » = remis à Brevo ; le détail de livraison se lit dans Brevo.
  update app.emails set status='sent',request_id=r where id=new.id; return new;
exception when others then update app.emails set status='failed' where id=new.id; return new; end $$;  -- un e-mail en panne ne bloque jamais une réservation
drop trigger if exists envoyer_email on app.emails;
create trigger envoyer_email after insert on app.emails for each row execute function app.send_email();
revoke execute on all functions in schema app from public, anon, authenticated;
