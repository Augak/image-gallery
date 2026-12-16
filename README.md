# Image Gallery

A private, browser-local photo collection for one device. Add images, search filenames, write captions, and remove items. Image files are stored in IndexedDB on the current browser; they are not uploaded to a server.

## Features

- Import multiple image files from a device.
- Persistent local storage using IndexedDB.
- Search by filename and caption.
- Edit captions and remove individual images.
- Export a JSON backup containing image data.
- Import a previously exported backup.
- Responsive layout, keyboard-operable controls and screen-reader status messages.

## Run locally

Open `index.html` in a modern browser or serve the folder:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Use a current browser with IndexedDB enabled.

## Deploy to Vercel

Import this repository as a static site. Leave the framework preset as **Other**, build command empty, and output directory as the repository root. No environment variables or server functions are needed.

## Privacy and storage

- Images and captions stay in the browser's IndexedDB database on this device and browser profile.
- The site has no account, analytics, tracking pixel or upload endpoint.
- Clearing browser site data, using private browsing, uninstalling the browser or changing devices can remove or hide the collection.
- Export a backup before clearing browser data or changing devices.
- The JSON backup contains the original image bytes. Treat it like the photos themselves and store it securely.
- Browser storage can be limited or evicted by the browser. This app cannot guarantee permanent archival storage.

## Limitations

This is a single-device gallery, not a cloud album or collaborative service. It does not synchronize across browsers, generate public share links, or provide server-side access control. Large photo libraries depend on the available storage and memory of the device.

## Test checklist

1. Add JPG, PNG and WebP images.
2. Reload the page and confirm images remain.
3. Search by filename and caption.
4. Edit a caption, reload, and confirm it persists.
5. Export a backup, clear the gallery, then import the backup.
6. Delete one image and verify it remains deleted after reload.

## Maintainer

Kastine Augak

---

## Project guide

![Image Gallery — local archive mark](docs/image-gallery-mark.svg)

A static, local-first photo library. It has no account, upload endpoint, or cloud synchronization.

### Source-backed stack

- `index.html` and `styles.css` provide the page structure and responsive presentation.
- `app.js` is plain browser JavaScript; no framework, dependency manifest, or build step is present.
- IndexedDB stores image `Blob`s and their filename, caption, and timestamp in the `kastine-image-gallery` database. Search matches filenames and captions.
- Export/import uses a versioned JSON backup with data URLs containing the original image bytes.

### Storage and privacy

The collection belongs to the current browser profile on this device. Browser storage can be cleared, limited, or evicted; the app does not guarantee archival preservation. Keep an exported backup somewhere secure before changing browsers or devices. Backups contain the photos themselves.

Use the run instructions and test checklist above to verify the browser's IndexedDB support and exercise restore before relying on a backup.

No screenshot is included because the repository has no verified product screenshot.