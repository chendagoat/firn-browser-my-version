# Firn Browser

[Visit the Firn website](https://firnbrowser.pages.dev/) · [Download Firn for Windows or macOS](https://github.com/themostsussybaka-oss/firn-browser/releases/tag/v0.1.8)

This repository contains the public download site. Browser installers are attached to GitHub Releases. Downloads are available for Windows 11 x64, Windows 11 ARM64 and Apple Silicon Macs with macOS 14 or newer. These builds are previews. Review the release notes and checksums before installation.

## Updates

Firn 0.1.2 and later check the signed [release feed](https://themostsussybaka-oss.github.io/firn-browser/updates/stable.json) on GitHub Pages. Downloads come from GitHub Releases. Users of older versions need one manual upgrade. Firn 0.1.8 adds drag-and-drop ordering for pins and bookmarks, an optional bookmarks bar and hover-only close buttons for regular tabs. Classic mode puts search below the tabs and gives the selected top tab a curved notch connected to the search field. Choose Windows-style controls to keep the conventional window buttons on the right. Vertical tabs keep their rounded highlight. From 0.1.4, choose **Restart to update** after downloading the update.

## Website

Cloudflare Pages serves the public site at [firnbrowser.pages.dev](https://firnbrowser.pages.dev/). GitHub Pages also serves the root of the main branch as a [mirror](https://themostsussybaka-oss.github.io/firn-browser/). Keep it running, because installed copies of Firn read their update feed from it. Open index.html locally to preview the site.

For each release, replace the old version throughout `index.html` and this README, then search both files for the old number. When `style.css` or `site.js` changes, raise its `?v=` number in `index.html`. Never edit `updates/stable.json` by hand, because it is signed.

Maintainers need Node.js, a POSIX shell and a Wrangler login with access to the `firnbrowser` project. To update the Cloudflare site, run these commands from the repository root after committing the changes to main.

```sh
out=$(mktemp -d)
git archive --format=tar HEAD index.html style.css site.js assets | tar -x -C "$out"
npx wrangler pages deploy "$out" --project-name firnbrowser --branch main
```

The site uses [Fraunces](assets/fraunces-LICENSE.txt), [Outfit](assets/outfit-LICENSE.txt) and [Caveat](assets/caveat-LICENSE.txt) under the SIL Open Font License.

The background painting is Albert Bierstadt’s *Sunrise, Yosemite Valley* (c. 1870).
