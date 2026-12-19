<p align="center"><img src="docs/banner.svg" alt="Packly, the packing list that writes itself" width="100%"></p>

# Packly

A packing list that writes itself. Tell Packly where you're going, for how long, what the weather will be, how you're travelling and what you'll do there. It builds the list for you, with quantities that fit the trip: six pairs of socks for five days, not one and not fifteen. Then you tick things off as they go in the bag.

No account, no server, no tracking. Your trips stay in your browser and it works offline.

## Features

- **A list from your trip.** Over 90 items, each with its own rule. Clothes scale with the number of days (capped, and smaller still if you can do laundry), cold weather adds a coat, gloves and a scarf, going abroad adds a passport, an adapter and travel insurance, a plane adds a clear bag for liquids, a car adds the licence and car papers, and a day trip leaves out the pyjamas and toothbrush.
- **Activities.** Beach, hiking, camping, work, a wedding or event, sport, snow, Umrah and travelling with a baby each bring their own kit. Umrah also leaves out scented products, and camping leaves out the hotel bookings.
- **Several people.** Personal things (toothbrushes, clothes, tickets) multiply by the number of travellers, shared things (toothpaste, the adapter) don't.
- **Change the trip, keep your work.** Edit the dates or the weather and the list updates, but everything you did by hand stays: ticks, quantities you set, bags you chose, your own items, and items you removed. A packed item that no longer fits the trip is kept and marked, so nothing disappears from your bag without you knowing.
- **Bags and weight.** Each item sits in your hand luggage, your main bag, or on you. Packly estimates the weight of each bag from typical item weights and warns you when you're over the limit you set (7 kg and 23 kg by default). What you wear doesn't count.
- **Before you leave.** A short to-do list that fits the trip: check in online, download offline maps, tell your bank, check the car, empty the fridge, unplug, lock up.
- **Always pack.** Add the things you take everywhere (glasses, prayer beads, a chess set) once, and they join every new list.
- **Ticking off.** Tap the box or the name. Filter to what's left or what's packed, group by category or by bag, and fold away groups you've finished. When everything is in, the ring celebrates.
- **For the way home.** Untick everything in one go and pack again.
- **Share and print.** Send the list as plain text with ☐ and ☑ boxes to anyone, or print a clean two-column checklist.
- **Trips.** Upcoming trips first with a countdown, past ones after. Copy a trip to reuse it, delete one with undo.
- **Three languages.** English, French and Arabic, with a full right-to-left layout and proper Arabic plurals. Every built-in item has its name in all three.
- **Light and dark.** Follows your device, or pick one.
- **Backup and restore** as a JSON file. Restoring merges with what's already there.
- **Installable** as an app (PWA), and works with no connection.

## Keyboard

| Key | Action |
| --- | --- |
| N | New trip |
| / | Add an item to the open trip |
| Esc | Close a panel |

## Run it

It's plain HTML, CSS and JavaScript with no build step and no dependencies.

```bash
git clone https://github.com/Alaeddineath/packly.git
cd packly
python3 -m http.server 8000
```

Then open http://localhost:8000. You can also open `index.html` straight from disk; only the offline install needs a web server.

To put it online, turn on GitHub Pages for the `main` branch in the repository settings.

## Tests

```bash
npm test
```

The tests use Node's built-in test runner (Node 18 or newer) and cover dates and trip length (leap years, day trips, end before start), the countdown, clothes quantities with and without laundry, weather, transport, going abroad, every activity, travellers, the catalogue itself, merging a changed trip with the work done by hand, progress, bag weights, grouping, the shared text, backup checks and merging, trip order, the offline file list, and the translations (every key in every language, matching placeholders, Arabic plural forms, every string the page uses).

## Files

| File | What it does |
| --- | --- |
| `core.js` | The item catalogue and its rules, list merging, weights, sharing and data checks. Pure functions, no DOM. |
| `i18n.js` | English, French and Arabic text. |
| `app.js` | The interface. |
| `styles.css` | Layout, themes and the print layout. |
| `sw.js` | Service worker for offline use. |

## How the quantities work

- **Days** are nights + 1. **Clothes days** are the days, capped at 10, or at 5 if you can do laundry.
- **Underwear and socks**: one per clothes day, plus a spare for any trip with a night away.
- **Tops**: one per clothes day; on a work trip, half of them become work shirts.
- **Trousers**: one for every three clothes days (just one in hot weather, with shorts for every two days).
- Weights are typical values (a pair of socks 50 g, a laptop 1.5 kg) meant as a rough guide, not a scale.

## Privacy

Packly stores your trips and settings in your browser's local storage. Nothing is sent anywhere. Use **Settings → Save a backup** to keep a copy or move it to another device.

## License

MIT
