<?php
// Modèle. Copier ce fichier sous le nom « config-smtp.php » dans le même dossier, puis remplir les valeurs.
// config-smtp.php n'est jamais versionné (voir .gitignore) et ne doit jamais se trouver dans le dossier web (www/).
//
// Adresse d'envoi : une adresse e-mail de l'hébergement OVH (offre Perso, 10 adresses), par exemple contact@tfbs.fr.
// Serveur et port : à vérifier dans l'espace client OVH le jour de la mise en ligne (rubrique E-mails).

return [
    'hote' => 'ssl0.ovh.net',
    'port' => 465,             // connexion chiffrée dès le départ (SSL/TLS)
    'chiffrement' => 'ssl',    // 'ssl' pour le port 465, 'tls' pour le port 587 (STARTTLS)
    'utilisateur' => 'contact@tfbs.fr',
    'mot_de_passe' => 'A-REMPLACER',
    'destinataire' => 'contact@tfbs.fr',
    // Numéro donné au visiteur si l'envoi échoue, par exemple '06 00 00 00 00'. Vide : pas de numéro dans le message.
    'telephone' => '',
];
