# Etovia

Plateforme de réservation de prestataires de services, tous métiers.


ÉTAT AU 21/12/2026 : la base Supabase « rendeo » (nom technique ; le nom affiché est Etovia) (Paris) est installée (étapes 1.1, 1.2 faites) et `config.js` est rempli. Restent : 1.3, e-mails, hébergement du site, compte admin.

L'application est un site sans étape de construction : ces fichiers suffisent.
`config.js` vide = version d'essai (données sur l'appareil). `config.js` rempli = vraie plateforme.

## 1. Base de données (Supabase, offre gratuite)
1. Crée un projet sur supabase.com, région Union européenne (Paris ou Francfort).
2. Dans SQL Editor, exécute dans l'ordre : `sql/1-base.sql`, `sql/2-catalogue.sql`, `sql/3-supabase.sql`.
   N'exécute jamais `sql/local-auth.sql` ni `sql/exemples.sql` : ils servent à l'essai (comptes fictifs, mot de passe connu).
3. Authentication > URL Configuration : mets l'adresse de ton site.
4. Copie l'URL du projet et la clé « publishable » (ou « anon ») dans `config.js`. Jamais la clé « secret ».

## 2. E-mails (Brevo, offre gratuite)
1. Valide une adresse d'expéditeur dans Brevo. Une adresse à ton nom de domaine arrive mieux qu'une adresse Gmail.
2. Supabase > Vault : ajoute les secrets `brevo_key` et `brevo_sender`, puis exécute `sql/4-emails.sql`.
3. Supabase > Authentication > SMTP : saisis les identifiants SMTP de Brevo, pour les liens de confirmation et de mot de passe.

## 3. Site
Publie le dossier sur un hébergeur de fichiers statiques. La version d’essai hors ligne (PGlite) n’est pas incluse ici.

## 4. Compte administrateur
Inscris-toi sur le site comme client, puis dans SQL Editor : `select app.make_admin('ton@email.fr');`

## Avant d'accueillir du public
Compléter les pages légales (Réglages > Pages du site), faire relire les CGU, vérifier le nom à l'INPI, contrôler la liste des métiers réglementés.

## Où sont les choses
- `sql/1-base.sql` : tables, règles métier, droits. C'est la base qui protège les données, pas l'écran.
- `client.js`, `pro.js`, `admin.js` : écrans. `ui.js` : outils communs. `db.js` : liaison avec la base.

## Évolutions prévues par la structure
- Abonnements : table `plans`, champ `pros.plan`, interrupteur dans Réglages. Manque l'encaissement.
- Plusieurs employés ou établissements : ajouter une table `staff` / `locations` et rattacher `hours`, `time_off`, `bookings` à l'employé ; le verrou anti double réservation passe alors du pro à l'employé.
- iOS / Android : les applications appelleront les mêmes fonctions de la base.

`sql/essai.json` est la copie des fichiers SQL utilisée par la version d'essai : la régénérer après une modification du SQL.
