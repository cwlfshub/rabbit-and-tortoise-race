# Rabbit vs Tortoise Online Multiplayer

This version lets two players use separate mobile devices through the same GitHub Pages link.

## Setup
1. Create a Google Sheet and open Extensions > Apps Script.
2. Paste `Code.gs`, run `setupSheet()` once, and authorize it.
3. Deploy as a Web App: execute as you; access set so your intended players can open it.
4. Copy the deployment URL ending `/exec`.
5. In `game.js`, replace `PASTE_YOUR_APPS_SCRIPT_EXEC_URL_HERE` with that URL.
6. Upload `index.html`, `style.css`, and `game.js` to GitHub Pages.

## Play
Player 1 creates a room and shares the six-character code. Player 2 opens the same GitHub link on another phone, enters a name, and joins with the code. Player 1 starts the race.

Rooms expire after about six hours because this lightweight version uses Apps Script CacheService. Scores are permanently written to the `Scores` sheet.
