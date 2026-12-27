# Caddie Cools
Aucune compilation. Fichiers : index.html (interface), app.js (logique), data.js (aliments, recettes, rayons),
sw.js (hors ligne), manifest.webmanifest, . Magasins, rayons et recettes : data.js. Après une mise à jour, changer la version dans sw.js.
Déploiement : importer le dépôt GitHub dans Vercel, préréglage « Other », sans build.
Test local : `python3 -m http.server` puis http://localhost:8000
Supabase : remplacer l'objet DB dans app.js (load/save).
Formats et prix des paquets : constante P dans data.js.
Icônes : dossier icons/ (à envoyer sur GitHub AVEC son dossier : glisser-déposer depuis un ordinateur).
Prix réels et ordre des rayons : engrenage en haut à droite.
