-- Réglages, métiers, formules et pages légales. Aucun professionnel fictif ici.
insert into app.settings values ('site_name','"Etovia"'),('tagline','"Tous les pros, un seul rendez-vous."'),('contact_email','""'),('subscriptions_enabled','false');

insert into app.plans values
 ('free','Découverte',0,'["Fiche publique","Réservations et devis","Agenda"]',0),
 ('pro','Pro',1499,'["Réservations étendues","Agenda complet","Statistiques","Gestion avancée des prestations","Personnalisation du profil"]',1),
 ('premium','Premium',2999,'["Tout le contenu de Pro","Statistiques avancées","Outils de fidélisation","Visibilité sponsorisée, signalée comme telle","Fonctionnalités supplémentaires"]',2);

insert into app.categories(name,icon,sort) values ('Beauté','scissors',10),('Bien-être','leaf',20),('Bâtiment','hammer',30),('Automobile','car',40),('Événementiel','camera',50),('Maison','home',60),
 ('Sport','barbell',70),('Éducation','book',80),('Informatique','device-laptop',90),('Animaux','paw',100),('Transport','truck',110),('Services administratifs','file-text',120);

insert into app.professions(category_id,name,keywords,regulated,proof)
select c.id,v.n,v.k,v.r,v.p from (values
 ('Beauté','Coiffeur','coiffure coupe couleur brushing cheveux tresses',true,'CAP/BP coiffure ou 3 ans d''expérience'),
 ('Beauté','Barbier','barbe rasage coupe homme coiffure',true,'CAP/BP coiffure ou 3 ans d''expérience'),
 ('Beauté','Esthéticienne','epilation soin visage manucure esthetique',true,'CAP esthétique ou 3 ans d''expérience'),
 ('Beauté','Prothésiste ongulaire','ongles gel pose vernis nail',false,''),
 ('Beauté','Spécialiste cils et sourcils','extension rehaussement sourcil regard',true,'CAP esthétique ou 3 ans d''expérience'),
 ('Beauté','Maquilleur','maquillage makeup mariage',false,''),
 ('Bien-être','Praticien massage bien-être','massage detente relaxation',false,''),
 ('Bien-être','Praticien relaxation','sophrologie meditation stress',false,''),
 ('Bien-être','Soins corporels','gommage enveloppement corps',true,'CAP esthétique ou 3 ans d''expérience'),
 ('Bâtiment','Plombier','plomberie fuite chauffe-eau robinet chauffage',true,'Qualification et assurance décennale'),
 ('Bâtiment','Électricien','electricite tableau prise panne',true,'Qualification et assurance décennale'),
 ('Bâtiment','Peintre','peinture mur interieur exterieur',true,'Qualification et assurance décennale'),
 ('Bâtiment','Maçon','maconnerie beton mur terrasse',true,'Qualification et assurance décennale'),
 ('Bâtiment','Menuisier','menuiserie bois porte fenetre meuble',true,'Qualification et assurance décennale'),
 ('Bâtiment','Carreleur','carrelage faience sol',true,'Qualification et assurance décennale'),
 ('Automobile','Mécanicien','mecanique voiture reparation vidange frein entretien',true,'Diplôme en mécanique ou 3 ans d''expérience'),
 ('Automobile','Carrossier','carrosserie peinture voiture',true,'Diplôme en carrosserie ou 3 ans d''expérience'),
 ('Automobile','Nettoyage automobile','lavage voiture interieur detailing',false,''),
 ('Événementiel','Photographe','photo portrait mariage shooting',false,''),('Événementiel','Vidéaste','video film montage mariage',false,''),
 ('Événementiel','DJ','musique soiree mariage animation',false,''),
 ('Événementiel','Traiteur','repas buffet cuisine cocktail',true,'Déclaration d''activité alimentaire et formation hygiène'),
 ('Événementiel','Décorateur','decoration evenement ballon mariage',false,''),('Événementiel','Organisateur d''événements','wedding planner mariage anniversaire',false,''),
 ('Maison','Aide ménagère','menage nettoyage maison',false,''),('Maison','Jardinier','jardin jardinage tonte haie',false,''),('Maison','Repassage','linge repassage',false,''),('Maison','Bricoleur','bricolage montage meuble petits travaux',false,''),
 ('Sport','Coach sportif','sport musculation remise en forme fitness',true,'Carte professionnelle d''éducateur sportif'),
 ('Sport','Préparateur physique','preparation physique football performance',true,'Carte professionnelle d''éducateur sportif'),
 ('Sport','Professeur de danse','danse cours salsa hip hop classique',true,'Diplôme d''État ou dispense selon la danse enseignée'),
 ('Éducation','Professeur particulier','cours maths francais physique lycee college',false,''),('Éducation','Soutien scolaire','devoirs aide ecole primaire',false,''),
 ('Éducation','Cours de langues','anglais espagnol allemand arabe langue',false,''),('Éducation','Cours de musique','piano guitare chant solfege',false,''),
 ('Informatique','Développeur','site web application site internet',false,''),('Informatique','Graphiste','logo design affiche flyer',false,''),
 ('Informatique','Community manager','reseaux sociaux instagram contenu',false,''),('Informatique','Technicien informatique','ordinateur depannage virus pc reparation',false,''),
 ('Animaux','Toiletteur','toilettage chien chat',false,''),
 ('Animaux','Garde d''animaux','pet sitter chien chat pension',true,'Attestation de connaissances (ACACED) ou équivalent'),
 ('Animaux','Promeneur de chiens','promenade balade chien',false,''),
 ('Transport','Déménageur','demenagement carton camion',true,'Licence de transport de marchandises'),
 ('Transport','Livreur','livraison colis course',true,'Licence de transport si véhicule motorisé'),
 ('Transport','Transport de marchandises','fret camion utilitaire',true,'Licence de transport de marchandises'),
 ('Services administratifs','Secrétaire indépendant','secretariat courrier saisie facture',false,''),('Services administratifs','Aide aux démarches','papiers dossier formulaire administratif',false,''),
 ('Services administratifs','Traducteur','traduction document langue',false,'')
) v(c,n,k,r,p) join app.categories c on c.name=v.c;

insert into app.contents(slug,title,body) values
('mentions-legales','Mentions légales','Modèle à compléter avant l''ouverture au public.

## Éditeur
[À COMPLÉTER : nom ou raison sociale, adresse, SIRET, téléphone, e-mail]

## Directeur de la publication
[À COMPLÉTER]

## Hébergement
Site : [À COMPLÉTER : nom, adresse et téléphone de l''hébergeur]
Base de données : Supabase [À COMPLÉTER : région choisie, par exemple Union européenne]'),
('cgu','Conditions générales d''utilisation','Modèle à faire relire par un juriste avant l''ouverture au public.

## Rôle de la plateforme
La plateforme met en relation des clients et des professionnels indépendants. Le contrat de prestation est conclu directement entre eux. La plateforme n''encaisse aucun paiement.

## Comptes
L''inscription est réservée aux personnes de 18 ans et plus. Chacun fournit des informations exactes et protège son mot de passe. Un compte frauduleux peut être suspendu ; la décision est motivée et peut être contestée auprès de la plateforme.

## Professionnels
Chaque fiche est vérifiée avant sa mise en ligne. Les métiers réglementés doivent fournir un justificatif. La mention « Vérifié » signifie que l''équipe a contrôlé les justificatifs transmis ; elle ne garantit pas la qualité de la prestation.

## Réservation et annulation
Une réservation instantanée est confirmée immédiatement. Une demande devient ferme quand le professionnel la confirme. Le délai d''annulation est indiqué sur chaque fiche.

## Classement des résultats
Avec une ville, les résultats sont triés par distance, puis par note moyenne. Sans ville, ils sont triés par note, puis par ancienneté. Si une mise en avant payante est activée un jour, elle portera la mention « Sponsorisé ».

## Responsabilité et litiges
[À COMPLÉTER : responsabilité, médiateur de la consommation, droit applicable]'),
('confidentialite','Confidentialité et données personnelles','Modèle à compléter avant l''ouverture au public.

## Responsable du traitement
[À COMPLÉTER : identité et e-mail de contact]

## Données utilisées
- Compte : nom, e-mail, téléphone facultatif.
- Réservations et devis : prestation, date, adresse si le professionnel se déplace, message, photos jointes.
- Professionnels : informations de la fiche, SIRET, justificatifs.

## Pourquoi
Gérer les comptes, les rendez-vous et les devis (exécution du contrat), vérifier les professionnels et modérer les avis (intérêt légitime).

## Qui y a accès
Le professionnel voit le nom du client, son message et, une fois le rendez-vous confirmé, ses coordonnées. Les justificatifs ne sont visibles que par leur auteur et l''administration.

## Prestataires techniques
Supabase (base de données), Brevo (e-mails), geo.api.gouv.fr (recherche de villes), OpenStreetMap (fond de carte, seulement si vous ouvrez la carte).

## Durée
[À COMPLÉTER : durées de conservation]. La suppression du compte efface le profil ; les rendez-vous passés sont gardés sans votre nom ni votre adresse.

## Vos droits
Vous pouvez consulter, corriger, exporter et supprimer vos données dans Mon compte. Vous pouvez aussi saisir la CNIL (cnil.fr).

## Cookies
Le site n''utilise ni publicité ni mesure d''audience. Il garde seulement votre session de connexion, nécessaire au service.'),
('charte-avis','Charte des avis','## Qui peut donner un avis
Seul un client dont la prestation a eu lieu après une réservation sur la plateforme peut laisser un avis, une seule fois par rendez-vous. Aucune contrepartie n''est donnée.

## Ce qui est retiré
- Insultes, menaces, propos discriminatoires.
- Données personnelles (téléphone, adresse, nom complet d''un tiers).
- Contenu sans rapport avec la prestation, publicité.
- Avis frauduleux.

Une mauvaise note n''est jamais un motif de retrait.

## Comment on décide
Tout avis peut être signalé. Une personne l''examine et écrit le motif de sa décision, envoyé à l''auteur et à la personne qui a signalé. Le nombre d''avis retirés est affiché sur la fiche du professionnel.

## Ordre d''affichage
Du plus récent au plus ancien. La note est la moyenne simple des avis publiés.');
