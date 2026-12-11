# The working test of the interface overhaul (a reference, not app code)

This is the page Ethan reviewed from November 21 to December 6, 2026. `docs/OVERHAUL.md` says how it is being built into the app.

**Nothing here is loaded by the app, and nothing here goes into a release.** It was written from scratch as one page that keeps every change in the browser. Use it to see how a page should look and behave. Do not copy its saving, its made-up data or its stand-ins for the camera, the weather service and the stores.

## What is here
- `src/a0.js` to `src/a16.js`, `src/style.css`, `src/qr.js`: the page's scripts and styles. One file per area:
  - `a0` sample lists that stand in for the app's sources
  - `a1` data, the shell and the Plants table
  - `a2` a plant's page, Edit details, Add a plant
  - `a3` windows, events and keys
  - `a4` the table standard (`tbl()`), Groups, Propagation, photos, labels, Year in review
  - `a5` Places
  - `a6` Layouts
  - `a7` and `a8` Care and Supplies
  - `a9` the search
  - `a10` Weather
  - `a11` Discover
  - `a12` Settings
  - `a13` Display
  - `a14` the guide, the sitter sheet, several plants at once, 3D and the light map
  - `a15` units on every page
  - `a16` shortcut keys that can be changed
- `build.py`: joins them into one `index.html`.
- `export*.py`: read the test record from the app's mock server (`dev/test/mock_server.py`) into `data/`, `p/` and `u/`.
- `tests/`: Playwright scripts, one per round of his notes. They say what each page should do.
- `audit/crawl.py`: walks every page and tab and reports errors, overflow and contrast. `audit/checklist_rows.py`: the 211 checks of his page-by-page review.

## What is not here
- `data/`, `p/`, `u/` and `fonts/`: the test record and its photos. Make them again with the export scripts, or read them from the published working test in Ethan's Claude project.

## To run it
Commands for Windows cmd.exe, then PowerShell, then bash. Run them in this folder, after the export scripts have made `data/`.

```
python build.py
python -m http.server 8811
```

```
python build.py
python -m http.server 8811
```

```
python3 build.py
python3 -m http.server 8811
```

Then open http://127.0.0.1:8811/index.html.
