# Jellyfin Wrapped

Bilan annuel personnel en français pour Jellyfin Server 12.4.0. Version expérimentale 0.2.0, compilée et testée sur des données synthétiques. Validation sur un serveur réel encore nécessaire.

Le tableau de bord présente la durée cumulée, les jours actifs, la répartition films, épisodes et musique, le mois le plus actif et les cinq titres les plus lus en durée. Les relectures comptent. Les titres identiques du même type sont regroupés. Les épisodes sont classés individuellement.

## Aperçu local

Avec Node.js 22 ou supérieur, exécuter `node demo.mjs`, puis ouvrir `demo.html`. La démo fonctionne hors ligne avec des données fictives.

## Installation manuelle sur un serveur de test

1. Installer et activer [Playback Reporting](https://github.com/jellyfin/jellyfin-plugin-playbackreporting) depuis le catalogue Jellyfin. Vérifier la rétention de l’historique. Une année complète exige de conserver toutes les séances correspondantes. Les lectures absentes ne peuvent pas être reconstituées.
2. Avec le SDK .NET 10, exécuter `dotnet build Wrapped.csproj -c Release`.
3. Sauvegarder la configuration du serveur. Créer un dossier `Wrapped_0.2.0.0` dans le dossier des plugins Jellyfin et y copier uniquement `bin/Release/net10.0/Wrapped.dll`. Sur Docker, utiliser le volume persistant de configuration. Le serveur fournit SQLite et les bibliothèques Jellyfin.
4. Redémarrer Jellyfin. Depuis le tableau de bord administrateur, ouvrir les extensions installées, puis Jellyfin Wrapped. Choisir une année et comparer les totaux avec Playback Reporting.
5. Pour désinstaller, arrêter Jellyfin, retirer le dossier Wrapped créé à l’étape 3 puis redémarrer.

## Données et limites

Avec [File Transformation](https://github.com/IAmParadox27/jellyfin-plugin-file-transformation) actif, chaque compte dispose du bouton Mon Wrapped sur l’accueil Jellyfin Web. Une invitation apparaît en décembre une fois par compte, serveur, navigateur et année selon la date locale. Effacer le stockage du navigateur réinitialise ce choix. Les clients natifs ou embarquant leur propre interface web peuvent ne pas afficher cette intégration. La page de configuration reste réservée aux administrateurs. La route authentifiée `GET /Wrapped/{year}` renvoie les agrégats journaliers du seul compte connecté, sans paramètre utilisateur. La base `playback_reporting.db` est ouverte en lecture seule. La date utilisée est celle enregistrée par Playback Reporting, sans conversion de fuseau. Aucun service externe ni suivi analytique. Le schéma SQLite de Playback Reporting peut évoluer.

## Vérification

- `dotnet run --project tests` sous Windows utilise le fournisseur SQLite système sur une base temporaire. Vérifie les bornes annuelles, les durées, les profils distincts et les données absentes.
- `node demo.mjs` vérifie les calculs JavaScript et génère la démo.

Les tests ne couvrent pas encore l’intégration du tableau de bord ni l’authentification sur serveur réel. Projet indépendant de Jellyfin.

