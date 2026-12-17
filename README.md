<div align="center">
  <img src="assets/logo.svg" width="112" alt="Logo Jellyfin Wrapped">
  <h1>Jellyfin Wrapped</h1>
  <p>Ton année de films, séries et musique en six stories animées.</p>

[![Version](https://img.shields.io/github/v/release/WinstoneDev/Jellyfin-Wrapped?include_prereleases&label=version&color=7546ff)](https://github.com/WinstoneDev/Jellyfin-Wrapped/releases)
[![Étoiles](https://img.shields.io/github/stars/WinstoneDev/Jellyfin-Wrapped?style=flat&label=stars&color=dfff68)](https://github.com/WinstoneDev/Jellyfin-Wrapped/stargazers)
[![Téléchargements](https://img.shields.io/github/downloads/WinstoneDev/Jellyfin-Wrapped/total?label=t%C3%A9l%C3%A9chargements&color=ff96c9)](https://github.com/WinstoneDev/Jellyfin-Wrapped/releases)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-23bda8)](LICENSE)
[![Jellyfin 12.4.0](https://img.shields.io/badge/Jellyfin-12.4.0-258cd1)](https://jellyfin.org/)

[Installation](#installation) · [Utilisation](#utilisation) · [Dépannage](#dépannage) · [Développement](#développement)

<img src="assets/cover.png" width="30%" alt="Ouverture du bilan annuel">
<img src="assets/time.png" width="30%" alt="Durée et jours actifs">
<img src="assets/months.png" width="30%" alt="Activité mensuelle">

*Aperçu sur données fictives · Interface en français*
</div>

Chaque compte retrouve son bilan sur l’accueil de Jellyfin Web avec **Mon Wrapped**. En décembre, une invitation apparaît une fois par compte, serveur, navigateur et année. Tu peux revoir les années précédentes tant que le serveur conserve leur historique.

## Installation

La version expérimentale 0.3.0 cible **Jellyfin Server 12.4.0**. Il faut un compte administrateur pour installer les extensions. Les utilisateurs accèdent ensuite à leur propre bilan depuis l’accueil.

### 1. Activer l’historique

Dans le tableau de bord, ouvre **Extensions → Catalogue** et installe [Playback Reporting](https://github.com/jellyfin/jellyfin-plugin-playbackreporting). Règle la conservation des données pour couvrir la période souhaitée. Le suivi commence à l’activation du plugin.

### 2. Ajouter le catalogue Wrapped

Dans **Extensions → Dépôts**, ajoute un dépôt nommé **Jellyfin Wrapped** avec cette URL et enregistre.

```text
https://raw.githubusercontent.com/WinstoneDev/Jellyfin-Wrapped/main/manifest.json
```

Retourne au catalogue, ouvre **Jellyfin Wrapped** et installe la version compatible avec ton serveur. Garde le dépôt pour recevoir les mises à jour.

### 3. Afficher le bouton sur l’accueil

1. Installe [File Transformation](https://github.com/IAmParadox27/jellyfin-plugin-file-transformation) en suivant le guide de son dépôt. Cette extension permet à Wrapped de charger son interface dans Jellyfin Web.
2. Redémarre Jellyfin après les installations. Sur TrueNAS ou Docker, redémarre l’application Jellyfin.
3. Recharge la page avec **Ctrl + Maj + R** et ouvre **Mon Wrapped** en bas à droite. Si le bouton manque, applique la règle manuelle ci-dessous.

Les administrateurs peuvent aussi ouvrir **Extensions → Mes extensions → Jellyfin Wrapped** pour accéder à leur propre bilan.

## Utilisation

Le bilan présente l’année choisie, la durée de lecture et les jours actifs, la répartition par type, le mois record, le classement des titres et un résumé final.

| Action | Commande |
| --- | --- |
| Avancer ou revenir | Balaye horizontalement, touche un côté de la story ou utilise ← et → |
| Aller directement à un écran | Sélectionne une barre de progression en haut |
| Faire une pause | Appuie sur le bouton de pause |
| Changer d’année | Ouvre le sélecteur en haut |
| Recommencer | Choisis **Revoir mon année** sur le dernier écran |

Si ton appareil demande de réduire les animations, le bilan démarre en pause et tu peux avancer à ton rythme.

## Dépannage

### Le bouton manque sur l’accueil

Vérifie que File Transformation est actif et que tu utilises le client web servi par ton serveur. Certaines applications natives embarquent leur propre interface.

Si le chargement automatique échoue, ajoute une transformation de texte dans File Transformation pour `index.html`. Recherche `</body>` et utilise le remplacement suivant.

```html
<script type="module" src="../Wrapped/ui.js?v=030"></script></body>
```

Si une règle modifie déjà cette balise, insère uniquement le script avant sa balise de fermeture en conservant les autres scripts. Pour une ancienne règle Wrapped, actualise la valeur de `v` dans le script existant. Enregistre et force le rechargement du navigateur.

### Le bilan est vide

Vérifie l’année sélectionnée, les lectures du compte et la conservation des données dans Playback Reporting. Les séances antérieures au suivi ou déjà purgées sont irrécupérables depuis cette base.

### Les totaux diffèrent de mes attentes

Les relectures comptent. Chaque séance est attribuée à sa date de début telle que Playback Reporting l’enregistre. Les titres identiques du même type sont regroupés et chaque épisode est classé individuellement. Les durées affichées sont arrondies à la minute inférieure à partir de 60 secondes.

## Confidentialité

Le serveur ouvre `playback_reporting.db` en lecture seule. La route authentifiée `GET /Wrapped/{year}` utilise l’identité de la session et renvoie ses agrégats journaliers. L’interface calcule les classements dans le navigateur. Les données de lecture restent entre le navigateur et le serveur Jellyfin. Le navigateur mémorise localement l’affichage de l’invitation de décembre.

## Développement

Avec Node.js 22+ et le SDK .NET 10, à la racine du dépôt, lance les commandes suivantes.

```sh
node demo.mjs
dotnet build Wrapped.csproj -c Release
```

Ouvre `demo.html` dans ton navigateur pour essayer les stories hors ligne. La compilation produit `bin/Release/net10.0/Wrapped.dll`.

- `dotnet run --project tests` vérifie sous Windows les périodes, les totaux et l’isolation des comptes avec SQLite.
- `node tests/browser.mjs test.html` génère un scénario web avec deux comptes simulés. Ouvre le fichier dans Chrome et vérifie que le corps du document porte `data-result="passed"`.

Pour signaler un problème, ouvre un [ticket](https://github.com/WinstoneDev/Jellyfin-Wrapped/issues) avec les versions du serveur, du client et des extensions. Masque les informations personnelles sur les captures.

## Licence

[MIT](LICENSE) © 2026 WinstoneDev. Projet communautaire indépendant de Jellyfin.
