# Changelog

## 1.58.1 (2026-12-12)
- **The updater starts again.** On December 11 **Update Plant Database.cmd** stopped at once with "Cannot bind argument to parameter 'Path' because it is an empty string". It did that double-clicked and typed alike, and changed nothing.
  - The updater could not tell which folder it was in. It asked PowerShell one way only, and that came back empty.
  - Now it asks three ways, and **Update Plant Database.cmd** moves to its own folder first.
  - Started in a folder with no `plant-database` beside it, it says so and stops. It makes no folder and no log there.
- **To install this version**, the updater on your PC is still the old one. Start it this once with the folder named:
  - Windows (cmd.exe) and Windows (PowerShell): `powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\Ethan\Documents\Claude\Plants\update-plant-database.ps1" -ZipFolder "C:\Users\Ethan\Documents\Claude\Plants"`
  - macOS / Linux (bash), in the Plants folder: `pwsh -File ./update-plant-database.ps1 -ZipFolder "$PWD"`
  - After that, double-clicking works again.
- Nothing else in the app changed.

## 1.58.0 (2026-12-11)
- **More colours, colours for colour blindness, and easier reading.** In **Display**:
  - **Colours** has two more themes: **Cream paper** (a warm, softer light page) and **Soft dark** (grey with off-white letters, gentler than Dark). **Contrast** starts on **Match my device**, which turns high contrast on when your phone or computer asks for more contrast.
  - **Colour vision**: **Red-green** or **Blue-yellow colour blindness** changes good, fair and poor, so they stay apart. For red-green they become blue, amber and raspberry. Chart lines and calendar marks change too. Health tags now carry a symbol in every setting: ✓ Good, ~ Fair, ! Poor, !! Critical.
  - A new **Reading** part, for dyslexia and tired eyes:
    - **Easier reading** sets Lexend letters, one plain font, Roomy spacing, shorter lines and Cream paper in one press. **Put back how it was** undoes it.
    - **Letter shapes**: Atkinson Hyperlegible, Lexend or OpenDyslexic, each shown in its own letters.
    - **One plain font**, with no italics or capitals anywhere.
    - A **Widest** spacing. Spacing and Line length moved here.
  - Each person chooses on their own device, as before. Every theme and colour setting keeps text at 7 to 1.
  - Across the app: the headings on printed care cards are in plain letters now, not capitals. The plant-sitter sheet's "nothing yet" notes are upright, not in italics.
- **Easier to read and to search, from the dyslexia audit.**
  - **Search forgives spelling.** It still finds the plant when a name is typed as it sounds ("filodendron"), or is a letter or two out ("monstra", "calethea"). It also works with the vowels mixed up ("boganvilla"). This works in Search, the Plants page, Library and Mushroom finds. When nothing is spelt the way you typed it, the page says it is showing close spellings, such as Philodendron.
  - **Messages stay to be read.** A message such as "Saved" stays at least 8 seconds, and longer when it is long. It has a **Close** button, and holds still while the pointer or keyboard is on that button. **Settings → Recent messages** shows the last 30 again.
  - **Short forms in plain words.** PAR, PPFD, DLI, ASPCA, USDA and other short forms get their plain words in brackets. That happens the first time each appears on a page, such as "PAR (light plants can use)". The new page **Words used in the app** (Settings) explains each one. **Display → Reading → Short forms** turns the brackets off.
  - **Display → Reading** also has a **Reading guide**. It is a soft band across the page that follows the line you read, with the mouse, a finger or the keyboard. It also has a **Page tint**: soft blue, soft green or soft peach behind light pages.
  - **Shorter lines are now the usual.** On a device where Line length was never chosen, paragraphs keep to about 70 letters. **Use the full width** is still there in Display → Reading.
  - **Lighter pages:**
    - The propagation guide lists your plants five at a time, with **Show all**.
    - Potting mix amendments show each property on its own line, said without negatives ("Lasts for good", "Has no plant food").
    - Long notes (a grow light's, for one) read one sentence to a line.
    - The second-copy steps on Backups are numbered.
    - Fertilizer's cold-night reason is one short sentence.
    - About 30 long help notes are now in shorter sentences.
  - **Help text in short sentences, part by part.** The Plants pages first: groups, adding plants, mushroom finds, watering reminders, health checks and a plant's page. Then the Care pages: coming inside, the cold-night checklist, frost dates, turning the pots, fertilizer, grow lights and how they fit, and comparing lights. Then Weather and Discover: the climate summary, sensors, the propagation guide, plants animals eat, Library, places and Around home. And Settings: Display's notes, Identify's choices, the audit log console, page timings, Offline decisions, the calendar link, Notifications, Backups, updates and testing a restore. Last, the README and the manual: their longest sentences are split, and long runs of items are now lists. Light guides without a meter are now a list. Lists of plant names are now split by " · ", since many names hold commas of their own.
  - **Small fixes:** the weather table says "Sun, Nov 15, 5 PM" instead of 2026-11-15 17:00. Store distances are at the usual text size. Folds that looked like links are no longer underlined. Every column on Compare lights shows ⇅, so you can tell it sorts. Messages now sit at the bottom right, clear of the page, or across the bottom of a phone. A message shown while a window is open sits above that window, and its Close button works there. The plant-sitter page you share by link has the app's colours and reading choices. They include Cream paper, Soft dark, colour vision, letter shapes, spacing, a page tint and Easier reading. Changes made with no connection are sent a few seconds after it comes back. Before, the first try could miss, and they then waited a minute.
  - **A last check through the whole app (November 17):**
    - Search forgives spelling on four more lists: the Issue tracker, Compare lights, the plants in a light spot, and Add on a layout. The Audit log's search does too.
    - Short forms explained in plain words now include LED, PPF, MB, GB, JSON, USB, ENSO, NOAA and CPC.
    - Dates are in words in What's new and on the list of changes, such as "November 11, 2026".
    - The "today" mark and the due marks on the feeding calendar are larger.
    - A shelf's measurements are short sentences, not one long line.
    - Long sentences were split on Backups, Year in review, the plant-sitter sheet, the sensor help on Weather and a few plant-page notes. The list of changes for this version was split too.
    - The list of changes opens with your Display and Reading settings.
- **Updates from Claude come as a file you look through.** Claude may have corrections, photos or new pages for your plants. It now saves them in one small file, in the new **plant-updates** folder inside the plant-database folder, and tells you its name. Until now they waited for a release and went into the public code. Today says when a file is waiting. The page **Updates from Claude** (Plants menu) shows every plant with its picture and its changes. For each it shows what the page says now, what it would say, and why. Photos that come in a file are shown small, with their captions in words. A new page says which home it is for. Each change is ticked to begin with; untick what you do not want. A change to something that no longer says what the file expected. So it may be an edit of yours, **needs your decision** and stays as it is unless you choose Claude's. Nothing is changed until you press **Make the changes**. Each change is then in the plant's page history and the Audit log, signed "Claude" with the file's name. Page history can take it back. A file is brought in once. **Change nothing** sets it aside. You can also choose a file kept anywhere on the computer. Only the owner sees the page. The updater makes the folder; the app only reads it.
- **Missing details.** A new page lists the plants that are missing a detail other pages need. The details are pot size, leaf type, height with its pot, the coldest it can take, how often to check for water, feeding months and safety for pets. Each list says what the detail is for. Each plant has a box to fill it in right there, and a **Save** button. Feeding months open the plant's Edit page. Saving is an ordinary edit of the plant's page, so it shows in Page history and the Audit log. **All plants** links to it when anything is missing, and Search finds it. Since November 15: **Light** and **Potting mix** are on the list too. **Not now** leaves a plant off one list for a month. Long lists show ten plants at a time. And each plant's own page says what it is missing.
- **Propagation.** Keep track of cuttings, air layers, grafts, divisions, offsets, spores and seeds from the first cut to a new plant. **Start one** from the Propagation page, or with **Start a cutting, layer or seeds from this plant** on any plant's page. Say how many pieces or seeds, what they sit in and where. Today lists the ones that need a look, a changed jar of water, or the next step of a seed's treatment. Record roots, new growth, a graft holding, sprouts (with a count) and losses; each one starts the clock for the next look again. A seed lot can have an ordered list of steps: nick the coat, soak, warm and moist, cold and moist, light. Each step has its days and temperature range. You start it, and it ends on the day its days run out. **Pot it up** makes a real plant with its own P-code from one piece. It copies what suits the species from the parent, and links the two. A tray of seedlings can be potted up one at a time. The **Family tree** page follows plants through what was made from them and what those made, by generation. **What your attempts show** counts finished attempts only. It shows how many pieces became plants for each way and each plant, and the usual days to a first sign. Nothing about your plants changes until you use it, and no upgrade batch is needed. **Seed lots:** a lot of seed keeps when and where it was collected. It keeps a **float or cut test**: how many you tried and how many were sound. It keeps how many you **sowed** and how many **sprouted**. So it can say "5 sprouted, 25% of the 20 sown". Any attempt can have **photos**. A person who may change only some homes cannot change an attempt whose parent plant is at another home. Temperatures follow your Units setting. Your phone gets one message at 8 in the morning when a step ends or a lot is due a look. **The Library knows how to start eleven species from seed**: eight oaks, Texas mountain laurel, Texas bluebonnet and butterfly milkweed. Each comes with its source. Start a seed lot of one, and the page offers its treatment steps with **Use these steps**.
- **Grow lights reads your layouts** (prototype #141, with your answers). A plant may be drawn on a layout that has a grow light. Then Grow lights shows that plant's own daily light from the drawing: its distance under the light, and how far to the side it stands. Its mark in its light spot is the layout's, with a link to the layout. A plant that is not drawn keeps what its spot gives. A light's hours and brightness are set on the layout, and its spot follows. A plant under a light on a layout counts as having a light, so the summary and the suggested layout leave it alone. A plant's own page says its light on the layout too.
  - **Best setting** in a spot's dialog reads the drawing too. The plants drawn on the layout get their own light at each setting it tries. It says the best hours and brightness, and **Set them on the layout** sets them there with one press.
  - **It would suit ...** goes by the layout's mark for a drawn plant.
  - **Compare lights** can try a light in place of one drawn on a layout. Each plant drawn there shows its light now and with the new light. Trying a light in a spot does the same for its drawn plants.
- **A shorter Grow lights** (option B, your choice). Your lights, the suggested spots, the rooms and the list of plants with no light left fold, as your spots do. Inside an open light, each fact is one line, and so is each of the maker's figures. At the largest text on a phone the page goes from 183 screens to 31.
- **Layouts: six additions** (you asked for them on November 17).
  - A **3D view** beside the top and front views. Turn it, and look from higher or lower. Hold the right mouse button and move the mouse to turn it, or drag the floor.
  - **Light map**: the light over the whole top view, deeper yellow for more, with numbers.
  - **Windows**, with their daylight, and the **shade** a plant casts on the plants behind it. A plant's light, its mark and Grow lights count both.
  - A window's daylight follows **the time of year** at the home, and can follow **today's weather**. **Daylight on** picks the day: this time of year, today, a usual day or the middle of any month.
  - Each home has its own **window daylight** for each way a window faces, set on Homes and places. Every window at the home follows it, unless you give one window its own number.
  - A plant's **pot** in the way blocks all the light, and its **leaves** block half. You can change both for each layout, and give each plant its pot's height.
  - A shelf's boards or size changed on a layout can be **saved to its measurements**.
  - **Choose several things** with Shift, move them together, and **line them up** or spread them out evenly.
  - Everything on a layout works **without a connection**, including putting things on, taking them off and moving plants in the record. The changes are sent when the plant server can be reached.
- **Room and shelf layouts** (prototype #131, with your answers). A new page, **Plants → Layouts**, draws a room, a porch or one shelf unit to scale. It has your plants, grow lights, shelves and anything else on it. You can move them about on the page before you move the real ones. A shelf starts with its levels drawn from its measurements; **Lay it out** on Rooms and spots starts one from any room or shelf. Drag things, move them with the arrow keys or type where they go, in a top view and a front view. They snap to a grid you can show, hide and resize. Things that overlap or stick out are marked as you move them. So is a plant that is crowded, too close to a light, or in an area you asked to keep clear. Each is said in a sentence as well as shown on the drawing. From your answers of November 15: a layout says how much light each plant gets where it is drawn, in the words Grow lights uses. You set each drawn light's hours and brightness. A plant's height typed on a layout is saved on its page. And **Move it in the record** puts the plants drawn on a layout where the layout has them, when you say so. **Undo** takes each of those back, and **Redo** (Ctrl+Y) does again what Undo took back. On a room's layout a plant dropped onto a shelf stands on it, and **Stands on** lists every shelf and each of its levels. Each plant carries a sign for its light, in red, amber or green, or a grey dash when no drawn light reaches it. A shelf that is moved carries what stands on it. In a room the front view looks at one wall at a time (**Front view looks at**). So things across the room are not drawn over each other. Things far from every wall have a view of their own. Each thing has two locks, for its place and for its size, so it can be moved without being resized by accident.
- **P-094's origin and photos.** P-094 is the Monstera cutting from the coffee shop plant in Baraboo (cut around July 31, 2026). Its page now says so, and has your nine November 11 photos of the cutting in its jar of water (no separate page). The H-E-B tag is removed from P-094's page, because it belongs to P-095. P-094's ID confidence goes from 95% to 75%, since it rested on that tag. Anything you edited yourself is left alone. (Upgrade batch C8.)
- **Your Baraboo moth orchid has a page.** The moth orchid in Baraboo, Wisconsin, now has its own page, **Moth orchid (grey pot, from Baraboo)**, with your five photos. Baraboo, WI is added as a home. So its weather and reminders follow that place and not Round Rock. The page is dated July 31, 2026, when the photos were taken. Its health and spot are as of then, since you have not seen it since. It says what you did at the repot: the rotted roots out, the healthy roots set into the bark, drainage holes in the grey pot. That is logged as **Repotted** on July 31, with a potting mix of almost entirely orchid bark. The care steps start with the one that matters in Wisconsin in winter: a tropical orchid must be indoors before nights fall below 55°F. One question waits for you on its page for the next time you see it. It is from the photos alone, so the hybrid is not named until it flowers.
- **For the computer:** an upgrade batch can now give a new page its own care log, potting mix and questions. Batch C9 is the first to use it.
- **Water all stays at one home.** On the Plants page, **Water all** now waters only the plants at one home. That is the one in the Home filter, or the home you are using. The button names the home and says how many plants at other homes it leaves out. Before, with "All homes", it also logged a watering for plants at Nevada City and Baraboo.
- **A home can be cared for outside the app.** On Homes and places, a home's **Care** can be **Done outside the app**. Water all, a group's **Log care for all of them** and Today's water-them-all buttons then leave its plants out. You can still log one on its page. Baraboo starts that way. A group's care also starts with the plants at other homes unticked.
- **Care is dated where the plant lives.** A watering logged for a Nevada City plant late on a Texas evening gets Nevada City's date.
- **Propagation and breeding guide.** A new page for making more plants and new ones. It covers:
    - which way suits what you want
    - how to do each one, step by step: stem, leaf and root cuttings, division, pups and keikis, layering, air layering, grafting, bulbs, spores, tissue culture and seed
    - how breeding works
    - how to keep a mother plant Under each way it lists **your plants** that have it in their notes. In a plant's or a species' list of propagation methods, **How to** opens the guide at that method. Open it from the Library, from **Uses, partners and propagation**, or with Search. Lengths and temperatures follow your units, and the page works offline. It was written by Claude from general knowledge and says it has not been checked against a source.
- **Pests that eat plants.** Rabbits, rats and mice are eating plants. So each plant now says how likely it is to be eaten, and why. **High risk** is soft and tasty, such as coleus, begonia, hibiscus and grape. Then there is **Some risk**. **Usually left alone** is for oxalate aroids, aloes and crown of thorns. The usual comes from the kind of plant and is gardeners' and extension knowledge, not a test on your garden. You can **change the risk of any plant**, on its page or on the new page **Pests that eat plants**. Search finds that page, and every plant links to it. You can also **log a sighting** when you find damage. Say who did it (rabbit, rat, mouse and more), what was damaged, the day, and a note. Add **pictures as evidence**: tick pictures of the plant already in the record, or add new ones. New ones are kept with the sighting, not added to the plant's pictures. The page counts sightings by pest and shows the pictures; each plant says how often it has been eaten. **Sightings raise the risk by themselves.** A plant seen eaten once is at least "Some risk", and three times in 60 days "High". That holds even if you had set it lower. Your setting is kept and shown, and the risk falls back when the sightings are 60 days old. **In the evening (from 4 pm) Today lists the plants outside to cover tonight.** They are the high-risk ones and any eaten in the last two weeks, with a **Done for tonight** button. A new notification choice, **Cover plants at night**, sends the same list once a day. Each person can turn it off.
- **Plants without a spot keeps your choices.** On Rooms and spots, you may press **Put in this spot** for one group. The area, spot, new spot name and ticks you chose in the other groups now stay as they were.
- **Nobody on the internet can add pictures to your record any more.** The plant-sitter link works by letting the internet reach every address that starts with `/share`. One address there was meant for your phone only: the one its share sheet sends pictures to. It took pictures from anyone, with no sign-in, and filed them under Photos as unassigned. Nothing else could be read or changed that way. Now the app knows which requests come from the internet, because Tailscale marks them. It answers those only for a live plant-sitter link or your calendar link. Everything else is "Not found". The share sheet's address also moved away from `/share`. Sharing from an Android phone works as before, and your links do not change.
- **Automatic backups include your photos.** They held the database only unless a box was ticked. So a record could have weeks of backups and not one with its photos. Now the box is ticked to start with. If yours was unticked, it was switched over once when this version was installed (the Audit log says so). Untick it on the Backups page and it stays unticked. **Back up now** has the box ticked too.
- **The app says when a backup would not save you.** That is when every copy is on the same drive as the plant record, or the photos are left out. The top of the Backups page then says so in plain words, with a button or a link to put it right. The Health card on Settings says it too, and Today has one line for the owner. Before, the Health card showed a tick for a second copy that sat beside the data on the same drive. And the Backups page could not see the folder you named in `.env`, even when you had named one.
- **Weather history has its own backup, in pieces.** Nearly all of the database is weather history, so every backup carried the same 50 MB again. Now the weather is backed up by itself, on its own schedule. It starts at every week. On the Backups page, under **Weather history**, choose every day, 3 days, week, 2 weeks or month, and the hour. The first piece holds everything. Each later piece holds only the days that are new or have changed, so it is small. All the pieces together are the whole history. **Combine the pieces into one** makes a single file of them, and it happens by itself past 26 pieces. **Put missing weather back from the pieces** adds whatever your record lacks, and keeps what it has. The pieces are in the `weather` folder inside your backups folder, and are copied to your second backup folder if you have one.
- **The other backups are a few megabytes now.** The first weather piece is made within a few minutes of 1.58.0 starting. From then on, the other backups leave the weather history out. Restoring one of them keeps the weather your record has; on a new computer the weather is put back from the pieces. Nothing changes if you turn the weather backup off: the other backups then carry the weather as before.
- **Backups made before an update no longer pile up.** The updater makes one each time, and none was ever removed. The newest 5 are kept now. Backups you make yourself are never removed, as before.
- **This computer's own address answers only to its own names.** At `http://localhost:8080` the app treats everyone as you. A web page from somewhere else could have used a trick called DNS rebinding. It points a name of its own at this computer, and reaches the app through your browser. Now the app answers there only to `localhost`, number addresses, your PC's name on the home network and the addresses you saved. Anything else gets a short page saying so (README, "The names this computer answers to"). Coming in through Tailscale is unchanged.
- **A home limit holds everywhere.** On People, an editor can be limited to the plants at some homes. The limit was checked by looking for a plant's code in the request. So anything that names the plant another way could step around it. Such an editor could:
    - remove another home's photos, or answer its questions
    - record what a plant there is potted in
    - change its grow light spot, or sort it onto a shelf
    - add a plant at a home outside the limit Now the limit is checked where a plant is changed, whatever the request looks like. Nobody was limited on your record yet, so nothing was changed that way.
- **Today says what tonight needs, and no more.** With a low of 61°F and one plant a close call, Today said "A cold night today" and "Cold night (25)". It also said "Bring them in or cover them before dark today". The 25 belonged to a colder night later in the week. Now each night has its own numbers. The warning leads with the coldest night, and says what the first cold night would do. The time to act is the evening before the first night that would damage a plant. A night with close calls only says nothing is forecast to be damaged. The **Cold night** button counts the next cold night's plants, and leaves out the ones you marked as covered.
- **The cold-night message on your phone says how bad it is.** It said "are close calls" for every cold night, a freeze included. It now says how many could die, would be damaged and are close calls, and the evening reminder leaves out plants you already covered.
- **All plants starts with its plants.** The first plant was most of a screen down on a computer. On a phone it was more than two screens down. Now the count sits beside the title. The winter plans are a list in one row of tools, with Search, Location and Sort by. The buttons share one row: More filters, Plants that need something from you, Copy my answers for Claude, and Water all. **What Water all does** opens its explanation. On a phone only the search box stays out: the lists are in **More filters** and the buttons in **More to do here**. This is the layout you chose from the previews.
- **The cold warning is one line on pages other than Today.** It gives the warning, and how many plants to bring in or cover, and by when. It has **Open the cold-night checklist** and **Hide until the forecast changes**. Today and the checklist keep the numbers for each night.
- **A plant's page has its care buttons under its name.** Watered today, Checked: still moist, Log feeding, Add photos and Log other care come straight after the name. A short line on watering follows, and the reasons are in Water and soil. They were a pane and a half down on a computer and four screens down on a phone. All plants, Previous Plant, Next Plant, their filters and the layout switch share one row, so the two halves of the page are taller. Repotting, turning and pest lines are in a box of their own at the top of the details.
- **A phone's top bar is one row.** The page menu, Search and More share it; "Plant record" and the version are inside More. At the largest text Search and More take a second row. It was a quarter of the screen at the largest text.
- **Today's watering lists follow your feet.** The plants to water are grouped by room and spot, in one run of cards. A tile starts each spot, with its name and one button, **Watered all N here**. Then come that spot's plants, each with a larger picture, its name and how late it is. This is the layout you chose from the previews. **Press a picture to tick the plant.** **Watered** and **Still moist** for the ticked plants are in one bar. The bar stays at the bottom of the screen. So a shelf is a few presses and a single plant is two. A ticked semi-hydro pot is topped up and a plant in water gets fresh water, as their own buttons did. Pressing how late a plant is opens the reason. A phone has one list, **Go to a spot**. The ticks stay while you look at a plant's page and come back. **Check tomorrow** and **No watering logged yet** work the same way. **Most overdue first**, beside **By room and spot**, is the list as it was: one row a plant, with its own buttons and its reason. With 45 plants due, the Water part is 2.5 screens of the 2560 x 1440 monitor. It was 4.6. On the phone it is 9.3 screens, and it was 14.5.
- **Picture size for the watering cards.** Beside the order buttons, **Picture size** is Medium or Large. Each computer, tablet and phone remembers its own, so the monitor can show large pictures while the phone keeps two across. Medium is 8 across on the 2560 x 1440 monitor and 2 across on the phone; Large is 6 and 1. A card is never narrower than the longest word of a plant's name, so no name is broken in the middle of a word.
- **You can set the order you walk.** Rooms and spots used to stay in the order they were made. **Move up** and **Move down** on Rooms and spots put them in your own order, and Today lists the spots in that order.
- **Today asks once about feeding and flushing that were never logged.** "Feed (3)" and "Flush and roots (6)" stayed on Today every day. Nothing was ever logged for those plants, so the numbers never changed. Now Today asks whether you want reminders for them, with the plants folded under the question. **Yes, remind me** starts counting that day, so each plant comes up when it is next due and they do not all show at once. **No reminders for these** keeps Today quiet about them. A plant with a feeding or a flush in the log is reminded either way. Change the answer on the Fertilizer page (feeding) or the Potting mixes page (flushes and root checks). Today's first sentence names only what there is, so "0 to feed" is gone. The morning message follows the same rule. The Fertilizer page still shows the full calendar.
- **Voice control finds buttons by the words on them.** Hundreds of buttons had a spoken name that left out the words they show. **Read aloud** was named "Read the Water section aloud". The button with your name was "Change who is editing". Each name now starts with the words on the button. A day in a calendar is named by its number and its mark first, then the full date.
- **Stronger colours for the small labels.** The muted grey, green, amber and red are a little darker in the light theme. So health and winter-plan tags, "Damaged" and the Remove buttons reach 7 to 1 contrast (they were 6.3 to 6.8). In the dark theme, links on tinted boxes are a lighter blue. The camera box on Identify is dark. It was almost white, with "The camera is off." in white on it.
- **A table that scrolls can be scrolled from the keyboard.** That covers the long weather table, the lights compared, and any table on a narrow screen. Tab reaches the table, and the arrow keys scroll it.
- **The audit log shows the answer to your latest choice.** You might choose two filters one after the other. The list could then show the first choice's changes, with the second choice named above them. Now only the latest search is shown.
- **A plant you add yourself can no longer push Claude's updates onto the wrong page.** Claude's updates name a plant by its number. They count plants the way a new copy of the app does. The first plant you add yourself takes the next number on your PC. So every plant Claude adds after it is one number higher on your PC than in Claude's copy. An update might name a plant by its number alone: a new photo, what a pot is in, a semi-hydro setting. It would then have landed on the plant next to it. **Nothing in your record is wrong**: on November 12 it held 102 plants, all from Claude's lists and none added by you. Updates now find the plant by the page the update made. New ones must also say the plant's name. One that cannot find its plant is left out, and says so in the Audit log.
- **For the computer:** every change is now tried on three older copies of a plant record. They are the first version, 1.28.0 and the last release, each with plants edited and added by hand. The result is compared with a new install. Nothing may be lost, and what was changed by hand must still say what was typed. Both must hold the same plants, facts and photos. The first run found the item above. It also found that the Baraboo orchid's new page would have appeared in a room in Round Rock. That was put right before it reached you. GitHub also starts each of the three programs it builds, and asks it a few questions, before the build counts or is published. The app is started the way your PC starts it. It makes a backup, and is started a second time on its own data. A build that could not start used to pass. One test that failed now and then on GitHub for no reason waits properly now.
- **Two small layout fixes.** On a phone, the **Add plant** button on Add a plant is above the bottom bar as soon as the page opens. At some text sizes it was half hidden under it until you scrolled. On Rooms and spots, a spot's buttons stay together: beside its name where they fit, otherwise all on the next line.
- **The README is short again, and there is a manual.** The README had grown to about 200,000 characters. It now holds only what you need to run the app: starting, stopping, updating, versions, where your data is and backups. How to use each part moved, word for word, into eight files in a new **manual** folder beside it. They are display, your plants, care, weather, Identify and the Library, grow lights, away from home and offline, and working with Claude. The README ends with a list of every section and the file it is in. So when the app says "see README" and names a section you can find it there.
- **For the computer:** `docs/ARCHITECTURE.md` is a short map now (16,000 characters, from 133,000); the notes for each area are in `docs/architecture/`.
- **Date acquired.** Every plant page can now hold the day the plant came to you. Set it on **Edit this page** (under Names and place) or when you add a plant. The page then shows it with how long you have had the plant, such as "May 17, 2024 (2 years and 6 months ago)". If you only know the month, choose its first day. Nothing changes for a plant until you fill it in.
- **Report a problem, from any page.** A button, **Report a problem**, is at the foot of the Navigation menu. It is also on a new card on Settings, **Problems and ideas**. It opens one window. Write what went wrong or what you would like changed. Add up to four pictures or screenshots if you like, and send. The report carries what you would otherwise have to remember:
    - the version of the app on that device, and the version the plant server was running
    - the page and the section you were on, and who you are signed in as
    - the device's name, and what its browser can say about it: kind of device, screen and window size, text size, whether it is a Home Screen app, and whether it was online
    - your Display settings and the other settings kept on that device
    - the last errors the app showed A folded list in the window, **Everything that is sent with it**, shows all of it before you send. Everyone who can open the app can send one, people who can only view included. Written without a connection, it waits on the device and is sent when the plant server can be reached.
- **This device is called.** A browser cannot read a device's own name, so the report window has a box for it. Type it once ("Ethan's iPad mini") and that device remembers it. It is the same name as **This device's name** on the Offline page.
- **Issue tracker, for the owner.** A new page in the Settings row lists every report as a card, newest first. Each card has who sent it and from which device, the page (as a link), their words and their pictures. A fold has the versions, the device details and the settings. A tag says so when **the device was showing an older version than the server**. Each report is **Open**, **Being looked at**, **Fixed** (with the version it was fixed in) or **Closed**, and has a box for your own notes. **Show** and **Search the reports** narrow the list. **Copy for Claude** copies one report, or all the ones shown, as text to paste into a chat. Today tells you once when a report from someone else is waiting. Only the owner can open the page or see a report's pictures; reports stay in your record and go nowhere else.
- **Check for updates.** A button beside the version number on Settings, and at the foot of Navigation beside Report a problem. It asks the plant server which version it is running, past every saved copy, and says whether this device is showing the same one. If the device is behind, **Reload the app to open version …** fixes it. **Reload the app** is always there, which is the reload button a Home Screen app on an iPad or phone does not have. For the owner it also asks GitHub for the newest release at that moment. It says whether one is waiting to be installed on the PC.
- **On a page with no Navigation menu** the two buttons are at the foot of the page. Those pages include All plants, Add plants, Mushrooms and the Audit log, on a computer. **Report** is also in the top bar beside Display, when the bar has room for it.
- **Your own reminders.** **Today → Reminders** has notes to yourself with a date, for one plant or for none. Examples are "Check the cutting for roots" and "Buy potting mix". Add one there, on Today, or on a plant's page. A reminder shows near the top of **Today** from its day until you press **Done**, and says "Late:" once its day has passed. **Tomorrow** and **A week later** move it on; **Change** edits or removes it. It can **repeat** (every week up to every year), counted from the day you press Done. Your phone gets one message at 8 in the morning when reminders are due. **Done** works with no connection. Reminders are in the calendar file and the download.
- **How often you water.** **Today → How often you water** compares each plant's watering reminder with how often your care log says you really water it. Each plant is watered sooner than the reminder, later, about right, or has not enough logged yet. Rain counts for plants outdoors, as it does for the reminder. Since November 15, for an indoor plant, the number you pick is the number you get. There is no stretch for being indoors once you have chosen. Each list has **Make all of these match**, with one Undo. **Remind me every N days** makes the reminder match what you do, with Undo. It changes the plant's "Check for water every (days)", so the change is in its history. **On a plant's page**, the Watering box says how often it has been watered, with the recent gaps and the same button.
- **Extra large pictures on the watering cards.** Picture size has a third choice, **Extra large**. Its pictures are about 40% wider than Large on a monitor or tablet. On a phone Large and Extra large are both one picture across the screen.
- **More room on a phone at large text.** On a phone, or an iPad held upright, the top bar is one row: the page's name, Search, and the three dots of More. The bottom bar is slimmer. The one-line cold warning is shorter, with its two buttons side by side. At the largest text on a phone, All plants used to show nothing of the page on the first screen. Now about 300 px of it shows. Nothing is smaller at the usual text size.
- **A shorter cold-night checklist.** In each group, the lines most plants share are said once at the top. They are the nights ahead, what to do, and the porch note. Each plant's row shows only what is its own. On a phone or an iPad held upright, a plant's words run under its photo and its two buttons sit side by side. At the largest text on a phone the checklist is about a third shorter.
- **A shorter winter plan.** In Plant by plant, each plan runs across the page, one plan under the other. Its plants are in as many columns as fit. On a phone or an iPad held upright, a plant's words run under its photo and Moved indoors is only as wide as its words. On a monitor the page is about a third shorter.
- **A shorter Rooms and spots.** Plants without a spot shows ten groups at a time, with **Show 10 more**. Put them all in their spots still does every group. Each group's heading is the size of the words around it, and a group of one plant is one line. On a phone at the largest text the page went from 176 screens to 52 (101 plants without a spot).
- **A shorter Edit and Add a plant.** Each group of fields folds into one line that says how many of its fields are filled in. Names and place starts open, and **Open every group** opens the rest. Some field names are shorter on the form, with the rest in the line under them. On a phone at the largest text the Edit page went from 46 screens to 10.
- **A shorter plant page.** In Getting ready to come inside, About this plant and the checklist fold into one line until you start the checklist. On a phone or an iPad held upright, each section's Read aloud button shows only its speaker sign, beside Hide. On a phone at the largest text a plant's page is about a quarter shorter.
- **Five shorter pages.** Repotting, Pests that eat plants, Fertilizer's feeding seasons and 2026 in review show ten (or twelve) at a time, with **Show 10 more**. The Audit log shows 25 changes a page. On a phone at the largest text, 2026 in review went from 142 screens to 21, and Repotting from 88 to 17.
- **Six more shorter pages.** Library, Groups, Identify, Getting plants ready to come inside, Potting mixes and Weather's Places now show ten (or twelve) at a time too. No picture is smaller. On a phone at the largest text, Library went from 60 screens to 23.
- **Ten at a time on the cold-night checklist, the winter plan and Rooms and spots.** On a phone at the largest text the cold-night checklist went from 97 screens to 42 (78 plants on it).

## 1.57.0 (2026-11-11)
- **Notes on request.** Display has a new choice, **Notes under buttons and boxes**: **Always show them** (as now) or **Show them when I ask**. With the second, each small note under a button, box or picture becomes a round **Note** button: press it (or Tab to it and press Enter) to read it, and again to fold it. Pointing at a field with the mouse shows its note too, and on a phone a long press on a box opens its note. Printed pages always show every note.
- **Water counts only what is due.** Plants with no watering logged are in their own folded part on Today, **No watering logged yet**, so Water no longer shows a number for plants it cannot work out.
- **A plant's page is shorter the first time.** The reference parts (identification, about, uses, temperature, humidity, sunlight, water and soil, nutrients, pests, timeline, page history) start folded; press Show on any of them. What you fold or open is remembered as before.
- **Page history at the top of a plant's card.** The version number and "Updated" line moved from the card's top line into Page history, and the card's top line has a **Page history** link instead.
- **The plant's details column is wider** next to its photos.
- **A greyed-out button says why**, in words beside it ("Start the camera first.", "Add a photo below first.", "Tick what you got first."), and it has a dashed edge so it does not depend on its paler colour.
- **Library cards without a photo** are a short line instead of a big grey box.
- **Weather with no readings** says so once, instead of drawing three empty charts.
- **With large text, the Navigation menu starts right under the top bar** on pages like the Health walk-through, instead of leaving a gap.
- **On a phone, the bottom bar with Navigation and Display slips away while you scroll down** and comes back as soon as you scroll up, so it covers less of the page.
- **Display moved to the top bar** on pages with no Navigation menu (such as the Audit log), where it covered the end of tables before.
- **Settings no longer repeats** Offline use, Backups and the Audit log; it links to them.
- **Moving to a page puts the keyboard and screen reader at its title**, and the headings on Library, All plants, Year in review and Compare lights no longer skip a level.
- **Pages load faster**: the app's 26 script files are sent as one.
- **For the computer:** an optional faster saving mode (WAL; see README, "Saving mode"), tested in the data folder before it is used. The libraries the app uses are fixed at known versions, and GitHub proposes updates each week. More tests run on every change (backups and restore, watering, frost, weather sums, names used across the code), and the biggest files are split by topic.

## 1.56.5 (2026-11-11)
- **One reload is enough after an update.** The app used to need two or three reloads before the new version, and its number at the top left, were all there. Now an open page notices the new version by itself and opens it; if you are typing or a window is open, a bar at the top says **Version … is installed** with a **Reload now** button instead.
- **Viewers can press Got it on What's new.** The page refused it before sending, though the app allows it.
- **A change saved on a phone while offline no longer gets stuck.** If the app restarted while the phone was sending it (during an update, for example), every later try was refused as "being made right now". After two minutes it is now made.
- **The Audit log names the backup made before a restore** (it said "The database from before is in True").
- **A light's price is dated today where your plants are.** On a Texas evening it was dated tomorrow.
- **The updater checks what it downloads**: the size, and the checksum GitHub publishes, before it uses a release zip or photo pack.

Also in this version, from the November 11 review of every page (they were planned for December 1, and came early):
- **A shorter top bar on a phone or a narrow window.** The name, then one row with **Pages** (it says which page you are on), **Search** and **More**. More opens Online, Home and Editing; **Offline** always shows when you are offline. The pages of the section you are in show with the sections when Pages is open. The bar took over half of the first screen with large text before.
- **A plant's page starts with its name** and scientific name, then Previous and Next. **Switch to one column** no longer shows on a phone, where the page is one column anyway.
- **A plant's details read as text.** Its names, place, pot, height, winter plan and health show as words; **Change these details** opens the boxes to change them, and **Done changing** shows the words again.
- **Today puts the jobs first.** Parts with nothing due (such as Turn the pots) are one line at the top, "Nothing due today: …", and lose their buttons. What's new shows in full the first time; on later visits it is one line you can open until you press Got it. "Going away? Make a plant-sitter sheet" moved to the end.
- **"Shortcut: R. Press Escape to stop."** no longer sits beside every page title. The R and Escape keys are under Display and in the keyboard list.
- **Settings:** the small cards have Hide but no Read aloud of their own, so their titles fit on one line. "You and the people who use the app" is now **People and your name**.
- **Photo pickers are full-size buttons** in the app's colours (they were the browser's small "Choose Files" box).
- **Bigger tick boxes and round choices**: at least 28 pixels (they were 22 at normal text size), and they grow with large text as before.
- **Add a plant and Edit** show at most three boxes side by side, and **Where it is** has a row of its own.
- **Stronger colours:** the page links on the second row of the top bar, and in the dark theme the links on What's new and the red Remove buttons, now reach 7 to 1 contrast.

## 1.56.4 (2026-11-11)
- **Outside or Inside shows which is chosen.** On Add a plant and on every plant's Edit page, the two choices are now buttons, and the chosen one is filled in. They showed as plain words before, with nothing to say which was on.
- **The group titles on Today, Fertilizer and Turn the pots are one control again.** The Show and Hide at the right of the title is part of the title bar rather than a button inside it, so a screen reader hears one control that says whether the group is open.
- **Hide and Show line up everywhere.** They sit at the right edge, level with the title, whenever the title has room beside them, and on the line under the title, at the right, when it does not. That now includes the camera on Identify, the "Today" box on Fertilizer, and a plant's photos, which have a **Photos** title of their own.

## 1.56.3 (2026-11-10)
- **Plants without a spot** (on Rooms and spots, was "Spots to sort out"). Choosing a spot that is already there, in another area or room, now works: before, nothing moved and the old suggestion came back. Each group of plants has an **Area or room** list and a **Spot** list with that area's spots or **A new spot…**, and its own **Put in this spot** button; untick a plant to leave it for later. Plants with nothing written on them are listed too.
- The **All plants** page is titled "All plants" (it said "Outdoor plants").
- **Hide and Show stay in one place.** In every section the button sits at the right end of the title bar and does not move when you press it (on Grow lights it used to jump between "Hide" and "Show"). Your lights and Your light spots have the line above their titles like the other sections.
- **Every section folds from its title**: pressing the title, or an empty part of its bar, does what Hide or Show does. The groups that already folded that way (Time to fertilize and Resting on Fertilizer, the groups on Today and Turn the pots) now have a Hide or Show button too.

## 1.56.2 (2026-11-10)
- **Changing a light whose figures go over 1,000 works again.** The listing window on Compare lights and **Change** on Grow lights wrote "2,496" with a comma, then read the comma as the break between two distances (the message said "496" needs a distance in inches and a PPFD). They now write 2496, and a figure typed with a thousands comma is read whole.

## 1.56.1 (2026-11-10)
- **Photos in "Semi-hydro and water-only care" on Today.** Each plant there now shows its main photo, as the Water list does, instead of an empty grey box.
- **How many of a light now counts.** In a light spot, more of a light over plants that fit under fewer of them adds up: two bulbs over one small group give about twice the light (PAR and daily light). Over plants that need the room, they sit side by side and light more area instead. The spot window says which.
- **Level** offers only "Its one level" for a place with one level, like the side table.
- **Hide plants already in another spot**, a box above the plant list in the spot window, on until you turn it off.
- **Spots to sort out** on Rooms and spots shows each plant's photo and name, and each Spot name box offers the spots already in the chosen area, or a new name you type.

## 1.56.0 (2026-11-10)
Three new parts, released early (they were planned for December, January and February) so you can use them while bringing plants inside for the winter.

**Lights that fit the room** (step 8 of the plan):
- **How it holds.** Each light says how it holds (screws into a socket, stands on the floor, stands on a shelf, clamps to an edge, screws under a shelf), which way it points, and its sizes. Yours came filled in from their listings; change it with **How it holds** on the light's card.
- **Measurements and photos** for each room and shelf under Rooms and shelves: levels, the height between them, width, depth, what is above, free room beside it, an edge to clamp to, an outlet. Fill in what you know. The side table came filled in.
- **A plant's height**, with its pot, on its page and in the Health walk-through ("Taller than last time?").
- **Fits, Does not fit or Not checked yet** at the top of each light spot, with a sentence for each reason: nothing above the side table for a strip, the T8 too long for the tall brown shelf, a plant too tall for its level, plants shaded by a sideways light, the tripod not pointing straight down. The same check runs as you set up a spot.
- **A setup card** for each spot, to print or keep on the phone, and **Set up and checked**, which takes itself off when the spot changes. Today lists the spots still to check.
- Photos of the shelves show on the plant-sitter sheet, so a sitter knows where to look.
- **Each level of a shelf can have its own height**: the tall brown shelf's levels are 23, 13 and 27 in from the bottom, and a light spot says which level it is on ("Level 2 from the bottom, 13 in clear"), so the fit check uses the right one.
- **Measurements and photos** for every spot on Rooms and spots, outside ones too.
- Your measurements are in: the tall brown shelf, short brown shelf, tall black shelf, hutch and side table (and the pallet shelf, where it is already a spot of its own).

**What is in each pot** (step 9):
- **Potting mixes** (Care → Pots and trays → Potting mixes, or from any plant's page): your **recipes**, in parts by volume the way you scoop them ("3 orchid bark, 2 perlite, 1 coir"), each with the share of each part and an estimate of the whole mix: how much water it holds, how much air it lets in, and when it will want freshening. Once three plants in a recipe have six or more waterings logged, it also says how many days they go between waterings.
- **Amendments**: the eight you listed and fifteen more (sphagnum, peat, bagged potting mix, lava rock, calcined clay, grit, zeolite, rice hulls, tree fern, cork, compost, pon, and the additives slow-release fertilizer, dolomite lime and mycorrhizae), each with its grades and how it behaves in words. Change any that your pots disagree with, or add your own.
- **What it is in**, a new section on each plant's page: how it grows (soil mix, semi-hydro or water only), what holds its water (it drains, a tray, a catch pot, or the pot itself), the mix its species wants, and what is in the pot now, with a top or bottom layer. **What is it in now?** records it for a plant not repotted lately; **Repotted: record the new mix** also logs Repotted; **Save as a recipe** turns a pot's mix into a recipe.
- **Your semi-hydro pots are recorded**: P-032 in clay pebbles in its glass jar, P-092, P-094 and P-095 in clay pebbles with a sphagnum top layer, P-097 and P-098 in perlite, and P-096 in mostly orchid bark (tell me the rest of that mix when you can).
- **Care that fits.** Semi-hydro pots are **topped up** and **flushed**, and water-only plants get **fresh water** and a **root check**, each with its own button and reminder (weekly; the root check monthly; change these at the bottom of Potting mixes). Today's Water list, the plant's watering button, the plant-sitter sheet and the morning notification say "Top up" or "Change the water" for them instead of "Water". Today lists the pots due a flush.
- A warning on a plant's page when its soil mix does not suit what its species wants, and the repotting plan brings a pot forward when its mix is due for freshening.

**Compare lights** (step 10):
- **Compare lights** (from Care → Grow lights, or Search): all your grow lights and the ones you are considering in one table, worked out at one distance you choose (6, 12, 18 or 24 in) and hours a day you choose, because makers measure at different distances. Light (PAR), area lit, daily light, light per watt, price per light, colour, CRI, red and blue, which way it points, brightness steps, timer, socket, how it holds, size and price. Where a maker's figures do not reach, it says "Beyond its chart" rather than guessing.
- **Where the numbers come from** for each light: the maker's figures, Claude's estimate, or doubtful (the 4-head gooseneck and the 30 W bulb, whose listings contradict themselves).
- Search, sort by any column (the headings are buttons), filters shown as buttons you press to remove, a **Columns** choice that follows you, and **Pick** two to four lights to see them side by side. On a phone or with large text, each light is a card.
- **Add a light you are considering** from a listing, with its price and the date. **Try it in a spot** shows what each plant there would get from it against what it gets now, and whether it fits. **Bought it** moves it to Your lights without typing anything again. **No longer used** takes a light off Grow lights and keeps it on Compare lights.
- Potting mixes is found by Search too.

## 1.55.0 (2026-11-09)
Step 7 of the plan: releases on a rhythm, made by GitHub and fetched by the updater, with What's new on Today.
- **Updating is now one step.** Double-click **Update Plant Database.cmd** and type `Y`. It asks GitHub for the newest release, downloads it (and any photo pack you are missing) into `versions_plant-database`, then backs up, installs and restarts as before. Nobody has to save a zip into the folder first. If GitHub cannot be reached it uses the zips already there; `-NoDownload` skips the question.
- **Releases are made by GitHub.** When a new version reaches the main branch, GitHub builds its containers and then publishes a release with the zip, the photo packs and this list of changes at github.com/LibertyPrime8675309/plant-monitor/releases.
- **What's new on Today.** After an update, Today starts with "New in <version>" and that version's changes, with the rest folded away. **Got it** puts it away for you (each person has their own); "Every version's changes" opens the whole list.
- **An update is ready.** Twice a day the app asks GitHub whether a newer release exists, and tells the owner on Today when one does, with a link to what changed.
- **Test a restore.** Once a quarter, Today reminds the owner to restore the newest backup from the Backups page, so a backup is known to work. Doing a restore resets the reminder for 90 days.
- The rhythm from December: one release with new features on the first of each month, and small fixes in between only for something broken.

## 1.54.0 (2026-11-09)
Step 6b of the plan: anyone who can edit may add or correct a fact, and someone else checks it.
- **Suggest a change** under any fact on a species page, or **Add a fact** at the bottom. Say what the value is, where it comes from and how sure you are. It shows as a proposal, in a highlighted box, until another editor or the owner presses **Accept** (it becomes the value shown; the old one goes into the history) or **Reject** (with a reason, kept). Nobody but the owner can accept their own.
- **Facts to review** (Plants → Facts to review) lists every proposal waiting, with the value it would replace; Today shows editors a block while anything waits. The Audit log keeps who proposed and who accepted.
- Mushrooms have facts the same way (description, where they grow, what they do); a proposal that says a mushroom is edible, safe or medicinal is refused.
- Facts can move between installs: the export's JSON goes to `/api/facts/import` and arrives as proposals only.

## 1.53.0 (2026-11-09)
Step 6a of the plan: every fact about a species now says where it came from.
- **Facts and where they come from**, a new section on every species page: all the record knows about the species, in groups (temperature, light, water, soil, feeding, size, hardiness, origin and safety, pests, propagation, uses and partners, care sheet), each fact with its source, who noted it, when, and how sure it is. A fact that has changed shows its history.
- **Loaded once from what you already have:** the first time 1.53.0 starts it files about 2,800 facts from the uses and partners Claude wrote, from Claude's care sheets, and from the care values your plants agree on, each traced to the upgrade batch or the first plant list that set it, or to you if you changed it ("Edited in the app on P-003 by Ethan"). Nothing you typed changes, and your plants keep their own values.
- **A plant's page fills in from the species** any care field left empty on the plant, and says so in a line with a link to the species' facts. The plant's own value always wins; the edit form shows only what is really on the plant.
- **Download every fact (CSV)** from the section, or as JSON at `/api/facts/export`.
- Adding and correcting facts from the page, with review by another editor, comes next (step 6b).

## 1.52.1 (2026-11-09)
- Search finds the **Plant-sitter sheet** and the **Large-print care cards** pages (they are pages of their own, so they were missing from the list).

## 1.52.0 (2026-11-09)
Step 5c of the plan: the picture checker learns from you.
- **This is right** beside **Not this** on every name Identify offers. Press it and the picture is kept as a confirmed example of that species, and later pictures that look like it get that name lifted. On a plant's page it keeps the plant's main photo as the example.
- **Not this** keeps the picture too, so a later look-alike has that name lowered ("Lowered: looks like a picture that was not this").
- **Named mushroom finds** (fairly sure, or confirmed by an expert) now count as examples, like your named plants' photos always did.
- The Identify page says how many confirmed and rejected pictures the checker has learned from; the Audit log says who confirmed or rejected what.

## 1.51.1 (2026-11-09)
Step 5d of the plan: what you note about a mushroom.
- **Two more boxes on a find:** what kind of place it grew in (lawn, under trees, a garden bed, a field, wet ground, indoors) and the stem (length, thickness, colour, hollow or solid).
- **The usual answers offered** for spore print colour, colour change when cut, and smell: pick one of what a field guide asks for, or type your own words as before.
- The form says it plainly: nothing recorded here, and nothing the app says, means a mushroom is safe to eat.
- **Download the finds (CSV)** on the Mushrooms page, and the finds are now in **Download all data (JSON)** too, so an expert can see everything you noted.

## 1.51.0 (2026-11-09)
Step 5b of the plan: Identify in two modes.
- **What are you looking at?** Every page that identifies (Identify, Add a plant, Add several plants, a plant's own page) asks first, with two big buttons: **One of my plants** (a plant in the record, a cutting or a new pot of one: the names you already have count, as before) or **A new find** (a plant met in a garden, a shop or the wild: nothing you have counts; the plants recorded in this home's country come first). Your last answer is offered first, so Enter repeats it.
- **Stop being asked** by ticking **Do not ask again on this page** in the question, or in **Display settings → Identify**, one choice for each page. The choice follows you to every device you sign in on.
- **The country's plants** come from GBIF, the world's occurrence records: the first time a country is asked for, its list is downloaded in the background (about a minute for the United States, 48,000 species) and the result says so. The country is the one set for the home on Weather → Homes and places. Each lifted name says why ("Lifted: recorded in this country"), and every result says how it was checked.
- **Measured, not guessed:** the baseline you ran on November 8 (species first 40%, top 5 61% with the weighting) is in `dev/vision/README.md`, and `prior_test.py` has a "new find" row so the new mode can be measured the same way once the US list is on your PC.
- Fixed: the **suggest names from** list on Identify was never saved, so it went back to the first choice on every visit.
## 1.50.0 (2026-11-09)
The repotting plan (prototype #70, waiting since November 7 for the building work to finish; rebuilt the new way).
- **Today → Repotting** says which plants are due for a bigger pot or fresh soil this spring, from the "Repotted" entries in the care log and how fast each plant grows (fast growers every year, slow ones every 3 years; **Change** on any plant for 12, 18, 24 or 36 months, or no reminders).
- **Not recorded yet** lists the plants with no repotting logged. **When was it repotted?** takes a rough year (saved as April 15 of that year, marked as an estimate) or an exact date, and **Save for all** gives the whole list the same year in one go.
- **Signs a plant cannot wait for spring** and short steps for when you repot, on the same page.
- **On a plant's page**, a line under the care buttons with when it was last repotted and when it is next due. **On Today**, a **Repot this spring** section from four weeks before the season (March to May) until it ends; the rest of the year Today says nothing about it.
- Plants that grow in water are left out, and the plan follows the home you are looking at.

## 1.49.0 (2026-11-09)
Step 4c of the plan: the plant-sitter sheet by link.
- **Send the sitter a link instead of a printout.** On the Plant-sitter sheet page, under the choices, **Share the sheet by link** → **Make a link**. The sitter opens it on their own phone with no Tailscale and no sign-in, sees the same sheet in large print (with its own Smaller text, Larger text, Dark, High contrast and Print buttons), and ticks a real check box on each line as they go. Each tick is saved at once.
- **You see the ticks.** Back on your sheet, a ticked line shows a filled box and "Ticked by the sitter", and the link's row says how many boxes are ticked and when the page was last opened.
- **Links look after themselves.** A link stops working the day after your last day away, and **Take the link down** stops it at once; whoever opens it then reads "This sheet has been taken down" in plain words. Nothing but that sheet and its photos can be reached through a link.
- **One more Funnel command** makes links work from outside your home network: `tailscale funnel --bg --https=8443 --set-path=/share http://127.0.0.1:8080/share` on the PC, the same way as the calendar. Until the public address is saved in the calendar window, the page says the link works at home only. The README has the steps for cmd.exe, PowerShell and bash.
- Under the hood: the sheet's drawing code is now shared (`sitter-sheet.js`) between the page in the app and the sitter's page; two new tables, `sitter_shares` and `sitter_ticks`, are added to your database in place.

## 1.48.0 (2026-11-08)
Step 4b of the plan: a home is a site. Nothing changes until you set something on Homes and places.
- **Each home has a country, its own units and its seasons** (Weather → Homes and places, in the Plants column). Units there are what people see who have not chosen their own in Display. Seasons: a winter with frost, a cool season where frost is rare, or wet and dry seasons with no frost.
- **At a home with no frost,** Care has no Winter plan, Cold-night checklist, Coming inside or Back outside, and Today has no cold-night, coming-inside or frost blocks. Your plants' pages keep their winter plans.
- **Today follows the home you are looking at** for everything: feed, Needed from you and the health walk-through now list only that home's plants, like water, frost and turning already did.
- **Editors can be limited to some homes.** In the people list, untick a home for an editor and they can still see everything but cannot change plants there. You are never limited.
- The updater no longer prints a "Building the new version" heading before downloading the containers.

## 1.47.0 (2026-11-08)
Step 4a of the plan: units.
- **°F or °C, inches or centimetres, your choice.** Display settings has a new part, **Units**. "Where you are" sets everything at once (United States; Canada; Everywhere else), and Temperature, Lengths and Rain and water can each be changed by hand after that. The choice follows you to every device you sign in on, and into push messages and the calendar.
- Every page shows your units: plant pages and their gauges, Today, Weather and its charts, the cold-night checklist, Back outside, frost dates, Grow lights, Pots and trays, the group fit figures, the Library's hardiness line, Year in review, and notes that mention a temperature.
- What you type is taken in your units too (a plant's temperatures, the manual conditions, a light spot's distance, pot sizes) and stored as whole °F and inches underneath, so nothing changes for anyone who reads in the other unit.
- Two boxes stay in inches because they are copied from product listings: a grow light's "Light at distances" and the pot-size words.

Also, from your notes on 1.46.0 (November 8):
- **Search finds every page**, including Turn the pots and the health walk-through, by typing or by voice.
- **Plant-sitter sheet:** each plant's line now carries its photo, where it is and how to tell if it needs water, so there is no separate list at the end (the "plant list at the end" choice is gone; "A photo of each plant" takes its place). From the app on an iPad or iPhone home screen, the Print button becomes "Open in the browser to print", because that kind of app cannot print on iOS. Temperatures and rain on the sheet are in your units.
- **Health walk-through:** every photo of the plant is under the big one; press one to see it big. On a narrow window (an iPad upright with large text) the card is one column, so the questions are no longer squeezed beside the photo.
- **P-036:** no smell when a leaf is crushed rules out a chrysanthemum and points to a hydrangea cutting; its page says so and the request is closed.

## 1.46.0 (2026-11-08)
The first building release of the plan (`docs/PLAN.md`, steps 2 and 3). Nothing new to use; two things you will notice:
- **Updates are quicker.** The updater now downloads the release's three containers ready-built from GitHub (they are built there for every change, before it can be merged) instead of building them on your PC. An update takes a couple of minutes rather than ten or more. If GitHub cannot be reached, it builds them on your PC as before. The images are now named `ghcr.io/libertyprime8675309/plant-database:<version>` (and `-vision`, `-speech`) in Docker Desktop. **A release has to be merged on GitHub before you install it**, or the updater falls back to building.
- **Today keeps a fixed order.** The spring note, the frost-dates line, the plant-sitter link, the cold night, sensors, the health walk line, water, feed, shopping alerts, coming inside, turn the pots, needed from you and quiet today always come in that order, whatever happens to load first. Before, parts added by newer features landed wherever they could.
- Under the hood, for anyone adding features: a module now says what it adds (a page, a block on Today, something on a plant's page, a care kind) with one `addFeature()` call, and the server and the page find the modules, scripts and stylesheets by themselves. See `docs/ARCHITECTURE.md`, "The feature registry", and `docs/PROTOTYPING.md`. The six features that used to insert themselves by watching the page (turn the pots, health walk-through, frost dates, sensors, the care-card and plant-sitter links, the spring note) moved onto it. The stylesheet is one file in the browser and several in git.
- The "Health of the app" card on Settings and the health ratings list no longer share a name in the code (a latent mix-up, never visible).

## 1.45.0 (2026-11-07)
- **Frost dates** (prototype #65, with your four answers), from Round Rock's own weather history:
  - **On the Weather page,** the usual first and last frost-possible night (36°F), freeze (32°F) and hard freeze (28°F), with the earliest and latest seen and a table of past winters. On a clear, still night, frost can form in low spots even when the weather station reads 36°F.
  - **On the cold-night checklist,** a new part, "When cold nights usually come": your outside plants grouped by the temperature that damages them, one plant per line with its photo. Long groups show 5 plants and a button to show the rest.
  - **On Back outside,** a new part, "When the cold nights usually end": the usual last hard freeze, freeze and 36°F night, with how many days to go in spring.
  - **On Today,** "No freeze yet. The usual first freeze is N days away" in October and November, and the days left until the usual last freeze in February and March.
- **The T8 strip request is answered:** you have one strip, the 25 W one already on its card. It no longer shows in your requests.
- **The disk light request is answered too:** its label says it is ETI Solid State Lighting model A01062304A (sold as Commercial Electric), 9.7 W, 800 lm, 90 CRI, with the colour chosen on the fixture from 2700 to 5000 K. The model, your 5000 K setting and a note are on its card; the other figures it already had were right.

## 1.44.0 (2026-11-07)
- **Search by voice, on your own computer** (prototype #47, now part of the app). A **Search by voice** button sits beside every search box (and the **V** key). Say a plant, a code ("P 36") or "open" and a page ("open weather", "open coming inside").
  - **Your voice stays on your computer.** It goes to a new speech service that runs Whisper on the PC, not to Google or Microsoft. It works in Brave, Firefox, Chrome, Edge and Safari.
  - **The first time it starts** the speech service downloads its English model, about 465 MB. Until then the button says it is still getting ready. Its state shows on Identify and in Display.
  - It stops by itself when you pause, shows **Working out what you said…**, and the line under the button says what it heard and how many plants match. That line is also read aloud in your Read aloud voice.
  - **Display → Keyboard and voice → Search by voice:** show the buttons and speak, show them quietly, or hide them (which also turns off V).
  - On a phone, the microphone only works when the app is opened through its https Tailscale address.
- **Speak a note uses the same speech service** (it used the browser's recogniser, which sends your voice to Google or Microsoft). It records until you press it again, pause for about 3 seconds, or reach a minute, then adds the words to the box as a new sentence.
- **Turn the pots** (prototype #58). **Care → Turn the pots** reminds you to give each pot by a window a quarter turn, every 14 days to start with. It covers plants indoors and on the covered porch. **Turned** and **Turned all** sit on the page and on Today, and **Turned today** sits next to Watered today on each plant's page.
- **Health walk-through** (prototype #44). **Today → Health walk-through** takes you round your plants one at a time to say how each one looks. You can take a photo and add a short note, which goes into the plant's Health summary. Plants are due every 14 days, or every 7 when Poor or Critical, and a group's own number wins over both.
- **The updater builds the new speech service** with the rest. If only that build fails, Plant record and the picture checker still start, and the updater says so.

## 1.43.0 (2026-11-06)
- **A plant-sitter sheet to print when you go away** (prototype #41, now part of the app). **Going away? Make a plant-sitter sheet** on Today, or **Plant-sitter sheet for this group** on a group's page, makes a large-print plan for whoever looks after your plants.
  - You choose your first and last days away (up to 6 weeks) and which plants.
  - **Day by day**, it lists each plant to check for water, in walking order (outdoors first, then the porch, indoors and the garage), each with a tick box and the day's high and low.
  - **Cold nights in the forecast**, with the plants to bring in or cover and the temperature that harms or kills each one.
  - **A short plant list at the end:** where each plant is, how often to check it and the first line of its watering notes.
  - **Printing choices:** each day on its own page, and the plant list at the end. A **note for the sitter** (how to reach you, where the watering can is) prints at the top.
  - **Before you go** (on screen only) lists the plants to water before you leave. The printout is always black on white and large print, and the app remembers your choices.
- **Offline, the app opens as itself again** after you have opened a print page (care cards or the sitter sheet). Before, it could open as the print page.
- **Display** now names the side menu **Navigation** in its choices (two spots still said "On this page" and "Sections button" after 1.42.0).
- **GitHub's automatic checks work again** (they had not run in full since 1.32.0). Nothing changes in the app for this.

## 1.42.0 (2026-11-05)
- **Every section can be folded shut, on every page** (Ethan, November 5). Each section in the side menu has a **Hide** / **Show** button by its title. What you fold is remembered on that device for that page; plant pages share one memory, so folding Temperature on one plant folds it on all of them. Choosing a folded section in the menu opens it.
- **The side menu is called Navigation** (it was "On this page"), and its button on the edge of the screen says Navigation (it said Sections). **Display** has moved to the bottom of the Navigation menu. On a page with no sections, which has no menu, it stays in the corner.
- **Grow lights:**
  - **The top of the page stays in view as you scroll:** the title, the short description and a new table: Inside, Coming in, Assigned light spot, No assigned light spot, and the 7-day mol/m² average outdoors. **Hide the summary** folds them as one, leaving the title. The "This winter" box is gone; its numbers are in the table.
  - **Add a light** sits by the Your lights title, and **Set up a spot** by the Your light spots title.
  - **Each of your light spots folds.** Shut, it still shows its name, where it is, its mol/m² per day and how many plants. **Open every spot** and **Close every spot** are above them.
  - **The plants in a spot are two to a row** on a wide screen (one on a phone). Each shows its code on one line and its range on the next ("6–12 mol/m² per day").
- **Rooms and shelves:**
  - **Removing a shelf no longer takes the room with it.** The Remove button beside "The room itself" removed the whole room with its shelves, and the page jumped back to the top. Now each room's title has its own **New Shelf**, **Rename** and **Remove room**, and each shelf has its own Rename and Remove. Removing even the last shelf leaves the room, and each confirmation says which one goes.
  - **After any change the page stays where you were,** here and on every other page that redraws itself after a change.
  - **New Room** (it was "Add a room or shelf") and **New Shelf** open the **Build-A-Room** window. New Shelf fills in its room and puts you in the shelf box.

## 1.41.1 (2026-11-05)
- **The coming-inside checklist is tick boxes** (Ethan, November 5). Every step is listed in order with a tick box, its rating, why, and how to do it, on the plant's page and on the Coming inside page. Tick a step when you have done it; untick it to take it back.
- **Steps that are not recommended stay in the list,** marked "Not recommended: not needed" (or "not for this plant") with a dashed border, and can still be ticked.
- **Each plant folds shut on the Coming inside page,** showing its photo, its next step and how many recommended steps are done. Open one for its tick boxes. **Open every plant** and **Close every plant** are at the top, and a plant you opened stays open while you tick.
- Start the checklist moves you to the first tick box. The single "next step" button from 1.40.1 is gone; a spray's second round has its own **Round 2 done today** button.
- **Removing or renaming a room on the Grow lights page works** (it said "Request failed (405)"). A room with plants in it says to move them first.
- **The disk light's card uses the whole width** on the Grow lights page. A light with no photo was squeezed into the narrow photo column.

## 1.41.0 (2026-11-05)
- **The light spot window, reworked** (Ethan, November 5):
  - **Plants in this spot** is now one plant a row, with its photo, its light needs and a link that opens its page in a new tab.
  - Each row has a tag saying how the light, at the setting you have chosen, suits it ("Good", "A bit dim", "Too bright"), and it changes as you change the setting.
  - **Search plants**, **Show** (fits this setting, fits or nearly fits, not in a spot yet, ticked, lives inside, coming inside) and **Sort** (name, code, most light needed first, best fit first) sit above the list.
- **More about the chosen light**, right under the menu: type, power and colour, brightness steps, how many are free, and its strongest and weakest light within the distances it was measured at (PAR), with the daily light that gives (mol/m² a day) on 12 hours and from 8 to 16 hours.
  - For example, the SANSI 80 W bulb: 721 PAR at 12 in, down to 23.6 at 48 in on 25%; 1 to 31.1 mol/m² a day on 12 hours.
- **The Light menu** is A to Z, with the disk light in its own "Room lights" group. Each light says its type, watts, its most light and how many are free.
- **Best setting for the ticked plants**: one button picks the distance, hours and brightness that put the most of them in their range, and says how many fit.
- **A better spot for a plant that does not fit.** In the window and on the spot cards, a plant that is too dim or too bright says which of your other spots would suit it.
- **Add plants** on each spot card, straight to the plants not in a spot yet.
- **Set up all suggested spots** in one go, each changeable afterwards.
- **From a plant's own page** (Sunlight, Grow light this winter): Set up the suggested spot, Add it to one of your spots (each with how it suits the plant), or Set up a new spot for it.
- **Tick boxes and menus follow your theme.** On a computer set to dark mode with the app on its light theme, unticked boxes showed as dark squares (as in your screenshot). They now match the theme you chose.
- On a phone with large text, the verdict tags ("Too bright") wrap instead of pushing the page past the screen edge.

## 1.40.1 (2026-11-05)
- **Start the checklist** for getting a plant ready to come inside (Ethan, November 5: there was no way to start it). The button sits right under the plant's status, on its page and on each plant's row of the Coming inside page. After that, the same place has one button for the next step, named for what you did ("Inspected for pests today", then the next Best method), so you can work down the list without scrolling. **Undo the start** takes it back until you have done a step; **Go to the checklist** jumps to the full list, now headed "The checklist, in the order to do it".
- **Plants already inside can go through it too:** the 13 indoor plants (and any plant inside) have a Start the checklist button, for a new plant from a store or one brought in without a check. It is then kept apart from your other houseplants for 3 weeks from the day you started. A good one to start: the moth orchid with mealybugs.
- The updater's log has no more garbled progress bars from the app's own build. (The picture checker's build still shows them; they go the next time its packages change, so it does not download 1 GB again just for that.)

## 1.40.0 (2026-11-05)
- **One identifier** behind Identify, Add a plant and Add several plants: every photo of the plant is checked together, Pl@ntNet is part of the answer whenever its key is saved (always with "Ask Pl@ntNet on its own", or when this computer is unsure), and the two lists are merged into one, each name saying who said so and how sure. The likeliest **family** joins the likeliest genus.
- **Not this** and **Not this genus** on every name, on all three pages: the name leaves the list, the photos are checked again without it, and the choice is logged.
- **Check the name from its photos** on a plant's page (Plant identification): all its photos through the same identifier, **Use this name** renames the plant (the old names stay in its history), and a "Not this" there sticks to that plant for good.
- **Add several plants:** once you have sorted the photos, each plant's photos are checked together (that is what should have turned six guesses into two); **Check the photos again** and **Ask Pl@ntNet about this plant** on each plant.
- **Add a plant:** "Fill in the names from the first photo" now uses all the photos on the form, shows the full list with **Use this name** on each, and the same Not this buttons.
- The name a plant gets says which checker suggested it ("Suggested by the picture checker on this computer and Pl@ntNet from 3 photos").
## 1.39.2 (2026-11-05)
- **Corrections to the 13 new indoor plants** (batch B9): a few of their values were not from the app's own lists ("Indoors all year" as a winter plan, and some leaf-type, pot-size and pet-safety words), so filters and counts could miss them; and their sources now come only from checked links. Anything you edited on those pages since installing 1.39.1 is left alone.
- If you have not installed 1.39.1 yet, install this one instead; it has everything 1.39.1 had.

## 1.39.1 (2026-11-05)
- **Room for the content** (Ethan, November 5): list pages keep one row of controls (search, the one or two that matter most, sort) and fold the rest under **More filters**, which opens by itself while a folded filter is on. Plants page: Search, Home, Location, Sort on the row; Health, Group, Show, ID confidence and the rest folded. Library: Search, Look in, Sort; the rest folded. Identify → Your plant photos: the six extra selects that stood one under another, full width, are in the fold with the others (that was a mistake in 1.28.0). Audit log: the search and filters box starts folded unless a filter is on.
- **Read this page aloud** sits beside the page title on a computer instead of on a row of its own.
- A page with no sections (the Plants page, the Audit log and others) no longer shows the empty "On this page" menu; its width goes to the content.
- Plants page: a shorter line under the title; "Plants that need something from you", "Copy my answers for Claude" and "N to photograph" on one row.
- Grow lights: a light's name, count, model and place are text until you press **Edit the name, count, model and where it is**.
- Weather: the Location box is one line.

## 1.39.0 (2026-11-05)
- **Better names from Identify.** The picture checker now weighs its names toward what you are likely to be looking at: species and genera already in your record, houseplant genera, and the plants of your state, plus a lift for a name when one of your own named plants' photos looks like the picture (a new pot of a plant you have gets its name). Each lifted name says why ("Lifted: a houseplant", "looks like your photos").
- **Ten names, not three** (five shown, "Show 5 more names"), and the three likeliest genera: when no species fits, the genus is the safer answer.
- **Several pictures of one plant:** "Add another photo of the same plant" (or a camera shot) checks them together.
- **Three looks at each picture:** as it is, the whole picture letterboxed (nothing cut off a wide shot), and its middle, averaged.
- **Pl@ntNet first when unsure:** a new choice under Second opinions asks Pl@ntNet on its own whenever this computer is not sure, and shows its answer above the computer's own. Needs the Pl@ntNet key; one of its 500 free pictures a day each time.
- The updater rebuilds the picture checker container for this version; its first start re-reads the photo fingerprints it already has (no new download).
- The weights are a first setting by judgment, not yet measured on your photos: `dev/vision/prior_test.py` measures them on the PC when you want to tune them.

## 1.38.0 (2026-11-05)
- **Watering offline:** on Today, Watered and Still moist take the plant off the list at once without a connection; the care log shows the entry as "not sent yet" until it is sent.
- **Reconnecting:** the app notices when the plant server can be reached again (every 30 seconds, when the app comes to the front, when the network returns), sends what was waiting and redraws the page; **Try to connect now** on the offline note and the Offline use page. "Offline" now also means "the plant server cannot be reached" (Tailscale off, computer asleep), not only "no network".
- **Back returns to where you were** on a page; photo boxes have their size before the photo loads, so pages do not jump.
- **Photos on the Add a plant form**, with **Fill in the names from the first photo**. Identify's "Choose a photo" and the plant page's "Add photos" let the phone offer its photos instead of forcing the camera.
- **Adding a plant without a connection:** it is kept on the device (stand-in name allowed when there is a photo), sent later, and its first photo is then checked, with the names offered on the Offline use page.
- **Several plants from photos:** small previews made on the phone (no more white patches); under each photo you say "Same plant as the photo above", "A different plant", "Shows all of them" (a wide shot copied to every plant) or "Leave this photo out". The "minutes apart" grouping is gone.
- **The other changes made from a phone now wait offline too, and show at once:** "Log other care" and Remove on a care entry, Moved indoors and Covered on the cold-night list, Fed (a feeding), answers and "done" on requests from Claude, the Still-to-photograph ticks, photo captions, main photo and photo removal, the porch reminder, wishlist and species notes. Edits to a plant now show on the Plants page cards too, and photos added offline show as thumbnails in the "Not sent yet" line.
- On a phone the Save bar of a form sits above the bottom bar instead of under it.

## 1.37.1 (2026-11-05)
- Grow lights, from the labels Ethan photographed (batch B7): the SANSI tripod is model C23ZW016-H0045A27 (45 W, 120 V, 0.7 A, 4000 K, rated for wet locations); the Barrina T5 strips are model NC05 (5 W a strip, 100 to 277 V, up to 16 linked); the 4-head gooseneck has no model label, only "Max: 4 x 10 W" on its clamp, and its four bulbs are SANSI C21GL-GE26-10W, the same as the six spare 10 W bulbs. The request for the disk light's model stays open on its own.

## 1.37.0 (2026-11-05)
- **Share a photo from your phone:** with the app on an Android phone's Home Screen, "Plants" is in the share sheet; shared pictures open a page where you choose the plant and press Add.
- **Year in review** (Plants → Year in review): one card per plant for a year: health, moves, waterings, feedings, cold nights and hot days outside, requests, first and last photo; the hardest years first.
- **The mirror:** `mirror/` sets up a read-only copy of the app on another machine, kept current from the backups the receiver gets, on Tailscale as plants-mirror. Every page on it says so and links to the main app.

## 1.36.0 (2026-11-05)
- **Every page in its section's row:** the cold-night checklist, Coming inside and Back outside under Care; Around home under Discover; Offline decisions under Settings. Plant pages, plant cards and Today lead to Coming inside as well. The search window lists the same pages. (Ethan, November 4: "Getting plants ready to come inside" was only reachable from a button on the Winter plan.)
- **Summer heat for each plant** (About this plant): a verdict from the plant's heat-damage temperature and the weather history, and its AHS heat zone range against yours (batch B6 adds ranges with sources for 20 plants). "Summer here" filter on the Plants page; counts on the Weather page.
- **Calibrate the soil probe** in the app: dry air, then a glass of water; the app then works out the moisture from the probe's volts.
- **Soil moisture on the plant's page:** the last 60 days drawn on the Timeline with the waterings marked; each day's average on the fertilizer calendar.
- **Health of the app** card on Settings: version, backups and their copies, weather and store checks, problems, disk space.
- **Clear the saved pages** on the Offline page.
- Every Remove, Change, Delete and Download button says what it acts on; the smoke test checks for bare names.

## 1.35.0 (2026-11-04)
- **Your sensors** (Weather → Sensors): one card per sensor with its newest values in large type (soil moisture, air and root-zone temperature, humidity, light, soil pH, pot weight), a small line of the last 24 hours for each, and the day's lowest and highest. Name a sensor, say where it sits (a room or spot) and which plant's pot it is in: its values are then compared with that plant's ranges, in words with a mark (✓ In range, ↓ Dry, ! Too cold…), on the Sensors page and under Water and soil on the plant's page. A sensor that stops sending says Quiet.
- **Today** lists the sensors that need a look or have gone quiet.
- **Watering from the sensor:** a jump in soil moisture logs a watering for the plant (once a day; turn it off per sensor).
- **Sensor alerts** as notifications: a dry pot, dangerous cold, a sensor gone quiet, once a day each.
- **Pot weight:** readings can carry `weight_g` from a weighing cell under the pot.
- **ESPHome:** `sensors/esphome-plant-sensor.yaml`, a ready file for an ESP32 node with a soil probe, air sensor, light sensor, soil thermometer and weighing cell; the README says how to flash it.

## 1.34.0 (2026-11-04)
- **Today is the page the app opens on.** One line says what needs you, with a button to jump to each part; the cold-night warning is a section of the page; "Quiet today" says what is not due (pest rounds, the last store check and backup, problems). All plants is one click away (its address is now `#/plants`).
- **Shopping list for a store visit** (Shopping → Shopping list): choose a store; what it carries comes first with what you are watching for, the rest under "Not carried here". Add extra lines, tick what you bought, and "Done shopping" marks them as got it. Large print and Print.
- **Speak a note:** a Speak button on every box that takes several lines, when the browser has voice typing (Chrome, Edge, Safari). The words are added after what is there.
- **Room, area and shelf labels** on the Labels page: scanning one opens the Plants page showing just that place's plants.
- **Summer heat next to winter cold:** the Weather page's new "Your climate" section gives the USDA zone and the AHS heat zone (days above 86°F a year, hottest day, the hot months, each year's count) from your own weather history; plant pages say the heat zone next to the winter zone.

## 1.33.0 (2026-11-04)
- **Notifications** (Settings): messages on your phone or computer even when the app is closed. Turn them on per device; choose for your own sign-in which kinds reach you: cold nights (when the forecast turns, and a reminder at 3 pm the day before), Shopping alerts, what is due today (at 8 am), and requests from Claude. Cold nights and what is due are for the home you start on. They go through the browser's own push service and need the app's Tailscale address (or this computer itself).
- **Second copy of backups** (Backups page): each new backup is also copied to a folder on another drive (`PLANTDB_COPY_DIR` in `.env`; until then a `backups-copy` folder next to the data), and to another computer over Tailscale that runs the small **receiver** included in the release (`receiver` folder, with its own README). **Copy the newest backup now** tries it.
- **Search everywhere**: the Search button in the top bar, or the `/` key. Finds plants, pages, groups, rooms and spots, stores, mushroom finds, Shopping items and species in the library, grouped, with the arrow keys to move and Enter to open.
- The image build installs one more Python package (cryptography) for the notifications; the Dockerfile itself is unchanged.
- Top bar: when Search, Online, Location and Editing no longer fit beside the name, the Search button keeps only its magnifier and the Location button only its pin and place name (their full names stay for screen readers) before the bar grows another row. And when the bar is tall enough to scroll with the page, the open "On this page" menu no longer covers its left end.

## 1.32.0 (2026-11-04)
- **Jobs** (Settings): one list of what the app is doing in the background (weather updates, store checks, backups, library downloads, store map positions), when each scheduled one is next due and last ran, and what finished, with how long it took. The owner can start the weather update, the store check or a backup from there.
- **Under the hood:** the server's code is now in modules, one per feature, and the page's code in twelve files instead of one, so changes are smaller and safer. Nothing you see has changed.
- **Tests:** unit tests that run in a second, a runner for the browser checks, and GitHub runs both on every pull request.

## 1.31.0 (2026-11-04)
- **Windows High Contrast mode.** When Windows is set to a high-contrast theme, the chosen filter, the page you are on, keyboard focus, tags and alerts are all drawn with the theme's own colours and an outline, so nothing disappears.
- **Problems** (Settings): anything that went wrong in the background (a weather update, a backup, a store check, a library download) is listed in plain words, with the details folded away and a **Copy the list for Claude** button. The owner can clear them.
- **Restore** on the Backups page: puts a backup's database back in place. A backup of how things are now is made first, photos are never removed (ones in the backup that are missing are put back), and an older backup is brought up to this version. A backup made by a newer version is refused.
- **Starts on:** on the people list, the owner can choose which home each person starts on. Someone whose plants are at Nevada City opens the app there, and their own choice stands after that.
- **An older version will not change a newer database.** If an older zip is ever installed over a newer one, the app only shows a page saying which version to install, and leaves your data alone.
- Faster weather pages on a large history: indexes on the readings, listings and photos tables.

## 1.30.0 (2026-11-04)
- **Shopping** (under Discover): the stores are checked for your wishlist plants and for garden supplies.
  - Watch for pots and trays, potting mixes, amendments, fertilizers, pest control, frost cloth and covers, grow lights and timers, and tools and labels, each with its own alerts.
  - **Show** picks one kind (a dropdown on a phone), and **Stores near** picks Round Rock or Nevada City.
  - **Cheapest now** gives the price per quart, pound or square foot when a listing says its size, and a price alert can be per unit.
  - Each item lists the stores near you that carry that kind, with phone numbers you can tap.
  - **Watch for more on Shopping** on each pot or tray, **Watch for it on Shopping** for each N-P-K ratio on the Fertilizer page, and **Watch the stores for frost cloth** on the cold-night checklist.
  - The Wishlist page keeps your plants and points to Shopping for prices and alerts. The alert count is now beside Shopping.
- **Stores**: every store, grouped near Round Rock, near Nevada City, and online. Each store has its own page with its address and a map link, how far it is, phone numbers, hours, email, website, what it carries, the listings it has for you with the price before, and **What they had** notes after you call or visit.
  - **Edit details** and **Look them up on OpenStreetMap** fill in what is missing.
  - Details for the five stores near Round Rock, and six new stores near Nevada City (including Peaceful Valley Farm & Garden Supply, which is also an online store), come from their websites (batch B5).
  - The owner's store settings (on and off, how often, adding a store, the eBay and Etsy keys) moved to the Stores page.
- **Quicker pages:**
  - The page you choose shows at once, with its name and "Loading" if it takes a moment.
  - A page you opened before shows straight away from what this device had, then checks for anything newer.
  - Pointing at a link starts loading it, and the other pages of the section load in the background.
  - The plant list, frost and groups no longer hold up every page.
  - Answers are sent squeezed, about five times smaller, and the server handles more requests at once.
  - **Settings, Debug, Page timings** shows how long each page took and why.
- The third extra palm and "any plants not yet photographed" are ticked off the Still to photograph list (batch B5).
- No new photo pack. The picture checker is unchanged.

## 1.29.0 (2026-11-04)
- **A clearer top bar.** Six sections: **Today**, **Plants**, **Care**, **Weather**, **Discover** and **Settings**. The pages of the section you're in are on a second row:
  - Plants: All plants, Groups, Add plants, Mushrooms, Rooms and spots, Photos, Labels.
  - Care: Winter plan, Fertilizer, Grow lights, Pots and trays.
  - Weather: Weather, Homes and places.
  - Discover: Identify, Library, Wishlist (its own link now, with the alert count).
  - Settings: a new Settings page (people, Display, Debug, keys and more), Offline use, Backups, Audit log.
  - The version number stays beside the name on every page. The Location button now says **Home: Round Rock, TX**. Debug has moved to the Settings page.
- **Where a plant is, in three steps:** outside or inside, then the area or room, then the spot.
  - Each home has its own list on the new **Rooms and spots** page (under Plants). Rename anything by typing over it; add and remove areas, rooms and spots.
  - Outside areas can have a **roof overhead** (counts as a covered porch) and inside rooms can be **heated** or not (not heated counts as a garage or shed), so frost warnings and watering keep working.
  - Your Rooms and shelves from the Grow lights page are now rooms and spots here, and light spots choose from the same list.
  - Your plants are already in the right area for their old Location. **Spots to sort out** suggests a spot for each place written on your plants; check the names and press **Make these spots**.
- **Pots and trays** (under Care): each pot and catch tray you keep, with shape, sizes in inches, drainage holes (pots), material (or your own words), photos and how many you have. A **3 / 5 in use** count sits next to the quantity, with links to the plants using them. The square feet are worked out (a round one counts as the square around it). Choose a plant's pot and tray on its page.
- **Grow lights use them:** a plant takes up the floor of its catch tray, or its pot when it has no tray, when the suggested layout works out how many plants fit under a light.
- **Edit right on the page.** On the light cards, the pots and trays, Rooms and spots, and a plant's main details, type or choose a new value: it saves when you leave the box or press Enter, Escape puts back what was there, and the message that follows has **Undo**. Longer text (notes) has a small **Edit** button. People who can only view see the values but cannot change them.
- **Your lights** is at the top of the Grow lights page and folds; it remembers how you left it.
- **Settings follow you.** The Plants filters, the Library's choices, folded sections, the Location button and Identify's list are saved for your sign-in, so any device you sign in on picks them up. Display settings stay on each device unless you tick **Use these on every device I sign in on** in that part of Display.
- **Grow lights (batch B4):** the SANSI T8 strip's model (C21GL-LT01-25W), 25 W, 120 V and 0.5 A. It is one strip, not a set, and its note says the power button steps the brightness and holding it turns the strip off.
- **P-036:** the stems are round, so it is not in the mint family. It now asks only about the smell.
- No new photo pack.
- Includes everything in 1.28.0 below.

## 1.28.0 (2026-11-03)
- **A second home: Nevada City, California.** It has its own weather, frost warnings, watering and hardiness zone.
  - Every plant has a **Home**. Your plants stay at Round Rock.
  - The Plants page has a **Home** filter, and each card says its home.
  - Choose a home with the **Location** button: its frost warnings, watering and Back outside list only its own plants.
  - On the Weather page, each place says whether plants live there, and how many.
- **Add several plants at once.** Add a plant now has **Several plants from photos**:
  - choose all the photos at once, and the picture checker looks at each one;
  - photos taken close together that look alike become one plant;
  - names, family, genus, plant type, safety for pets and ID confidence are filled in from the likeliest species;
  - a review screen lets you pick another name, fix anything, and move or leave out photos. A plant that looks like one you already have is flagged and not ticked;
  - nothing is added until you press **Add N plants**.
- **Your plant photos on the Identify page:** one row per plant with its photos in a strip, and the same search and filters as the Plants page.
- **Not tied to Texas any more.** The Library's lists, filters and tags (now **Your area**), Identify's state list and the question sent to Claude follow the place in use. Nevada City gets California's lists. The Texas invasive list only shows for places in Texas.
- **Photos for offline use, by area.** The Library downloads the plants of any country, state, county, city or park, in a table showing photos downloaded out of how many, the percent, **Check for updates** and the date last updated. The offline copy on phones keeps these areas.
- Fixed in 1.27.3 and included here: the "On this page" menu marks the section you chose.
- No new photo pack. The picture checker container is rebuilt by the updater (its code changed; nothing new to download).
- Includes everything in 1.27.3 below.

## 1.27.3 (2026-11-03)
- **Fixed: the "On this page" menu.** Choosing a section near the end of a short page (such as "How groups work" on Groups) now marks that section in the menu. Before, the page could not scroll far enough, so the menu kept marking the section above it, or seemed to ignore the click.
  - The section you choose stays marked until you scroll the page yourself.
  - The section you jump to gets a thick outline for a couple of seconds, so you can see where it is, even when the page did not need to move.
  - The same goes for the row of section buttons on plant pages.
- Includes everything in 1.27.2 below.

## 1.27.2 (2026-11-02)
- **Grow light details from your labels.** Six of your lights now have their model numbers and power ratings on the Grow lights page:
  - **Barrina standing light:** model T10F20, 100 to 277 V.
  - **SANSI 80 W folding bulb** (the 4-arm light): model C21FS-BE26, 120 V, 1.1 A.
  - **SANSI 30 W bulbs:** model C23ZW005-V0030A29, 120 V, 0.65 A.
  - **SANSI 10 W bulbs:** model C21GL-GE26-10W, 120 V, 0.2 A.
  - **SANSI pot clip lights:** model C23ZW013-T0005A27, a 120 V adapter (0.05 A) and a 5 V USB lamp. The clip fits a pot rim up to 0.4 in thick (the page said 0.8 in).
  - **GooingTop 2-bar clip lights:** 40 LEDs on each bar. The light estimate is adjusted to match.
- **Notes from the labels** on each of the SANSI lights: none of them work on a dimmer, they are fine in damp places such as a covered porch but not in rain, and they need an open fixture or shade, not a closed globe.
- Anything you changed on these lights yourself is left as you set it.
- No new photo pack this time.
- Includes everything in 1.27.1 below.

## 1.27.1 (2026-11-01)
- **Five new plant pages** from your photos of November 1:
  - **P-085** and **P-086**: the two philodendrons with "Philodendron Royal Queen" stakes. A true 'Royal Queen' has near-black leaves, and these are orange from the sun, so each page says the name may be 'Prince of Orange' instead. A new leaf grown in bright shade will tell.
  - **P-087**: **Alocasia 'Frydek'**, your third Alocasia (the "fuzzy pale-green-leaved plant").
  - **P-088**: the **young Monstera** in the maroon pot with the 'Monstera' tag.
  - **P-089**: the **Mini Monstera** (Rhaphidophora tetrasperma) beside it, the "climbing aroid". It has its own uses, partners and propagation.
- **New photos and health notes** for the purple fountain grass (P-054), the iris (P-064), the curly Boston fern (P-083) and the young Monstera in the beige pot (P-084).
- **Still to photograph:** three items ticked off (the fuzzy plant, the 'Monstera' pot and the climbing aroid).
- **Photos:** this release comes with a new photo pack, `plant-database-photos-B1.zip`. Keep it next to the release zip.
- Includes everything in 1.27.0 below.

## 1.27.0 (2026-11-01)
- **New section on every plant page: Uses, partners and propagation.** It's also on Library species pages, and on mushroom finds as "What it does, and growing it".
  - **Uses** with their safety warnings (aloe gel for minor burns, prickly pear pads, fig fruit, dye from cosmos and gardenia...), and whether it's good for **compost**, and why.
  - **Keeps away** (deer, animals, aphids...) and **Brings in** (bees, hummingbirds, butterflies, helpful insects).
  - **Good partners** and **Keep apart from**, each saying how well it's known: shown in trials, gardeners' lore, or simply the same (or different) light and water. Partners you already have are linked.
  - **Propagation**: methods and the best time of year in Round Rock.
  - **Breeding**: how it crosses, with links to your plants of the same species and the ones it may cross with (your three aloes, the haworthias and the hardy aloe, for example). Patented varieties such as the Queen of Elegance rose are flagged.
- These are filled in for your plants (about 50 species). For any other species, **Write them with Claude** on its page uses the owner's key and keeps the result. For mushrooms they never include eating them.
- **Wishlist prices and stock.** The shops you chose are checked every 12 hours (or when you press **Check the shops now**) for everything you still want.
  - **Shops:** eBay, Etsy, Steve's Leaves, Gabriella Plants, Logee's, Costa Farms, Wildseed Farms, Native American Seed, Baker Creek, Burpee and North Spore, plus Round Rock Garden Center, Snooper's, Cantu Imports, Mind's Eye Plants and Barry Hill. The owner can add more.
  - **On the Wishlist page:** the cheapest listing now, how many shops have it, and every listing with its past prices.
  - **Alerts:** set a price to watch for, or ask to hear when it's in stock. Alerts show on the Wishlist page and on Today, with a count beside Library in the top bar.
  - **eBay and Etsy** need free keys, which the owner saves at the bottom of the Wishlist page.
- Includes everything in 1.26.1 below.

## 1.26.1 (2026-11-01)
- **The top bar on a computer uses the whole width of the window.** It used to stop well short of both edges.
  - "Plant record" and its version are on the left, and **Online**, **Location** and **Editing as** (or **Signed in as**) are side by side on the right.
  - The page links have a line of their own underneath, all in one row, spread evenly across the window. On your 1920 × 1080 and 2560 × 1440 (150%) monitors they no longer wrap onto a second row.
  - On a window wide enough for everything, it is all on one line.
- Includes everything in 1.26.0 below.

## 1.26.0 (2026-10-31)
- **Pages use more of the screen.**
  - Paragraphs and lists run the full width of the page instead of stopping about two thirds of the way across. On the Groups page, for example, the groups now sit three or more across on your monitor.
  - **Today** shows its jobs in two columns on a wide screen.
  - Species pages, mushroom finds, Identify and the edit forms put their sections side by side when there is room.
- **New Display setting: Line length** (under Page layout). **Use the full width** is the usual choice. **Shorter lines** brings back the old limit of about 70 letters, which some people find easier to read.
- **Large text on a computer:** when the list of pages would take more than two rows (or the top bar more than a fifth of the window), it folds behind the same **Pages** button, so the bar at the top is one row. If the bar is still tall, it scrolls away with the page instead of staying pinned.
- **Phones and tablets with large text:**
  - The list of pages folds behind one **Pages** button at the top, which names the page you're on. Press it to see all the pages.
  - **Sections**, **Debug** and **Display** share one bar along the bottom of the screen instead of piling up over the page.
  - Smaller margins at the sides, so more words fit on each line.
  - Tables too wide for the screen (the cold-night checklist, the 7-day forecast, Fertilizer, Grow lights, Backups) turn into one box per row, with each value next to its column's name, instead of scrolling sideways. The long weather log still scrolls.
  - The "Shortcut: R" note under **Read this page aloud** is left out on phones and tablets, which have no keyboard.
- **Fixed:** photos on the Plants page and in the Library were about three times taller than they should be.
- Includes everything in 1.25.0 below.

## 1.25.0 (2026-10-31)
- **Display settings, rearranged as you chose (option C):**
  - The settings are in five parts (Text and colours, Page layout, Reading aloud, Photos and touch, Keyboard), listed on the left. Press one to jump to it.
  - The window fills most of the screen, and the settings sit side by side, so you scroll much less.
  - **Done** and **Reset to defaults** stay at the top, however far you scroll. Reset to defaults now leaves the window open.
  - On a phone or an upright tablet it covers the screen, with the parts as a row of buttons.
- **All pop-up windows:**
  - are wider;
  - keep their buttons in view at the bottom while you scroll;
  - close when you click or tap outside them, the same as Cancel or Done. Confirmations stay small.
- Includes everything in 1.24.0 below.

## 1.24.0 (2026-10-31)
- **Works without a connection on phones and tablets.**
  - Press **Online** at the top of the page and tick **Keep a copy on this device**. The phone then keeps every plant, mushroom find, care log and photo (full size) and opens the plant record with no signal at all.
  - Offline you can log care, edit and move plants, add photos and mushroom finds, and use your notes and wishlist. Pictures for Identify are checked once you're back online.
- **Changes are sent by themselves when the phone is back online**, each one only once. If someone changed other things on the same plant meanwhile, both are kept. If you both changed the same thing, nothing is overwritten: **Needs your decision** shows both side by side, and you choose.
- The **Online / Offline** button at the top says, in words, how many changes are waiting and how many need a decision.
- **iPhone and iPad:** add the plant record to the Home Screen (Share, then Add to Home Screen) and open it from there, so iOS keeps the saved copy. See README, "Offline use on phones and tablets".
- A mushroom find now takes its location from its photo on the computer, so this also works for finds added offline.
- Includes everything in 1.23.0 below.

## 1.23.0 (2026-10-31)
- **Every species page in the library now has more sections:**
  - **Here at home:** native or introduced in Texas, how often it's been recorded growing wild within 31 miles of home, whether it's flowering there now, and a warning if it's on the Texas invasive plant list.
  - **Will it survive outside here all year?** It answers from whether it grows wild nearby, or from its care sheet's hardiness zones against your zone (9a).
  - **Pets:** the ASPCA's answer for dogs, cats and horses.
  - **Care sheet:** **Write a care sheet with Claude** writes one for Round Rock, using the owner's key. It is kept, and marked as not checked by a person.
- **A new library filter, Texas and home:** native to Texas, introduced, invasive, grows wild near home, flowering near home this month, fungi found near home this month, likely to survive outside here, and safe for (or toxic to) dogs and cats. The cards show the same things as tags.
- **Around home:** what's flowering and the fungi found near home this month, and what's recorded wild there most often.
- These lists come from iNaturalist and the ASPCA. They are fetched in the background the first time you open the library after updating, and kept on your computer. **Lists about your area**, at the bottom of the Library page, shows them.
- Includes everything in 1.22.0 below.

## 1.22.0 (2026-10-31)
- **Mushrooms, on a page of their own.** **Mushrooms** in the top menu keeps a record of each mushroom you find (F-001, F-002…), in the yard, a plant pot or anywhere else:
  - photos from your phone's camera, with the location taken from the photo or from **Use my location now**;
  - where and when, what it grew on, and what it looks like (gills or pores, ring, cup at the base, spore print and so on);
  - its name, and how sure it is;
  - **Identify the photo shown** compares a find's photo with about 49,000 fungi, on your computer.
  - A safety note on every mushroom page. The app never says a mushroom is safe to eat.
- **Fungi in Identify and the Library.** Choose **Fungi worldwide** under **Look in**. Fungus pages offer **Record a find of this**.
- **A wishlist.** **Add to my wishlist** on any species page, and **Your wishlist** on the Library page, with **Got it**, where to find it and notes.
- **Your own notes and tags on any species**, shared with everyone who has access. Tags show on the library cards, and **Show** can list your wishlist, your notes or one tag.
- **Photos for offline use.** The owner can download the photo and facts for every Texas plant in the background (about an hour and a half, about 300 MB).
- **The first start after this update** downloads about 100 MB of fungus fingerprints for the picture checker, which takes a few minutes. Its container is rebuilt too.
- Includes everything in 1.21.0 below.

## 1.21.0 (2026-10-31)
- **"Watered today" works once a day.** After you press it on a plant page it says **✓ Watered today** and is switched off until tomorrow. Undo, or Remove in the care log, switches it back on. A plant can't get two waterings logged for the same day any more, from any button.
- **Water all** on the Plants page marks every plant shown (with your filters) as watered today. Plants already watered today are skipped. It asks first, and the message has Undo.
- **Wide photos are no longer blurry on the Plants page.** They used to be cut down to a tall slice and stretched. Now they're shown whole, with a plain band above and below, and every card photo is sharper. Display, "Photos on the Plants page", changes this: you can always fill the card, or always show the whole photo.
- **The library is now a browsable reference.** It lists every species in the chosen list without a search. You can search as you type, filter by kind of plant, family, where it grows wild, yours, and common name, sort, and switch between cards and a table. Each species has its own page with photos, a description, names, classification, US states, your plants, lookalikes and links. Photos and descriptions come from iNaturalist and Wikipedia, fetched once and kept on your computer; the owner can turn that off at the bottom of the Library page. See README, "The plant library".
- Includes everything in 1.20.0 below.

## 1.20.0 (2026-10-31)
- **Browse a plant's photos on the Plants page.** Each card with more than one photo has **‹** and **›** buttons and says "2 of 5". On a phone or tablet you can swipe left or right on the photo. This doesn't open the plant; clicking anywhere else on the card still does.
- **Choosing the main photo is easier to find.** On a plant page, the main photo now says "★ This is the main photo" under it, and its thumbnail is marked **★ Main**. Pick any other photo and press **Make this the main photo**. The Plants page, the care cards and plant link previews then show it.
- **Care cards, as you asked:**
  - **4 × 6 inch cards** are now the usual size: one line each for water, light, temperature, humidity, feeding and dangers, in large print. They print sideways on 4 × 6 inch paper. 78 of the 82 plants fit on one card; the rest run onto a second. The full page is still there under **Size**.
  - **Dangers to pets and people are shown to start with.** (Your earlier choices on that page start over once, so the new defaults apply.)
  - **The smallest text is bigger.** The "Printed on" line and "Scan for the full page" are now the same size as the notes. Nothing on a printed card is smaller than about 16 point.
  - **Print care cards for all plants** is on the Labels page.
- Includes everything in 1.19.1 below.

## 1.19.1 (2026-10-31)
- **Fixed: the updater can delete old Docker images again.** At the end of an update it offers to delete the images older versions left behind. When you answered yes, it said "invalid reference format: repository name (library/Stop) must be lowercase" and deleted nothing, because a name mix-up in the updater asked Docker for an image called "Stop". Your app and data were never affected.
- The updater now lists every older image, including the picture checker's (about 2 GB each), and deletes all of them when you say yes. The fix takes effect from the update after this one, because each update runs the updater that was already installed. While installing 1.19.1, just press Enter at that question.
- Includes everything in 1.19.0 below.

## 1.19.0 (2026-10-28)
- **Undo right after a care button.** After you press **Watered**, **Still moist**, **Watered all** or save **Log other care**, the message that appears says what was saved and has an **Undo** button (and **Close**).
  - It stays for 30 seconds and counts down, and the countdown pauses while the pointer or keyboard focus is on it.
  - With a keyboard, **U** undoes it while the message shows.
  - Undo removes only the entries that press made. For "Watered all" it says how many.
  - The change log records it as "Undone right after it was logged".
- **Large-print care cards.** Plant pages have a new **Large-print care card** button, and group pages have **Large-print care cards** (one card for each plant).
  - Each card has the plant's name, code, place and winter plan, its photo, and a code to scan that opens its page.
  - Boxes headed Water, Light, Temperature, Humidity, Feeding and, if you tick it, Careful (dangers to pets and people).
  - Above the cards you choose short or full notes, and whether to show the photo, the scan code and the dangers. Then press **Print**.
  - The printout is always black on white, large print (about 16 point notes, 20 point main facts), one plant per page.
- Includes everything in 1.18.1 below.

## 1.18.1 (2026-10-28)
- **The top menu fits on iPads again.** On an iPad mini (and other mid-size screens with larger text) the menu links were squeezed into one narrow column, one link per line, so the menu filled the whole screen. Now the links sit side by side and wrap onto a few rows. On narrower screens the menu gets its own full-width row under the name, and the Location and "Editing as" buttons sit side by side when they fit.
- Includes everything in 1.18.0 below.

## 1.18.0 (2026-10-26)
- **Identify a plant** (new page in the top menu). Point your phone or computer camera at a plant:
  - If it's one of yours, a window names it and says how sure it is, for example "Very likely P-020: Fiddle-leaf fig, 93% sure". It shows your picture next to the plant's closest photo, with **Open its page** and **Add this picture to its photos**.
  - When it is unsure between a few of your plants, it asks **Which one is it?** with their photos.
  - When it's probably not one of yours, it suggests what it could be. You choose the list it names from: Texas plants, plants with a common name and all US plants, US plants, or all plants worldwide. Each suggestion links to USDA PLANTS, Kew and Wikipedia, and has **Add as a new plant**, which fills in the names and attaches the picture.
  - It also reads the QR codes on plant labels.
  - **Use a photo instead** checks a photo you already have.
- **It all runs on this computer**, in a new container called `plant-vision`, with the free BioCLIP 2.5 model. The first start downloads about 5 GB into `data\vision` and takes 20 to 40 minutes; the page shows how far it has got. After that it needs no internet. See README, "Identify a plant and the plant library", which also says how to stop it or use a smaller model.
- **Second opinions:** when it is unsure you can press **Ask Pl@ntNet** (free key, 500 pictures a day) or **Ask Claude** (your Anthropic API key, a cent or two a picture). Save the keys once at the bottom of the Identify page. They are never shown again, only their last 4 characters.
- **Plant library** (new page in the top menu): look up any of 349,000 plant species by scientific or common name. It shows the family, whether the plant grows wild in Texas or other US states, and whether you have it. It has the same links and an **Add to my plants** button.
- People who can only view can use Identify and the library, but can't add pictures or plants or ask for second opinions.
- If the picture checker can't be built during an update (for example, the internet drops), the updater now starts the rest of Plant record without it and says so.

## 1.17.1 (2026-10-26)
- **Fixed: "Add a plant" works again.** The form stopped with "Something went wrong: Assignment to constant variable" instead of opening. It had been broken for a while; plants added by upgrade batches were not affected.
- Includes everything in 1.17.0 below.

## 1.17.0 (2026-10-26)
- **More filters on the Plants page,** in a fold-out under the filter row (it says how many are on):
  - **Light needs:** low light, bright indirect light, some direct sun, or full sun.
  - **Pets:** safe for pets (only where the ASPCA lists the plant as non-toxic), not known to be toxic, mildly toxic, or toxic.
  - **Winter here:** hardy here, not hardy here, or annual / no zone set, comparing each plant's zone with yours.
  - **Care today:** water or feeding due, as on the Today page.
  - **Grow light:** under a grow light spot, or not.
  - **Leaf type** and **pot size.**
  - **Photos:** no photo yet, or the newest photo is over a month old.

  They are also in the Previous / Next panel on plant pages, and are remembered like the other filters.
- **Safety for pets** is a new field on every plant, filled in for all of them. It shows in the Dangers box on each plant page, and you can change it under Edit, "About this plant".
- **Your answers:** the young Monstera's page now says it started with at least five larger leaves without holes, before an animal ate them. The fern's tag request is closed.

## 1.16.2 (2026-10-26)
- **Plants page filters:**
  - **Show:** active plants only (the usual), active and archived together, or archived only. Archived plants say "Archived" on their card. It replaces the "Show archived plants instead" box at the bottom of the page.
  - **Location:** only the plants outdoors, on the covered porch, indoors, or in the garage or shed.
  - Both are also in the Previous / Next panel on plant pages, and are remembered like the other filters.
- **Your porch shelf photos are in.** This replaces 1.16.1, which you can ignore.
  - **New page: Chinese evergreen, red speckled (second).** The second one on the shelf, not P-028. It is healthy and has a new pink shoot at the base. The mix has dried hard and shrunk from the pot wall, and white mineral crust is building up on the pot; its steps say how to fix both.
  - **New page: Boston fern, curly (grey bowl).** A second curly fern, mostly dead fronds but with healthy new ones coming. Spurge weed is growing in its pot.
  - **New page: Monstera, young (beige pot).** Young shoots with their first holes, coming from an old knot of roots.
  - **Pink Princess cutting (P-035):** its tag reads "PP-1", so that request is answered. The bamboo stake is still down in the hollow stem; pulling it out is still the first step.
- Two new requests: a close photo of the fern's tag, and how the young Monstera started.
- Photos come in the photo pack `plant-database-photos-batchA7.zip`, already in your `versions_plant-database` folder.

## 1.16.0 (2026-10-25)
- **Groups of plants.** A new **Groups** page, in the top menu. A plant can be in several groups.
  - **Smart groups** have a rule, such as "Genus is Philodendron" or "Location is Covered porch". Plants that fit join by themselves. While you make one, the window lists the plants that fit.
  - **Hand-picked groups** hold the plants you choose.
  - **Suggested groups** are ready to add with one press. They cover plants of the same genus (Philodendrons, Roses, Majesty palms and more), families that share care (Aroids, Cacti, Aloes and haworthias) and plants under the same grow light.
- **On the Plants page,** choose a group to see only its plants, or sort by group. Previous and Next Plant follow the same choice.
- **On each plant page,** the card at the top lists the plant's groups. **Change groups** adds it to hand-picked groups or makes a new one.
- **Each group's page** shows its plants and what suits all of them: temperature, humidity, light, soil, how warm to keep them, and their potting mixes and fertilizer. Where the plants disagree, it names the odd ones out.
- **Do something to all of them:**
  - **Log care** (watered, fed, repotted, sprayed and so on) for every plant you tick.
  - **Move them:** a new Location or Spot, or under a grow light spot.
  - **Change a setting**, such as the potting mix or how often to water. You see each plant's current value first and choose which to change. **Undo this change** puts them back, except any plant changed again since.
- Anyone who can edit can make and change groups. People who can only view see them.

## 1.15.0 (2026-10-25)
- **Your plant calendar.** Feeding days and cold nights can go into Google, Outlook, Samsung or Apple calendars, with reminders at times you choose.
  - Find it at the bottom of the **Today**, **Fertilizer** and **Cold-night checklist** pages: **Set up your calendar**.
  - One feeding day a week on the day you choose. A plant is never fed early: it goes on the first feeding day on or after it is due.
  - Subscribe with a private link so it updates by itself. For Google, Outlook.com and iCloud to reach it, the README and the window have the Tailscale Funnel steps. Funnel shares only the calendar link.
- **Back outside.** A spring page, from **Winter plan**, that says which indoor plants can go back out, using each plant's own temperatures and the 7-day forecast: Ready, Safe but cool, Too early, or Not yet.
- **Your lamps and sockets recorded.** You have 14 sockets for 9 bulbs, so every bulb can be used. Each bulb's "Where it is" has a suggestion you can change:
  - the 80 W bulb on the long-cable socket, hung bare;
  - the two 30 W bulbs in two clamp lamps;
  - the six 10 W bulbs in the third clamp lamp and five bare sockets, leaving five bare sockets spare.

## 1.14.1 (2026-10-25)
- **Swipe between plants.** On a phone or tablet, swipe left on a plant page for the next plant, or right for the previous one.
  - A label shows which plant is coming, and says "Let go to open it" once the swipe is far enough.
  - It ignores up-and-down scrolling, short nudges, swipes that start on a menu or the photo, and swipes from the very edge of the screen, which your phone uses for Back.
  - Turn it off in **Display** if it gets in your way.
- **The section menu lists every part of a plant page.** It now includes **Photos** and **Name and details**, the card at the top with the name, location and ID.
  - The row of section buttons now has every section too, including "Details", "Coming inside" and "Timeline", which were missing.
  - Both lists are made from the page itself, so sections added in future updates appear in them by themselves.

## 1.14.0 (2026-10-25)
- **About this plant**, a new section on every plant page, after Identification. For all 81 plants it gives:
  - type of plant (tree, shrub, vine, succulent and so on) and its classification: kingdom, order, family, genus and species;
  - mature height and width in the ground and in a pot, growth rate and lifespan;
  - USDA hardiness zones, and whether it is hardy where you are. Round Rock works out to **zone 9a** from your own weather history (a coldest night of about 22°F in a usual winter), and is on the line between 8b and 9a on the 2023 USDA map;
  - native range around the world, conservation status (IUCN Red List and CITES where they apply) and invasive risk;
  - flowers, fruit (and whether it is edible), and propagation, step by step;
  - dangers to people and to pets, in their own box with the Poison Control and ASPCA numbers.
- **Sources with links** under every plant: the extension services, botanic gardens and references the details came from. They open in a new tab.
- Where a plant's identification is less than 85% sure, the section says the details are for the closest match.
- Everything here can be changed with **Edit**, under "About this plant". The update only fills fields that are empty, so nothing you typed is replaced.

## 1.13.1 (2026-10-24)
- **Rooms and shelves** on the Grow lights page. Your rooms and shelves are listed, ready to use:
  - Downstairs Living Room: Tall Black Shelf, Tall Brown Shelf, Short Brown Shelf, Large Brown Hutch and Side Table
  - My Bedroom: Shelves
  - Garage
  - Upstairs Living Room

  Add more at any time, for example each bedroom shelf you put up. A light spot now has **Where**, so you choose which room and shelf it is on.
- **Manufacturer model** for every light, to fill in from its box or label.
- **Your answers recorded:** all the bulbs use the E26 base, and the disk light is new and can go anywhere. Two new questions are in the open requests: what will hold the bulbs, and the model numbers.

## 1.13.0 (2026-10-24)
- **Grow lights page.** Your 11 grow lights are in the app, from the photos and listings you saved:
  - each with a photo, how many you have, its timer and brightness steps, and the maker's light figures (or Claude's estimates, marked, where the maker gives none);
  - the maker's charts open as pictures.
- **Light spots.** Say which light is over which plants, how far away, for how many hours and how bright. The app works out the daily light at the leaves and says for each plant whether it is too dim, good or too bright, as you change the setting.
- **Suggested layout.** For the 41 plants that live inside or are coming in, a plan that shares your lights out. Plants needing the most light go first, each under the smallest light that gives it enough, with room for its pot. Set up any suggested spot with one press and rename it.
- **Easing plants in.** Each spot has a first and second week brighter and longer than its own setting, so plants used to the sun adjust.
- **On each plant page**, under Sunlight: its light spot, or what the plan gives it.
- **Questions for you** about the lights are in the open requests: which lamps the bulbs screw into, the T8 set, the disk light, and where the plants will go.

## 1.12.2 (2026-10-24)
- **Update zips have a folder of their own.** Release zips and photo packs now live in `versions_plant-database`, inside your Plants folder, instead of cluttering the Plants folder itself.
  - The updater moves every `plant-database-….zip` it finds in the Plants folder into that folder, including your older ones, then looks for the newest version there.
  - If a zip is already there under the same name, a copy that matches exactly is removed from the Plants folder. A copy that doesn't match is left where it is, and the updater says so.
  - The updater, `Update Plant Database.cmd` and `update-log.txt` stay in the Plants folder, next to `plant-database`.

## 1.12.1 (2026-10-24)
- **The app starts on any computer after updating.** On yours, 1.12.0 stopped straight away: its new ordinary user wasn't allowed to write to the photos folder that older versions made.
  - Now the app checks this itself each time it starts. If it may, it runs as that ordinary user. If not, it runs as root inside its container, as before 1.12.0.
  - Nothing needs doing either way, and your plants and photos aren't changed.
  - The first line of its log says which way it runs, and so does the **Debug** window (owner only). README: "Which user the app runs as".
  - The `docker-compose.override.yml` file that fixed this by hand is no longer needed, and the updater removes it.
- **A busy port no longer stops the update.** If port 8080 is still in use when the app restarts, the updater:
  - tells you to close any browser tabs with Plant record open
  - waits, and tries again for about a minute
  - if the port is still busy, names the program that has it and moves the app to a free port (for example `http://localhost:8090`). The Tailscale address stays the same.
- **No more "Control server error" lines in the log.** The new gunicorn version wanted to make a control file on the read-only container. That part is now switched off; the app never used it.

## 1.12.0 (2026-10-24)
- **Use the app away from home, safely.** The app now has its own Tailscale device, "plants". With Tailscale on, you open it at `https://plants.<your-tailnet>.ts.net` from anywhere: encrypted, with a real certificate, and without opening anything on your router.
  - Run **Set Up Remote Access** once (in `plant-database\tools`; README: "Using the app away from home"). It signs the device in, checks HTTPS and makes you the owner.
- **Share it with someone.** Share just the plants device in Tailscale. They reach the plant app and nothing else of yours.
- **Signed in by Tailscale.** The top right says "Signed in as …", and the audit log names people by their Tailscale account instead of a typed name.
- **What people may do.** Press your name to see everyone who has opened the app and choose what each can do:
  - **Can view only:** sees everything, changes nothing. Everyone starts here.
  - **Can edit:** also makes changes.
  - **Owner:** also backups, settings and this list.
  - The app enforces this on every request, not just by hiding buttons.
- **Closed to the home network.** Only this computer can open `http://localhost:8080` now; everyone else comes in through Tailscale. Your old `http://<your PC>:8080` address (on the Wi-Fi or through Tailscale) stops working. A line in a `.env` file opens it again if you need it (README).
- **Sensors** get their own port (8082). It only takes readings with the token, and it stays shut until you open it.
- **A tighter container.** The app no longer runs as root, has no special privileges, and its program files are read-only. Each update now rebuilds it on a freshly downloaded base image and fetches the newest Tailscale container, so the security fixes Docker warns about keep arriving.

## 1.11.0 (2026-10-23)
- **What each plant needs, on the Fertilizer page.** Under each plant's code and "last fed" line:
  - the N-P-K ratio it needs and how strong to mix it, for example "Needs N-P-K ratio 2-7-7, at half strength";
  - the fertilizer of yours that matches it best, with its N-P-K numbers and how close it is (✔ Matches, ✔ Close, ▲ Usable or ■ Not a good match);
  - how much to use: for a liquid or powder, how much to mix into how much water ("Mix ⅝ tsp into 1 gallon of water"); for granular or slow-release, what share of the label amount.
  - The same box, **What to feed it**, is in the Nutrients section of each plant page. **Log** for one plant starts with that fertilizer and amount filled in.
- **Your fertilizers** (Fertilizer page): every fertilizer you have logged, plus any you add with **Add a fertilizer you have**, even before you use one. You have not logged any yet, so add the ones you own to see the matches.
- Every plant has its ratio and strength filled in (upgrade batch `batchA2`). Change them on the Edit page, under Nutrients.
- **Location, on every page.** A **Location** button at the top of every page (or the **L** key) chooses the place used for weather, frost warnings, watering, the Winter plan and "today". This browser remembers it; other computers and phones keep their own. You can also add a town by name there, and make a place the home place for everyone.
  - Nothing is tied to Round Rock any more: headings say "Winter in Baraboo", the frost banner names the place, and the marks on the temperature and humidity strips come from that place's own weather history.
  - The Winter plan's written Round Rock notes show only when Round Rock is in use. Elsewhere, its expected weather comes from that place's own history.
- **Your answers of October 23** (upgrade batch `batchA2`):
  - P-017 Majesty palm: the spear holds firm, so no bud rot. Health is now Fair.
  - P-036 is not stevia (no sweetness). It is now "Young shrub with toothed leaves (not stevia)", with a new quick check: is the stem square or round, and does a crushed leaf smell?
  - P-042 Agave: the yellow leaf is firm, an old leaf dying back, and the roots are healthy. Health is now Good.
  - P-053 gourd vine: the black specks are insects, probably aphids, with steps to treat it.
  - P-055 Black Cardinal: the specks are sun scorch, not pests.
  - P-060 is Syngonium 'Black Velvet', from its tag.
  - P-081 is Philodendron 'Ring of Fire', from its HEB tag.
  - P-025, P-048 and P-066: blank, wrong or missing tags noted.
  - Notes from the new photos of P-006, P-031 and P-061.
  - The 10 answered requests are closed, and 2 items on "Still to photograph" are ticked off.

## 1.10.0 (2026-10-24)
- **Audit log page** (it replaces the Change log page, same place in the menu bar): every change to every record, with filters.
  - Search by words, plant, who made the change (one person, people, or Claude's updates), kind of change, field, and dates.
  - It shows 100 changes at a time with Previous and Next page, and says how many match.
  - **Download these changes (CSV)** saves just the ones that match. The page remembers your filters until you press **Clear filters**.
- **Debug button**, next to Display. It opens a window with:
  - **Show the audit log console**: a small window at the bottom of the screen with the newest 3, 4 or 5 changes (you choose), updated every 3 seconds. Scroll it for older ones; **Pause**, **Open the audit log** and **Close** are on it.
  - An option to let screen readers announce each new change, and details about the app and this browser.
- On phones, the Debug button sits above Display, and the Sections button moves above them whenever they would not fit side by side.
- The change log download no longer puts a stray `'` in empty cells.
- "Today" now always means today in Round Rock. Before, a phone or computer set to another time zone could be told "That date is in the future" when logging care in the evening.

## 1.9.0 (2026-10-23)
- **Getting ready to come inside.** Every plant page has a new section that helps keep ants, mites and other outdoor pests out of the house:
  - Choose the plant's **leaf type** and **pot size**, and tick any **pests you found**. The leaf type is filled in for every plant already; change it if it is wrong.
  - Ten methods (inspect, clean the pot, rinse, wipe, insecticidal soap, oil, rubbing alcohol, soak the pot, refresh the top soil, repot) are each rated **Best**, **Good**, **Use with care**, **Not needed** or **Not for this plant** for that plant, with the reason and step-by-step instructions. For example, succulents are never soaked, ferns get plain water, and struggling plants are not repotted.
  - **Done today** records each step in the care log, and **Undo the last one** takes it back.
  - When a spray needs a second round, the **Today** page reminds you 5 days later. Once a plant comes inside, it says how long to keep it apart from your other houseplants (3 weeks).
  - A new page, **Getting plants ready to come inside** (from Winter plan, the cold-night checklist or the Today page), lists every plant coming in and where each is up to, with the steps for all ten methods.
  - No bleach: pots are cleaned with hot soapy water and sun, or 3% hydrogen peroxide.
- The water hyacinth page (P-050) is archived, since it went in the trash (upgrade batch `batchA1`).
- "Log other care" now also lists these steps, so you can record one you did on an earlier day.

## 1.8.0 (2026-10-23)
Nine new features and fixes, tried out first as prototypes.

- **Frost alert.** When a night in the 7-day forecast would hurt a plant that is outside, a banner at the top of the page says how cold it will get, how many plants are at risk and when to act. Plant pages show their own "Frost risk" note instead.
  - **Cold-night checklist** (from the banner, or Winter plan): the next 7 nights, then the plants to bring inside, to cover, and the close calls, each with **Moved indoors** and **Covered for tonight** buttons.
- **Today page** (new link in the menu): plants to water or check, plants to feed, and what I need from you, most urgent first.
  - **Watering reminders** for every plant, based on how dry it likes to be, the weather and rain. Rain counts as a watering only for plants whose Location is Outdoors.
  - **Quick care buttons** under each plant's label, big enough for a phone in the garden: Watered today, Checked: still moist, Log feeding, Add a photo, Log other care.
  - A **care log** in each plant's Water and soil section, and "Check for water every (days)" on the Edit page if you want to set the gap yourself.
  - 25 plants whose spot is on the covered porch now have Location: Covered porch (upgrade batch `batch9d`). Plants whose Location you already changed were left alone.
- **Read aloud.** Every section has a **Read aloud** button that reads it in your browser's own voice, with a Stop button. Display settings has the reading speed and voice.
  - **Keyboard shortcuts:** R reads the page, Escape stops, [ and ] go to the previous and next plant, E edits, / searches, H goes to the Plants page, M opens the section menu, ? lists them all. Display settings can turn them off.
- **Timeline** on every plant page: how its health and identification have changed, two photos side by side to compare (the oldest and newest to start with), and everything that has happened to it in one dated list.
- **Copy my answers for Claude** (Plants page, and "Needed from you" on plant pages): puts everything you have answered or changed since last time into one message to paste into the chat, or to save as a text file.
- **Photo check.** When you add photos, any that look blurry, too dark, washed out or very small are shown with what to do, and **Take a new one**, **Add only the good ones**, **Add it anyway** and **Cancel**. Good photos are added straight away as before.
- **Phones with large text:** pages no longer run off the right edge at the larger text sizes, the menu bar scrolls away instead of covering the screen, and the Sections and Display buttons no longer overlap.
- **Plant pages on a laptop:** with the On this page menu open, the row of section buttons steps aside so it no longer covers the details half.
- **Smaller downloads:** the release zip no longer carries plant photos. They come in separate photo packs, only when a release adds new ones, so every file stays well under the 30 MB limit. This release adds no new photos, so there is no pack to save.
- The "Still to photograph" list now records what you tick off in the change log.

## 1.7.5 (2026-10-23)
- **Previous Plant / Next Plant** buttons on every plant page, each showing the plant's name and code.
  - On wide screens they sit in the empty margins either side of the page, halfway down.
  - Otherwise they sit in a row at the top of the page.
- **Filters for Previous / Next**: a fold-out panel at the top of each plant page with the Plants page filters (search, winter plan, health, sort, needs something from you, ID under 70%) and where this plant falls in the list ("plant 5 of 80").
  - Previous and Next follow these filters and the sort order.
  - The panel and the Plants page share the same filters, and this browser remembers them.

## 1.7.4 (2026-10-23)
- **P-055 split**: the photo of the yellow-marbled leaf was a different plant. It now has its own page, **P-081** "Yellow-marbled philodendron", and the photo moved there (P-055 keeps the Black Cardinal photos). The "one pot or two?" request is closed with your answer, and P-081 asks for a whole-plant photo (upgrade batch `batch9c`).
- Upgrade batches can now move a photo that was on the wrong page to a new page.

## 1.7.3 (2026-10-22)
- Your answer recorded: P-022 and P-075 are different roses, so both "same rose?" requests are closed with your answer (upgrade batch `batch9b`).
- Upgrade batches can now close a request with a written answer.

## 1.7.2 (2026-10-22) "October 21 photos"
- **106 new photos** from your October 21 round, added to 29 plant pages, and the pages updated from them (upgrade batch `batch9`).
- **Identified from tags and labels**:
  - P-007 Mexican bird of paradise (not a moringa; now "Hardy outside")
  - P-009 Philodendron 'Birkin'
  - P-010 Dieffenbachia seguine
  - P-015 hardy aloe, Aloe striatula ("Hardy outside")
  - P-022 rose 'Queen of Elegance'
  - P-024 Boston fern 'Emina'
  - P-029 Philodendron 'Pink Princess'
  - P-039 Philodendron 'Painted Lady'
  - P-055 Philodendron 'Black Cardinal'
  - P-056 Alocasia sold as 'Nigra'
- **Re-identified from the photos**:
  - P-004 mustang grape
  - P-005 ivy-leaf morning glory
  - P-006 sweet potato vine
  - P-011 variegated peace lily
  - P-012 pinwheel aeonium
  - P-018 Graptosedum
  - P-031 feather-striped calathea
  - P-036 possible stevia
  - P-051 variegated tradescantia
  - P-061 Alocasia 'Sarian' type
  - P-066 micans (a rooted runner of the plant above it)
- **Split**:
  - P-014 is now the largest aloe; the other two have their own pages, P-078 (teal pot) and P-079 (black pot by the prickly pear pad).
  - The speckled rosette in P-016's pot is P-080 (P-016 is the zebra haworthia).
- **Merged**: P-002 and P-044 are the same boobie cactus. P-044 is now its page, with the before-repotting photo, and P-002 is archived (nothing deleted).
- **P-030** is the Pink Princess offshoot in P-029's pot.
- **New health notes**:
  - P-042: leaf blotches
  - P-053: black specks on the leaves, possibly insects
  - P-055: white specks
  - P-035: hollow stem
  - P-039: root-bound
- **Recovering**: P-024 and P-030 go from Critical to Poor.
- **Requests**: 6 answered by the photos (tags and labels found), 7 new quick checks.
- Upgrade batches can now archive a duplicate page.

## 1.7.1 (2026-10-21)
- **P-034 identified**: from your close-ups it is a peace lily (Spathiphyllum, 70%), now "Peace lily (recovering, brown pot)". It is rated Poor (was Critical) because new shoots are coming up. Its page has new care, light, water and feeding details, recovery steps and the two new photos. It leaves the "needs something from you" list.
- Applied automatically as upgrade batch `batch8`; fields you edited yourself are left alone.

## 1.7.0 (2026-10-21) "backups, updater, indoors"
- **Backups page**:
  - **Back up now**, with an optional note and an option to include the photos.
  - **Automatic backups**: on or off, how often (6 hours to weekly), the hour, how many to keep, and whether to include photos.
  - A list of every backup with Download and Delete.
  - Backups go to the new `backups` folder next to `data`, which updates do not touch.
  - Restore steps are on the page and in the README.
- **Updater** (`Update Plant Database.cmd` in the Plants folder):
  - finds the newest release zip and checks the installed and running versions
  - makes a backup and starts Docker Desktop if needed
  - unzips and copies the new files over the old ones without touching `data` or `backups`
  - runs `docker compose up -d --build`, waits for the new version and logs to `update-log.txt`
  - optionally deletes the previous image
- **Location** on every plant page (Outdoors, Covered porch, Indoors, Garage or shed). Pick a new one from the menu in the label at the top, and it saves straight away. The free-text field formerly called Location is now **Spot**.
- **Moved indoors** button on each plant in the Winter plan's "Plant by plant" lists. Plants that are inside leave those lists and the frost warnings, and appear under "Already inside" with a **Moved back outside** button. A plant page set to Indoors notes that the outdoor weather readings do not apply to it.

## 1.6.3 (2026-10-21)
- **Plant codes become links**: any plant code such as P-012 in the Still to photograph list, in requests and in plant page text (notes, identification, health, steps) links to that plant. Pointing at a link, or reaching it with the Tab key, shows a preview with the plant's photo, name and health; Escape closes it.
- **Still to photograph**: add entries with an optional note and a "Related plant" picker (it adds the code for you), and edit existing entries with the new Edit button. Codes you type yourself link the same way.

## 1.6.2 (2026-10-21)
- **See which version is running**: shown next to "Plant record" on every page and in Display settings, at `/api/version`, and in Docker Desktop (the image is now tagged `plant-database:1.6.2` and labelled with the version).
- **"Needed from you"**: questions, checks and photo requests from Claude now appear at the top of each plant's page with Answer and Mark done buttons; answers are saved with the page and in the change log and backup. The Plants page has a **Show plants that need something from you** button (open requests plus IDs under 70%), and each card says what is needed.
- Upgrade batch `batch7` adds the current requests: P-017 spear check, P-055 one pot or two, P-022 / P-075 same rose or not, tag photos for six philodendrons, two Alocasias and two arrowhead plants.

## 1.6.1 (2026-10-21)
- **Section titles stay in view**: as you scroll, the title of the section you are in sticks to the top of the screen (on wide screens; on phones and very large text it scrolls normally to save room). On plant pages this works inside the details half.
- **Tracked history settings take less room**: the "Choose what to chart" button sits next to "Hide chart settings"; Period and Source share the first row, and Plant range, Go to chart and Per row share the second. The plant range box is a fixed, narrower width (the full name shows in the list and as a tooltip). The readings count moved below the charts.
- Section menu: tighter spacing and shorter "Move right / Move left" button, so more sections fit on screen.

## 1.6.0 (2026-10-20) "batch 6 photos"
- **11 new plants (P-067 to P-077)** from the October 20 photos: celosia 'Dracula Red', petunia 'Ray Black', white sage (Artemisia ludoviciana), bee balm (Monarda fistulosa), zexmenia, Texas star hibiscus (all identified from their tags), the yellow miniature rose in the red pot, the rose in the green pot, a sparse rose in a second black pot, and two more majesty palms (white pot, tall grey planter). Each comes with its environment details and feeding season filled in.
- **Updated pages**: P-017 is now identified as a majesty palm (Ravenea rivularis, 70%) with a warning to check its browning spear for bud rot; P-022 (rose) gets a new photo and notes; P-053 is now "Gourd-family vine (red pot)" (50%), rated Poor, with an annual winter plan.
- Still-to-photograph list: "Other palms" and "Second rose in the red pot" are ticked off; three follow-ups added.
- Applied automatically as upgrade batch `batch6`; fields you edited yourself are left alone.

## 1.5.0 (2026-10-20) "more than one place"
- **Track the weather for several places at once** (for example Round Rock, TX and Baraboo, WI). Each place has its own hourly readings, daily summaries, forecast, Load history and update log, and updates every hour.
- **Places section** on the Weather page: search for a town by name (Open-Meteo place search, no account) or type coordinates; show, make home, stop or start hourly updates, or remove (with its data, after asking).
- **"Showing the weather for"** menu at the top of the Weather page switches every section to that place.
- **Compare places** on the Tracked history charts: one line per place, up to 6.
- **Home place**: plant pages, current conditions, frost warnings and the Winter plan keep using the place your plants are at (Round Rock after upgrading). All existing readings stay with it.
- "Update every place now", and the progress box names the place being updated.
- Chart colours for the 3rd to 6th lines changed to a set checked for colour-blind readers.
- The JSON backup now includes your places.

## 1.4.2 (2026-10-20)
- **Tracked history no longer jumps to the bottom of the page** when you change a chart setting. The charts used to be swapped for a one-line "Loading charts" message while the new ones loaded, so the page shrank and the browser moved you down to Location and updates. The current charts now stay in place, dimmed, until the new ones are ready, and the view stays where it was. If you change several settings quickly, only the last choice is drawn.

## 1.4.1 (2026-10-20)
- **Plant pages fill the window**: hidden text meant for screen readers was leaking out of the photo and details halves and stretching the page to about 11,000 pixels tall. The page could then scroll on its own, pushing both halves up and leaving a large empty band below them. The halves now always fill the window to the bottom and the page itself no longer scrolls.
- Gaps from the comfortable range are rounded (it said "3.7000000000000003°F below" instead of "3.7°F below").

## 1.4.0 (2026-10-20) "section menu"
- **Section menu on every page** ("On this page"), on the left or right, highlighting where you are, with a Hide button and a Sections button to bring it back. Side, open or folded, and a new full-width page option are in Display.
- **Tracked history**: the chart settings now stay at the top of the screen while you scroll through the charts, can be folded to one line, and include Charts per row (1 to 3) and Go to chart. The list of measurements opens in a scrollable panel inside the settings bar.
- Fix: the From and To boxes showed for every period instead of only for "Pick dates".

## 1.3.3 (2026-10-20)
- **Load history survives dropped connections**: a connection that drops part-way (for example `SSL: UNEXPECTED_EOF_WHILE_READING`), a timeout, or a busy Open-Meteo (HTTP 5xx) is retried automatically after 5, 15, 45 and 90 seconds before giving up. The progress box says when it is pausing and why, and counts the retries. If it still stops, the message says everything so far was saved and pressing Load history again carries on.
- **Chart as many measurements as you like** (the limit of 24 is gone). Tick all / Untick all for each group, plus buttons to tick every hourly measurement or every daily value. Large selections are fetched in batches.

## 1.3.2 (2026-10-20)
- **Tracked history charts use all logged data**: periods up to 10 years, "Everything logged", or any From and To dates; choose which measurements to chart (temperature, humidity, light and up to 24 extra hourly or daily values), grouped by unit; a button copies the table's dates and columns into the charts. Long periods switch to daily, weekly or monthly points, with year and month labels on the axis. Older years fall back to the daily summaries. Charts are now worked out by the database (a 1940-to-now chart takes about a second on a 760,000-row history).
- Empty "My sensor" lines are no longer listed when you have no sensor readings.

## 1.3.1 (2026-10-20)
- **Weather table paging**: type a page number and press Go, or use First page and Last page; rows per page can be any number from 10 to 1,000 (remembered), and changing it keeps the same rows in view. Deep pages load quickly even with 760,000 rows (about 0.1 s in testing).
- **Load history progress**: percentage bar, year being fetched, readings saved so far, time running, estimated time left, and "last activity" (including a notice while pausing for Open-Meteo's per-minute limit). A progress box appears at the bottom left of every page until it finishes, then a message says it finished or why it stopped.

## 1.3.0 (2026-10-20) "fertilizer calendar and past days"
- **Fertilizer page and log**: a verdict for every plant today (time to fertilize, hold off for cold or poor health, fed recently, resting out of season), a calendar for all plants, and a log of every feeding with fertilizer name, type, N-P-K analysis, amount and water, method and notes. Mixed strength is estimated as ppm of nitrogen, phosphate and potash and the N : P : K ratio. Log one plant or many at once; fertilizers you used are remembered; entries can be changed or removed and are written to the change log.
- **Nutrients section of each plant page**: today's verdict, a feeding calendar (season shading, Fed and Due marks, any date selectable) and the plant's own feeding history.
- **Feeding season per plant** (new fields: first month, last month, days between feedings), filled for all 66 plants by upgrade batch `batch5` (fields you edited are left alone). Seasons can wrap the year (Aeonium: October to April).
- **Past days** for Temperature, Humidity and air dryness, Light, and Water and soil: a calendar marked by how each day compared with the plant's range, and for a chosen date the low, average and high, hours in range, a chart, and the range as recorded on that date (from the page's version history).
- Calendars have keyboard control, a list view (automatic with large text or narrow screens), and text marks as well as colour.
- Weather and sensor readings can be downloaded as CSV (Change log page). README explains where the data is stored.
- Fixes: tables no longer cause sideways scrolling on phones; long names wrap.
- **Speed fix for large weather histories**: with decades of history loaded, every plant page ran a lookup that read all the weather rows, which took seconds and kept the CPU busy. Plant pages no longer touch the history for this, the weather page's counts are cached, the season table reads only recent months, and there is a new database index. A test database with 760,000 hourly rows (1940 to now) loads plant pages in milliseconds.
- **Weather: every Open-Meteo measurement is now collected** (about 60 hourly and 80 daily values, listed in the README), stored with full hourly detail for recent years and as daily summaries for all years (see "Years of full hourly detail to keep").
- **Weather page**: a table of all logged data (hourly, daily or sensor; date filters, column chooser, paging, CSV of everything), an "Also chart" option for any extra measurement, a line stating when Load history last ran and what it brought in, the last automatic update, and a full update log.
- **Load history runs in the background** with a progress bar, in year-sized pieces that can be resumed; it recovers from the per-minute rate limit and reports the daily limit plainly.
- **Labels**: the plant ID is large, bold and black on the white label in dark mode too; every label has an "Open plant page" button; every plant page has a Label section with a "Print this label" button.

## 1.2.0 (2026-10-20) "low vision, weather and environment"
- **Display settings** (floating Display button): text size up to 190%, roomy spacing, high contrast, light/dark, one column or split plant pages. Everything is sized in rem so buttons, bars and charts scale together; default text is a little larger than before. Fonts and overall look are unchanged.
- **Plant page scrolling**: photos and details are separate scroll areas, so the half under the pointer scrolls. A "Switch to one column" button (also in Display) removes the split; narrow windows and very large text use one column automatically. Section buttons jump within the page.
- **Current conditions**: type in temperature, humidity and light (PAR or lux), or use your sensor or online weather. Gauges show a labelled "Now" marker and an out-of-range plant gets a "Getting this plant back in range" section with steps.
- **Weather page** (new) and tracked weather on the Winter plan page: Open-Meteo forecast and hourly history stored in your database, charts with table view, expected versus tracked monthly table, location settings.
- **Sensor input**: `POST /api/readings` with a private token; temperature, humidity, PAR/lux, soil moisture, soil temperature, soil pH.
- **More plant fields**: heat damage temperature, VPD, PAR, DLI, soil mix, pH, soil moisture/temperature, fertilizer, nutrients, pests to watch, pest steps, current pests. Filled in for all 66 plants by upgrade batch `batch4` (fields you edited yourself are left alone).
- Added `tzdata` to the build; new optional setting `PLANTDB_WEATHER=0` turns off online lookups.

## 1.1.2 (2026-10-19)
- Water hyacinth (P-050): owner confirmed keeping it is fine, so the page now plans to bring it indoors before 45 F instead of "check the rule first". The Texas Parks and Wildlife note stays as a reminder never to release it. Applied automatically as an upgrade batch (`batch3`); fields you edited yourself are left alone.

## 1.1.1 (2026-10-19)
- README: PowerShell commands added next to the cmd.exe and bash ones.
- Package now ships as a versioned zip (`plant-database-v<version>-<date>-<time>.zip`) with this changelog.

## 1.1.0 (2026-10-19) "batch 2"
- 26 new plants (P-041 to P-066) and 29 new photo records from the second and third photo batches.
- Upgrade mechanism: `app/seed/batches/*.json` are applied once at startup, so an existing database gains the new plants without losing edits. Fields you changed are left alone and noted in the change log.
- P-040 (crown of thorns): new primary photo, ID confidence 75 to 95, health reassessed. P-002 (boobie cactus): second photo.
- "Still to photograph" checklist: 6 items marked done, 5 added.
- Water hyacinth page notes the Texas Parks and Wildlife rule.

## 1.0.0 (2026-10-19)
- First release: 40 plants (P-001 to P-040), 48 photos, Flask + SQLite web app in Docker.
