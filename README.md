# SPO Explorer

![Node.js](https://img.shields.io/badge/Node.js-22%20%7C%2024%20%7C%2026-green)
![SPFx](https://img.shields.io/badge/SPFx-1.24.2-blue)
![React](https://img.shields.io/badge/React-18.3.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![Fluent UI](https://img.shields.io/badge/Fluent%20UI-8.125.11-purple)
![Heft](https://img.shields.io/badge/Heft-1.3.2-orange)
![License](https://img.shields.io/badge/License-AGPL--3.0--or--later-green)

SharePoint Framework (SPFx) extension by [Helvety](https://helvety.com) for browsing, searching, and favoriting SharePoint Online sites across your tenant. The extension displays a "Sites available to you" button in the top placeholder, which opens a panel with a searchable list of up to 500 SharePoint sites the current user can access.

- **100% Free** - Fully free for all users, with no paid tiers and no tenant-based limits.
- **Privacy First** - All data processing happens client-side. Favorites and settings stay in browser `localStorage`, the sites list is stored in `sessionStorage` and reused for up to 5 minutes, and the extension only calls the SharePoint Search API for site discovery. See the [Privacy Policy](https://helvety.com/privacy).
- **Product page:** [helvety.com/solutions/helvety-spo-explorer](https://helvety.com/solutions/helvety-spo-explorer)

## Screenshots

The screenshots show sample sites.

### Light Theme

![SplitButton - Light Theme](https://raw.githubusercontent.com/Helvety-by-Rubin/SharePoint-Online-Explorer/main/public/screenshots/1%20-%20SplitButton.png)
*Navigation bar with split button in light theme*

![Panel - Light Theme](https://raw.githubusercontent.com/Helvety-by-Rubin/SharePoint-Online-Explorer/main/public/screenshots/2%20-%20Panel.png)
*Sites panel displaying available sites in light theme*

![Settings](https://raw.githubusercontent.com/Helvety-by-Rubin/SharePoint-Online-Explorer/main/public/screenshots/3%20-%20Settings.png)
*Settings panel for customizing display preferences*

![Search](https://raw.githubusercontent.com/Helvety-by-Rubin/SharePoint-Online-Explorer/main/public/screenshots/4%20-%20Search.png)
*Search functionality with highlighted matches*

![Quick Access Favorites](https://raw.githubusercontent.com/Helvety-by-Rubin/SharePoint-Online-Explorer/main/public/screenshots/5%20-%20QuickAccessFavorites.png)
*Quick access dropdown menu showing favorite sites*

### Dark Theme

![SplitButton - Dark Theme](https://raw.githubusercontent.com/Helvety-by-Rubin/SharePoint-Online-Explorer/main/public/screenshots/6%20-%20DarkThemeSplitButton.png)
*Navigation bar with split button in dark theme*

![Panel - Dark Theme](https://raw.githubusercontent.com/Helvety-by-Rubin/SharePoint-Online-Explorer/main/public/screenshots/7%20-%20DarkThemePanel.png)
*Sites panel displaying available sites in dark theme*

## Features

- **Site Discovery** - Automatically fetches and displays up to 500 SharePoint sites the current user has access to
- **Real-time Search** - Search across site titles, descriptions, and URLs with highlighted matches
- **Favorites Management** - Mark frequently used sites as favorites for quick access
- **Quick Access Menu** - Dropdown menu from the navbar button showing favorite sites
- **Settings Panel** - Customize display preferences:
  - Show/hide full URLs
  - Show/hide partial URLs (path only)
  - Show/hide site descriptions
  - Open sites in new tab vs current tab
- **About Tab** - App description (including permission-context note), contact (contact@helvety.com), links, version and build date
- **SharePoint Search API** - Uses SharePoint Search API to fetch up to 500 sites the user has access to (no additional permissions required)
- **Performance Optimized** - 5-minute caching per browser tab, React.memo optimizations, and efficient rendering
- **Accessibility** - Full keyboard use (arrow keys, Home, and End move through the sites, Enter opens one, Tab reaches its buttons), ARIA labels, and screen reader support
- **Theme Aware** - Automatically adapts to SharePoint light/dark themes
- **Error Handling** - Comprehensive error handling with user-friendly messages

## How It Works

1. **Deployment** - Upload the `.sppkg` to your **tenant** App Catalog and enable the app
2. **Add to all sites** - When prompted, select **"Enable this app and add it to all sites"** so the extension appears on every site in your tenant automatically (no per-site installation needed)
3. **Usage** - On any SharePoint site, click the "Sites available to you" button in the top navigation bar
4. **Explore** - Browse, search, and favorite sites from the panel
5. **Customize** - Adjust display preferences in the Settings tab, or view app info in the About tab

**Note:** When deployed tenant-wide, the extension does **not** appear in "Add an app" / Site contents—it is activated on all sites by the Tenant Wide Extensions list. Allow up to ~20 minutes after first deployment for it to appear everywhere.

**Where the extension appears:** "Add to all sites" means the extension is *registered* for all sites, but it **only renders** on pages that support the Top placeholder. It appears on **modern site home pages** and other modern pages that use the standard SharePoint shell (e.g. `https://tenant.sharepoint.com/sites/SiteName`). It does **not** appear on classic SharePoint pages, modern list or library views when opened directly, or some modern application pages (e.g. Site Contents). So the button shows on "all sites" when you are viewing such a supported page.

**Supported cloud:** The extension supports the Microsoft 365 commercial cloud (`*.sharepoint.com`).

## Download

The packaged SharePoint solution (`.sppkg`) is published on [GitHub Releases](https://github.com/Helvety-by-Rubin/SharePoint-Online-Explorer/releases/latest). Download `helvety-spo-explorer-2.3.0.9.sppkg` from the latest release and upload it to your tenant App Catalog as described below.

## Deployment

- **First-time setup:** Upload the solution package to your **tenant** App Catalog (not a site collection app catalog). When enabling the app, check **"Enable this app and add it to all sites"** so the extension runs on all sites. Propagation can take up to about 20 minutes.
- **Updates:** Upload the newer package under the same file name as the one in the App Catalog, so it replaces the old version. When enabling it, keep **"Enable this app and add it to all sites"** selected: "Only enable this app" turns off "Added to all sites". The existing entry in Tenant Wide Extensions is kept. If you do see duplicate entries, remove them from the App Catalog → Site contents → **Tenant Wide Extensions** list.
- **Verification:** In the App Catalog site, go to Site contents → **Tenant Wide Extensions** to confirm an entry for "HelvetySpoExplorer" exists.

**App Catalog listing:** Title, icon, description, and screenshots in the App Catalog come from `config/package-solution.json` and assets in `sharepoint/assets/` (currently the icon `appicon-96.png`, 96×96; no screenshots are set). After uploading the `.sppkg`, set **Support URL** (and **Publisher** if it is still blank) once in the app’s details in the App Catalog UI—these are not in the manifest.

**Pre-deployment:** Run `npm run predeploy` to run format check, type check, lint, and production build (no test suite).

## Troubleshooting

If the extension does not show on some sites:

- **Propagation delay:** After first enabling "Add to all sites", wait up to **~20 minutes** for the Tenant Wide Extensions list to propagate before expecting the extension everywhere.
- **Tenant Wide Extensions:** In App Catalog → Site contents → **Tenant Wide Extensions**, confirm there is exactly **one** entry for "HelvetySpoExplorer" (ComponentId `3f9d14c6-c154-4aaf-bcb9-b1f3c064fd4c`). Remove any duplicate or old entries.
- **Page type:** The extension only runs on modern pages that provide the Top placeholder (e.g. site home). It does not run on classic pages or modern list/library views—see "Where the extension appears" under How It Works.
- **Script loading:** On a site where the extension is missing, open **F12 → Network**, reload the page, and check that the extension’s script requests succeed (e.g. 200). Check **Console** for CSP or script errors. If you host assets on an external CDN, ensure that CDN is allowed in **SharePoint Admin Center → Advanced → Script sources** (or equivalent).
- **Extension not loading / Script error for componentId / "spfx:" or "relative-path.invalid" in console:** If you are running `heft start`, open the site only via the URL provided by the dev server (with debug manifest). If you are testing the deployed app, upload the latest .sppkg to the App Catalog, update the app, wait a few minutes, and hard-refresh the site so the tenant uses the new version instead of an old one (e.g. 1.0.0.7).

## Tech Stack

This project is built with modern web technologies:

- **SharePoint Framework 1.24.2** - Microsoft's framework for building SharePoint extensions
- **React 18.3.1** - UI library
- **TypeScript 5.8** - Type-safe JavaScript
- **Fluent UI 8.125.11** - Microsoft's design system (formerly Office UI Fabric)
- **Heft 1.3.2** - Build system from Rush Stack
- **SharePoint Search API** - For site discovery and data fetching

## Architecture & Performance

This application is built with performance and code quality in mind:

- **Service Layer Architecture** - Separated business logic into services for maintainability
- **Custom Hooks** - Reusable React hooks for common patterns (sites, favorites, settings)
- **Type Safety** - Comprehensive TypeScript types with explicit return types throughout
- **Error Handling** - User-friendly messages for permission, network, and throttling errors, with operation names and HTTP status codes in diagnostics. The extension omits raw exceptions, response bodies, site URLs and login names
- **Performance Optimizations** - React.memo, useCallback, and useMemo
- **Caching Strategy** - 5-minute `sessionStorage` cache for site data, per user and browser tab, to reduce API calls; refresh discards the previous entry before requesting new results. Without a login name, the extension skips browser storage for sites, favorites and settings
- **SharePoint Search Integration** - Uses SharePoint Search API for reliable and consistent site discovery across tenants
- **Code Organization** - Modular architecture with extracted utilities, shared service patterns, and reusable components
- **Accessibility** - Full keyboard use (arrow keys, Home, and End move through the sites, Enter opens one, Tab reaches its buttons), ARIA labels, and screen reader support
- **Code Quality** - Reduced duplication, simplified complex functions, improved type safety, and consistent patterns

## Developer

Developed and maintained by [Helvety by Rubin](https://helvety.com). Engineered, Designed & Made in Switzerland.

- Product page: [helvety.com/solutions/helvety-spo-explorer](https://helvety.com/solutions/helvety-spo-explorer)
- Website: [helvety.com](https://helvety.com)
- Legal: [Privacy Policy](https://helvety.com/privacy) · [Terms of Service](https://helvety.com/terms) · [Impressum](https://helvety.com/impressum)
- Contact: [contact@helvety.com](mailto:contact@helvety.com)

## License & Usage

SPO Explorer is open source and released under the GNU Affero General Public License version 3 or later (AGPL-3.0-or-later).

You may use, study, modify, and redistribute this software under AGPL-3.0-or-later. If you distribute a modified version (or offer one as a network service), you must provide the corresponding source under the same license.

This software is provided **AS IS**, without warranty of any kind, express or implied. By using this software, you accept that the authors and copyright holders are not liable for claims, damages, or other liability.

See [LICENSE](./LICENSE) for the full legal text.

## Version History

| Version | Date             | Comments                    |
| ------- | ---------------- | --------------------------- |
| 2.3.0.9 | January 1, 2027 | Keep favorites and cached sites separate per user, limit cache reuse to five minutes, and reuse site ordering during search |
| 2.3.0.8 | December 28, 2026 | Search matches are highlighted in the colors of the site's theme, and site rows show their keyboard focus in that color; corrected the update instructions |
| 2.3.0.7 | December 28, 2026 | A failed load shows the reason and a Refresh button; sites are kept for 5 minutes per browser tab; a notice appears when more than 500 sites are found; styles no longer affect SharePoint's own buttons |
| 2.3.0.6 | December 22, 2026 | Arrow keys, Home, and End move through the sites; Enter on a favorite or new-tab button no longer opens the site; opening a site in a new tab no longer also changes the current tab; App Catalog title is now SPO Explorer |
| 2.3.0.5 | December 22, 2026 | Favorites and settings no longer expire 180 days after the last change |
| 2.3.0.4 | December 22, 2026 | Fix constant background re-rendering that kept the browser busy on every page with the navigation bar; consistent SPO Explorer name, corrected screen reader labels, and unused code removed |
| 2.3.0.3 | December 21, 2026 | Dependency maintenance: refresh transitive packages and patch development-only security advisories; no functional change |
| 2.3.0.2 | December 16, 2026 | Dependency maintenance: refresh Prettier and patched transitive build packages; no functional change |
| 2.3.0.1 | December 12, 2026 | Dependency maintenance: refresh Prettier, css-loader, and eslint-config-prettier within their current majors; no functional change |
| 2.3.0.0 | December 5, 2026 | Upgrade to SPFx 1.24.2 and React 18.3.1; GitHub home moved to Helvety-by-Rubin/SharePoint-Online-Explorer |
| 2.2.0.0 | March 15, 2026   | Minor version bump and fresh package rebuild |
| 2.1.0.0 | March 15, 2026   | Security and lifecycle hardening: strict SharePoint HTTPS URL allowlist for navigation/data, Application Customizer placeholder lifecycle improvements for modern navigation, ThemeProvider-based theme updates, expanded localization coverage, and logging redaction/context improvements |
| 0.0.1   | January 27, 2026 | Initial release with comprehensive code quality improvements: reduced duplication, simplified complex functions, improved type safety, unified error handling, and optimized performance |
| 0.0.1   | January 28, 2026 | Fixed SharePoint packaging issues: removed invalid JSON comments from manifest; ClientSideInstance.xml was temporarily removed from packaging (re-added in 1.0.0.5 for tenant-wide deployment) |
| 1.0.0.3 | January 28, 2026 | Version bump to 1.0.0.3 - build verification and code quality improvements |
| 1.0.0.3 | January 28, 2026 | Added screenshots section to README showcasing application features in both light and dark themes |
| 1.0.0.3 | January 28, 2026 | Comprehensive code quality improvements: enhanced type safety with improved type guards and narrowing, optimized React.memo with custom comparison functions, improved error recovery logic, enhanced documentation with examples and edge cases, and updated UI text for clarity |
| 1.0.0.5 | February 3, 2026 | Tenant-wide deployment: added ClientSideInstance.xml to package so "Enable this app and add it to all sites" registers the extension on all sites automatically; extension no longer requires per-site installation |
| 1.0.0.6 | February 3, 2026 | Version bump; documentation updated for tenant-wide deployment (README How It Works, Deployment section, version history) |
| 1.0.0.6 | February 3, 2026 | Documentation: clarified where extension appears (modern pages with Top placeholder only; not classic or list/library views); added Troubleshooting section (propagation, Tenant Wide Extensions, page type, script loading) |
| 1.0.0.7 | February 3, 2026 | Version bump to 1.0.0.7 |
| 1.0.0.8 | February 3, 2026 | App Catalog metadata: title, icon (96×96), screenshots, categories in package-solution.json; assets in sharepoint/assets |
| 1.0.1.0 | February 3, 2026 | Version bump to 1.0.1.0; app icon from Helvety branding (96×96 PNG in sharepoint/assets); removed prepare-app-catalog-assets script; docs updated |
| 1.0.1.1 | February 3, 2026 | About tab: app description, contact (contact@helvety.com), version and build date; build-info injection script (prebuild/prestart) |
| 1.0.1.2 | February 3, 2026 | Version bump; app icon renamed to appicon-96.png (cache bust); screenshots removed from package |
| 1.0.1.3 | February 3, 2026 | About tab simplified; docs and comments updated |
| 1.0.1.4 | February 4, 2026 | Code cleanup: removed unused dependencies (@tanstack/react-table, react-window, @types/react-window) |
| 1.0.1.5 | February 4, 2026 | Pre-deployment maintenance release |

## Disclaimer

**THIS CODE IS PROVIDED _AS IS_ WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING ANY IMPLIED WARRANTIES OF FITNESS FOR A PARTICULAR PURPOSE, MERCHANTABILITY, OR NON-INFRINGEMENT.**
