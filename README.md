# mod_thefacereport_style_finder (Joomla 4 / 5 / 6)

A 100% standalone, offline, GPLv2+ Joomla site module for eyewear stores, salons, barbershops, and editorial sites. Visitors can either answer four proportion questions (covering all 81 lookup paths) or switch directly among six face shapes (Oval, Round, Square, Heart, Diamond, Oblong) to read practical eyewear, hairstyle, beard, and avoid guidance.

Zero external network requests, zero third-party CDNs, zero photo uploads, and zero frontend credit backlinks.

## Features

- **Native Joomla 4.2+, 5.x & 6.x Architecture:** Built with Joomla's modern PSR-4 service provider (`services/provider.php`), `AbstractModuleDispatcher`, `StyleFinderHelper`, and `WebAssetManager`.
- **100% Offline Bundled Dataset:** All 4 proportion questions, all 81 lookup paths, and all 6 structured style guides are bundled locally in `data/style-finder-data.json`.
- **Interactive Tabs & Themes:** Includes Eyewear, Hairstyles (Women's & Men's cuts), Beard, and Avoid tabs plus Paper (light) and Obsidian (dark) themes configurable in Joomla Module Manager.
- **Accessible & Progressive:** Works with semantic server-rendered fallback HTML even when JavaScript is disabled.
- **Joomla Update Server Ready:** Ships with a verified SHA-256 `updates.xml` feed.

## Installation

1. Download `mod_thefacereport_style_finder-1.0.0.zip` from [Releases](https://github.com/TaroSchenker/joomla-mod-the-face-report/releases/tag/v1.0.0).
2. In Joomla Administrator, open **System -> Install -> Extensions** and upload the ZIP archive.
3. Open **Content -> Site Modules -> New -> The Face Report Style Finder**, pick a template position, select Paper (light) or Obsidian (dark) theme, and publish.

## Resources & License

- Website: https://thefacereport.com/
- Live Face Shape Demo: https://thefacereport.com/tools/face-shape
- Developer Documentation: https://thefacereport.com/developers
- Privacy & Support: https://thefacereport.com/privacy
- License: GNU General Public License v2.0 or later (`LICENSE.txt`)
