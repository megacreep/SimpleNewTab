# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Simple New Tab is a Chrome extension (Manifest V2) that replaces the default new tab page with a random background image selected from user-uploaded pictures.

## Development

This is a Chrome extension with no build process. To develop:
1. Open `chrome://extensions/` in Chrome
2. Enable "Developer mode"
3. Click "Load unpacked" and select this directory
4. Changes to files require clicking the refresh icon on the extension card

## Architecture

**Extension Entry Points:**
- `newtab.html` / `newtab.js` - New tab override that displays a random image from stored list
- `options.html` / `options.js` - Options page for managing uploaded images via drag-and-drop

**Storage:**
- Images are stored in the browser's persistent FileSystem API (`window.requestFileSystem`)
- Image URLs are tracked in `chrome.storage.local` under the key `imageList` (array of filesystem URLs)
- Files are named using MD5 hash of original filename (`js/md5.js`)

**Key Flow:**
1. User drags images onto options page → `options.js` saves to FileSystem and adds URL to `imageList`
2. New tab opens → `newtab.js` reads `imageList` and sets a random image as body background
