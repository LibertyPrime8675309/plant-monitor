# The interface overhaul (PLAN.md step 11)

Agreed with Ethan on December 11, 2026. Read this before you change any page of the app.

## What it is
- Ethan reviewed a redesign of the whole interface from November 17 to December 6, 2026.
- He reviewed it as a **working test**: a hand-built page with made-up saving, never the live app.
- On December 6 he said that the working test is the reference, and that the earlier drawings are out of date.
- On December 11 he asked for it to be built into the app. His words: "Overall I am happy with this even without my review completed. Can you fully implement this overhaul into the live app?"
- His page-by-page review of the working test is still going on. Notes from it change this plan as they come.

## Where the reference is
- **The working test's sources are in `dev/redesign/working-test/`** (see its README). They are a reference for how each page looks and behaves. They are not app code: they keep everything in the browser and reach no server.
- The rules Ethan set while reviewing are in "The rules of the new interface" below.
- The published working test and the full record of his notes are in his private Claude project (`plant-record-working-test.md`). His own plants' details stay there, out of this repository.

## His four decisions (December 11, 2026)
1. **Phones and tablets keep today's interface.** The redesign was designed and tested for desktop only. Wide screens get the new interface. Phone and tablet versions are designed later, and he approves them before they are built.
2. **It arrives in stages, and the current interface is kept.** One section at a time, in the two-week releases. A switch in Display chooses the new or the current interface until every section is done.
3. **He reviews how his own plants are converted.** Where the redesign stores a detail differently, each plant's converted values reach him as a plant update file (`plant-updates-*.json`). Nothing changes until he accepts.
4. **1.58.0 is released first**, so the overhaul starts from a released, installed base.

## How the two interfaces live side by side
- **One app, one server, one record.** Both interfaces use the same `/api`. A change made in one shows in the other.
- **The switch** is a Display setting, "Interface": "New" or "Current", kept for each device on its own like the rest of Display. It starts on "Current". It is offered only on a wide screen with a mouse or trackpad.
- **A page the new interface does not have yet** opens in the current interface, and says so. So every release is usable in full.
- **The new interface is a second front end**, in `app/static/next/` (scripts) and `app/static/css/next-*.css` (styles). This is the one allowed exception to "a feature registers with `addFeature()`": the current pages and the registry stay as they are, untouched, until the current interface is retired.
- The rest of CLAUDE.md holds for the new interface too: no dependencies, no inline scripts or inline event handlers, actions by delegation, plain words, real labels, visible focus, nothing carried by colour alone, nothing that only works on hover, text at 7 to 1 in every theme.
- **The current interface is retired** only when every section is built, phones and tablets have their own design, and Ethan says so.

## The stages
Each stage is one or more pull requests. Ethan says "merge" for each. Each goes out in a two-week release (the 1st and the 15th). The dates are aims, not promises: a stage that is not ready waits for the next release.

| Stage | What he gets | Aim |
| --- | --- | --- |
| 0 | Release 1.58.0 (what is already on main) | Now |
| 1 | The switch. The new shell: sidebar, search, shortcut keys. The table standard. **Plants**: the table, its filters, a plant's page with its care buttons | January 1, 2027 |
| 2 | The rest of Plants: Edit details, Add a plant (one, or several at once), Groups, the plant-sitter sheet, Propagation, Unsorted photos, Print labels, Year in review. The standard fields, with his plants' conversion sent for review | January 15 |
| 3 | **Places**: the tree, homes, rooms, spots and their measurements, Layouts with 3D and the light map, Homes | February 1 |
| 4 | **Care**: one page with a tab for each job. **Supplies**: grow lights that belong to a spot, pots that hold several plants, recipes, amendments | February 15 |
| 5 | **Weather**: the forecast, History with its charts, Climate, Sensors | March 1 |
| 6 | **Discover**: Identify, Library, a species' page, the guide, Around home, Mushrooms, Shopping | March 15 |
| 7 | **Settings** and **Display**: the eight Settings pages, units on every page, shortcut keys he can change | April 1 |
| 8 | Phone and tablet designs for his review. Nothing is built from them until he approves | After stage 7 |

## What needs new work on the server
The working test faked these. The app has to do them for real.
- **Undo after any change.** The working test offers Undo on every message. The app has it for some things only (a page's versions, a few care actions). Stage 1 adds one way to take back the last change, built on the audit log, and each later stage puts its changes through it.
- **The standard fields** (stage 2). New columns beside the free-text ones, filled by a plant update file he accepts: Type (a list he can add to), Growth cycle, Growth and its note, light from and up to, hours of light, the four sizes as number pairs with two notes, cold zones and heat zones, N-P-K as three numbers, strength as a pair. The old free-text columns are kept until he has accepted the conversion.
- **Pointers** (stages 2 and 4). A plant's potting mix points at a recipe and its fertilizer at one of his fertilizers. The app already links a plant to its pot and tray.
- **A grow light belongs to a spot** (stage 4). The light spots of today become lights on Places spots. This conversion is of his own record, so it is sent for his review too.
- **Care without Turn the pots.** He removed it from the redesign. It stays in the current interface until that is retired.

## The rules of the new interface
These are Ethan's, from his notes on the working test. Where one differs from a rule in CLAUDE.md, this one holds for the new interface on a wide screen, and CLAUDE.md's holds for the current interface and for phones.

**Shell**
- The app opens on Plants, on All. There is no Today page.
- The sidebar tucks away by its button or its key, and shows when the pointer reaches the left edge. A second sidebar (filters, the Places tree) opens by its button or key only.
- A section's own link opens its first page. No link under it repeats it.
- One search box, in the same place on every page. It finds plants, places, groups, pages and every other kind of record.
- Every shortcut key can be given other keys, no key, or its usual keys back.

**Tables**
- One layout for every table. A title row: the name with its count, then the buttons for ticked rows and Clear at the left, then "Find in this table", then Columns at the right. A foot: "Rows 1 to X of N", Show more, Show all.
- A button that cannot act is faded. It does not appear and disappear.
- No "do all" button. The tick box in the heading takes the rows in view.
- A column is only as wide as its heading and values need. Cells keep to two lines where that can be helped. A column's edge can be dragged, and moved with the arrow keys.
- On a screen wider than a table needs, the table stops at its own width.
- **A table may scroll sideways inside its box.** (CLAUDE.md's "no sideways scrolling" is for phone width.)
- **Every column starts at the left, numbers included.**
- The unit is in the column's title, never in a cell. A range is written in symbols: "3 → 6", "≥4". A range of months stays in words.
- A column of buttons has no sort button. An empty table keeps its title row and foot.
- A long list of choices is shown in its categories. Each category's title ticks all of its items.
- A long note in a table's foot gets a line of its own.

**Wording**
- "Add a …" to add. "Edit …" to change; never "Change …".
- A page's heading is the name of the link that opened it.

**Display**
- **Three text sizes: Standard, Comfortable, Large.** (The current interface keeps its five.)
- Units reach every page: titles, numbers, sentences, the boxes he types in, charts and layouts.
- Picture size in tables is one Display setting.

**Everywhere**
- A menu opens under its button. A page keeps its scroll place when a tab or button on it is pressed.
- Anything that removes, deletes or archives looks the same, and can be undone.
- A value a source knows (the species list, the ASPCA lists, his other plants of the species) is filled from it and says where it came from. Typing stays possible.

## Checks
- Unit tests and the browser checks run as now. The current interface's checks stay, since it stays.
- Each stage adds browser checks for its pages in the new interface (`dev/test/next_*_check.py`), at 1920 and 1440 wide, in each theme, at Large text, and in °C and centimetres.
- `reading_check.py`'s strongest settings apply to the new interface with Large in place of Largest.
- The working test's own tests (`dev/redesign/working-test/tests/`) say what each page should do. Port a test when you build its page.

## What stays out of this repository
His notes, his plants' converted values and the published working test are private. A stage that needs his plants' details reads them on his PC and writes a plant update file there.
