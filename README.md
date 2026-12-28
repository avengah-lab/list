# ✅ LIST

The household's shared to-do list. Spot a dripping tap, a light that's gone, or a job that needs doing? Anyone adds it from their phone. Tap **I'll do it** to take a job, tick it off when it's done, and everyone sees it straight away.

It's built on the same foundations as the Family Shopping List: same sharing, same private household link, same home-screen install. It has a frosted-glass look over soft, drifting coloured light that changes with the time of day.

## How it works

- **Jobs:** type it and tap ＋. Tap ⚡ first to make it urgent. Urgent jobs glow and stay at the top.
- **Who's doing it:** tap **I'll do it** to take a job. Tap your name again to let it go. Press and hold a job to rename it, hand it to someone else, mark it urgent, or delete it.
- **All / Mine / Urgent:** show everything, just the jobs you've taken, or just the urgent ones.
- **Done:** ticked jobs move to the Done list with who did them. Tap the tick again to put one back.
- **Plain web page:** HTML, CSS and JavaScript, with no build step.
- **Shared list:** stored in the same free [Firebase Firestore](https://firebase.google.com/docs/firestore) database as the shopping list, in its own `jobs` list. Its security rules (shared with the shopping list) are in `firestore.rules`.
- **Private:** each household's list lives under a long secret code. The code travels in the share link, after the `#`, and is never stored in this project's files (see `family-link.txt`, which is kept out of git).

## Files

| File | What it does |
|---|---|
| `index.html` | The page layout |
| `style.css` | The glass look and the ambient light |
| `app.js` | Showing the jobs and handling taps |
| `pictures.js` | The picture for each job, and each person's colour |
| `store.js` | Chooses where the list is saved |
| `firebase-store.js` | Saves and syncs the list through Firebase |
| `family.js` | Handles the secret household code from the share link |
| `config.js` | Firebase connection settings (public by design) |
| `sw.js` | Fetches the newest version each time it opens, and lets it open without signal |
| `manifest.json` | Lets Android phones install the app |
| `icon.svg`, `*.png` | The app's icon |
| `firestore.rules`, `firebase.json` | The database security rules for both apps. Publish changes with `firebase deploy --only firestore:rules --project family-shopping-list-73c7b` |

## Try it locally

```bash
python3 -m http.server 8124
```

Then open the test link in `family-link.txt`.
