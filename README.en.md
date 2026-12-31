<img src="assets/logo.svg" alt="ImageViewer" width="80" height="80">

# ImageViewer

[简体中文](README.md) · [Privacy](docs/PRIVACY.md) · [MIT](LICENSE)

Open images in place in Chromium browsers. Zoom around the pointer, read tall screenshots from the top and jump to a detail with the minimap. The original file stays unchanged.

![The viewer showing an alpine illustration with the floating toolbar](assets/screenshots/viewer-en.png)

## Installation

### Install from a store (recommended)

- **Google Chrome** — [Install ImageViewer from the Chrome Web Store](https://chromewebstore.google.com/detail/odjlmhfelhkmicanbifammbdhdimhkam)
- **Microsoft Edge** — [Install ImageViewer from Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/noapnpoahahemcmojhiimbppglfdbdnm)

### Load an unpacked extension

1. Clone [this repository](https://github.com/chaofunchengfeng/ImageViewer) or extract the source archive.
2. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select the **extension** directory containing `manifest.json`. If you downloaded the packaged ZIP, extract it and select its root instead.

### After installation

Reload existing tabs. For local files, enable **Allow access to file URLs** in the extension's details.

Designed for desktop Chromium 120+ with Manifest V3. No runtime packages, compilation or account are required. The UI follows the browser language, with English and Simplified Chinese translations.

## View an image

- **Direct link** — Open an [example PNG](https://xiexukun.com/img/logo.69eeb3d3.png). ImageViewer detects image documents by content type, including addresses without an image suffix. Standard HTTP, HTTPS and permitted file URLs stay in the address bar.
- **On a web page** — Right-click an image and choose **View in ImageViewer**. Press Esc to return to the same tab, scroll position and form. Right-clicking an already active image document and selecting the menu item resets the view.
- **Data URL** — Open a standalone `data:image/…` URL. The extension switches the same tab to a temporary viewer. Reload works while the image is available. Back can return to the native image without triggering a redirect loop. A new data image in the same tab replaces the previous one.
- **Transparent image** — Press B for a checkerboard. The top left shows only the original dimensions (width × height). Move the pointer to reveal the controls.

### Long screenshots and panoramas

![Navigation frame over a long image](assets/screenshots/minimap-en.png)

A ratio of 2.5:1 or greater activates reading mode. Tall images start at the top, panoramas at the left. The shorter side fits the window without enlarging past 100% by default. When part of the image is off-screen, click the minimap to jump or drag its frame. Fit the whole image to hide it.

## Controls

| Input | Action |
| --- | --- |
| Double-click | Toggle 100% and fit. After manual zoom, return to fit |
| Wheel / left drag | Zoom at the pointer / pan |
| Ctrl + wheel | Browser zoom |
| H / V | Flip horizontally / vertically |
| [ / ] | Rotate 90° left / right |
| 0 / 1 / F | Fit the whole image / actual size / fill the viewport with cropping |
| + or = / − | Zoom in / out |
| Arrow keys | Pan |
| Home / End | Jump to the start / end of the longer axis |
| M / B | Toggle the minimap / checkerboard |
| Enter / R | Toggle full screen / reset the image |
| ? / Esc | Show shortcuts / dismiss help, exit full screen or close an overlay |

Click the extension icon or the sliders in the viewer to open [Settings](assets/screenshots/settings-en.png). Adjust the background, zoom step, double-click behavior, long-image mode, minimap and toolbar. Preferences are saved locally. The default toolbar hides after two seconds.

## Permissions and limits

- Site access to HTTP, HTTPS and optionally local files lets a small top-level script recognize image documents and receive the menu command. The viewer loads on demand.
- `contextMenus` provides the image menu. `storage` holds preferences and temporary data images. `webNavigation` detects top-level data images using a data-scheme filter. Chrome may display a browsing history warning. See the [privacy policy](docs/PRIVACY.md).
- When the in-page viewer cannot start, including on Chrome Web Store and Microsoft Edge Add-ons pages, the image menu tries a separate same-tab viewer for HTTP, HTTPS and data images. Press Esc to go back. Leaving the page may discard unsaved input.
- Browser-internal pages, sites that suppress the native menu, canvas drawings, CSS backgrounds, expired blob URLs and images with access restrictions may be unavailable. If an exclamation mark appears, check site access and reload.
- Supported formats follow the browser's image decoder. Animated images retain native playback. SVG is displayed as an image. Very large data URLs may exceed browser navigation or session storage limits. Open a local file instead. Closing the tab or restarting the browser releases temporary data.
- No server, analytics or remote scripts. Loading an image or its thumbnail may contact the original image host.

## Development

Loading `extension/` directly in Chrome or Edge uses the Chrome public key to pin the development ID to `odjlmhfelhkmicanbifammbdhdimhkam`. Use a separate browser profile to avoid conflicts with an installed copy sharing this ID.

The packaging script removes `key` only from the manifest inside the shared store ZIP. Loading the extracted ZIP locally does not pin the development ID.

Use Node.js 22+ for the optional tests. Playwright is a development dependency only.

```sh
npm ci
npm test
npx playwright install chromium --no-shell
npm run test:browser
npm run test:browser -- --en
```

Open [the fixture page](tests/fixtures/index.html) locally with file access enabled to try the native menu. The browser suite checks menu registration and sends the same content-script message programmatically. It also exercises HTTP images, local files, navigation, transforms and settings.

Run `node scripts/artwork.js` to rebuild the icons and store graphics. Pass `--screenshots` to the browser test to refresh the screenshots. To package on Windows, run `./scripts/package.ps1` in PowerShell. The ZIP in `dist/` contains only the contents of `extension/`.

[Store materials](docs/STORE.md) · [Artwork](docs/ARTWORK.md) · [Changelog](CHANGELOG.md)

Copyright © 2026 chaofunchengfeng. Released under the [MIT License](LICENSE).
