# GRDRN Games

Free browser games at https://grdrn.github.io/Games/ (the address is case-sensitive). GitHub Pages serves the `main` branch as it is, with no build step.

- **Home page:** `index.html`, `style.css` and `site.js`, styled after the LBRL and GML sites. One `<article>` per game; its `data-genre` must match a genre in the menu at the top. Each has its cover in `covers/` (`.webp` for the page, `.jpg` for link previews, both 16:9). Saint Orrin After Dark's dungeon master answers through a small Cloudflare relay that only accepts pages on `grdrn.github.io`, so it stays silent in a local copy. `covers/share.jpg` is the link preview for the site itself.
- **Games:** each lives in its own folder, and its address is the folder name.
- **Saves:** they are kept in the visitor's browser for `grdrn.github.io`. Changing a game's storage keys, the repository's owner or the domain would lose everyone's progress.
- **Old addresses:** `grdrn.github.io/lbrl/games/<game>/` sends visitors here, so keep the folder names the same.
- **Updating a game:** where its scripts carry a `?v=` number, raise it so browsers don't mix old and new files. After changing `style.css`, or `site.js`, raise its number in `index.html`.
- **Play counts:** `plays.js` counts a play when a game opens, at most once per device every half hour. Give a new game's `index.html` the line `<script src="../plays.js" defer></script>` before `</body>`, and keep it when you replace that file. The totals live in a small Cloudflare counter on the Free plan, which stores nothing about who played. Browsers run by scripts aren't counted.
- **Order of the games:** the home page sorts itself, most played first, then last added or updated. The counter reads the folder list every half hour and dates new and changed games by itself, so there is no date to edit. A change to more than half of the games at once counts as upkeep and changes no dates. An `<article>`'s `id` must be its folder name.
- **Full screen:** every game loads its own copy of the same `fullscreen.js`, which puts a full screen button in the top right corner of its menus and pause screen and hides it during play. The script tag at the end of each `index.html` says when it shows; the notes at the top of `fullscreen.js` explain the options. Change all the copies together, and give a new game one too.
- **Little NASKART's shared drivers:** `little-naskart/drivers.json` lists the created drivers that everyone gets. Drivers that visitors create stay in their own browser, and they can pass them on as a driver code.
