# Rabbit vs Tortoise Tap Race

A mobile-friendly, local two-player tapping game. Player 1 controls the rabbit and Player 2 controls the tortoise.

## Play locally
Open `index.html` in a modern browser. Sound begins only after pressing **Start Race**, as required by mobile browser autoplay rules.

## Host on GitHub Pages
1. Create a new GitHub repository.
2. Upload `index.html`, `style.css`, and `game.js` to the repository root.
3. Open **Settings > Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then click **Save**.
6. GitHub will display the published site address after deployment.

## Controls
- Phone/tablet: each player repeatedly taps their half of the screen.
- Keyboard alternative: Rabbit uses A/S; Tortoise uses K/L.
- The first player to 100 taps wins. If neither reaches 100 within 30 seconds, the player with more taps wins.

The cheerful music is generated with the browser Web Audio API, so no external audio file or copyrighted song is required.
