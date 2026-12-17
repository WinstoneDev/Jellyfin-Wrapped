<div align="center">
  <img src="assets/logo.svg" width="112" alt="Jellyfin Wrapped logo">
  <h1>Jellyfin Wrapped</h1>
  <p>Your year in movies, TV shows and music in six animated stories.</p>

[![Version](https://img.shields.io/github/v/release/WinstoneDev/Jellyfin-Wrapped?include_prereleases&label=version&color=7546ff)](https://github.com/WinstoneDev/Jellyfin-Wrapped/releases)
[![Stars](https://img.shields.io/github/stars/WinstoneDev/Jellyfin-Wrapped?style=flat&label=stars&color=dfff68)](https://github.com/WinstoneDev/Jellyfin-Wrapped/stargazers)
[![Downloads](https://img.shields.io/github/downloads/WinstoneDev/Jellyfin-Wrapped/total?label=downloads&color=ff96c9)](https://github.com/WinstoneDev/Jellyfin-Wrapped/releases)
[![MIT License](https://img.shields.io/badge/license-MIT-23bda8)](LICENSE)
[![Jellyfin 12.4.0](https://img.shields.io/badge/Jellyfin-12.4.0-258cd1)](https://jellyfin.org/)

[Installation](#installation) · [Using Wrapped](#using-wrapped) · [Troubleshooting](#troubleshooting) · [Development](#development)

<img src="assets/cover.png" width="30%" alt="Opening story">
<img src="assets/time.png" width="30%" alt="Playback time and active days">
<img src="assets/months.png" width="30%" alt="Monthly playback chart">

*Preview with sample data*
</div>

Open **My Wrapped** on the Jellyfin Web home screen to see your personal recap. In December, each account gets one invitation per server, browser and year. You can revisit earlier years as long as your server retains the history.

## Installation

The 0.3.1 prerelease targets **Jellyfin Server 12.4.0**. An administrator installs the plugins once for everyone.

### 1. Enable playback history

Open **Dashboard → Plugins → Catalog** and install [Playback Reporting](https://github.com/jellyfin/jellyfin-plugin-playbackreporting). Set the retention period to cover the years you want to review. Tracking starts when the plugin becomes active.

### 2. Add the Wrapped repository

Under **Plugins → Repositories**, add **Jellyfin Wrapped** with the following URL and save.

```text
https://raw.githubusercontent.com/WinstoneDev/Jellyfin-Wrapped/main/manifest.json
```

Return to the catalog, select **Jellyfin Wrapped** and install the compatible version. Keep the repository enabled for updates.

### 3. Enable home screen access

1. Follow the [File Transformation installation guide](https://github.com/IAmParadox27/jellyfin-plugin-file-transformation) to load Wrapped in Jellyfin Web.
2. Restart Jellyfin. On TrueNAS or Docker, restart the Jellyfin app or container.
3. Hard-refresh with **Ctrl + Shift + R** and select **My Wrapped** in the bottom right corner. If the button is missing, see [Troubleshooting](#troubleshooting).

Administrators can also open their own recap under **Plugins → My Plugins → Jellyfin Wrapped**.

## Using Wrapped

The six stories cover your year, playback time and active days, favorite category, busiest month, top titles and final summary.

| Action | Control |
| --- | --- |
| Move between stories | Swipe, tap either side or press ← or → |
| Jump to a story | Select a progress bar at the top |
| Pause or resume | Select the playback button |
| Change years | Use the year selector |
| Start again | Select **Replay my year** on the final story |

With reduced motion enabled, stories start paused.

### Language

Starting with 0.3.1, Wrapped uses the first supported language in the browser’s preferred language list on each device. This usually follows the operating system. English, French, German and Spanish are available, with English as the fallback. Reload after changing language preferences. Media titles keep their library names.

## Troubleshooting

### Missing button or outdated interface

Check that File Transformation is active and that you are using Jellyfin Web served by your server. Some native clients bundle their own interface.

If automatic loading fails, add a text transformation for `index.html`. Find `</body>` and replace it with the following HTML.

```html
<script type="module" src="../Wrapped/ui.js?v=0310"></script></body>
```

If a rule already handles this tag, keep existing scripts such as Spotlight and insert the Wrapped script before the closing tag. When upgrading an existing manual installation, change only the Wrapped query string to `?v=0310` after the new version is active. Save and hard-refresh the browser.

### Empty recap

Check the selected year, the account’s playback history and the retention period in Playback Reporting. Wrapped cannot recover deleted sessions or activity from before tracking began.

### Unexpected totals

Replays count. Each session belongs to its recorded start date. Titles with the same name and media type are grouped together. Episodes rank individually. Durations of at least one minute round down to whole minutes.

## Privacy

The server opens `playback_reporting.db` in read-only mode. The authenticated `GET /Wrapped/{year}` endpoint returns daily aggregates for the signed-in user. The browser calculates rankings locally. Playback data stays between the client and the Jellyfin server. Local storage records whether the December invitation has appeared.

## Development

From the repository root, use Node.js 22+ and the .NET 10 SDK.

```sh
node demo.mjs
dotnet build Wrapped.csproj -c Release
```

Open `demo.html` in a browser to preview the stories offline. The build produces `bin/Release/net10.0/Wrapped.dll`.

- Run `dotnet run --project tests` on Windows to check date boundaries, totals and account isolation with SQLite.
- Run `node tests/browser.mjs test.html` to generate a two-account simulation. Open the file in Chrome and check that the body has `data-result="passed"`.

[Report an issue](https://github.com/WinstoneDev/Jellyfin-Wrapped/issues) with your server, client and plugin versions. Remove personal information from screenshots.

## License

[MIT](LICENSE) © 2026 WinstoneDev. This community project is independent of Jellyfin.
