# Biye Bari — The Wedding Quest

A standalone HTML5 wedding adventure (version 4). No dependencies, build tools, backend, or API keys.

## Run locally
Extract this ZIP into a new directory and open index.html in a modern browser.
For a local HTTP server (recommended), open a terminal in the extracted directory:
    python -m http.server 8000
Then visit http://localhost:8000.

## Publish on GitHub Pages
Create a new empty repository called biye-bari, extract the archive into a new folder,
and open a terminal in that folder. Replace YOUR_USERNAME below with your GitHub username.

    git init
    git add .
    git commit -m "Initial wedding game release"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/biye-bari.git
    git push -u origin main

Open the GitHub repository, go to Settings > Pages and choose Deploy from a branch.
Select main and /(root), then Save. The published URL is normally:
https://YOUR_USERNAME.github.io/biye-bari/

The .nojekyll file is included for static hosting. Keep index.html, JS, CSS,
and the entire assets directory at the repository root. Do not upload the ZIP itself.

## Notes
Choose English or Bangla on the main menu. The five supplied MP3 files are bundled.
Sound starts after a player interacts with the game. Names and settings are stored
locally in the player's browser. Ensure you have rights to share all audio publicly
before making the repository public.
