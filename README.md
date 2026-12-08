# Pixel Pitch Club

A browser-based, pixel-art 11v11 soccer game built with Vite and vanilla JavaScript. It is designed to deploy as a static app on Vercel.

**Play in your browser:** [pixelpitchcup.vercel.app/](https://pixelpitchcup.vercel.app/)

## Run locally

```sh
npm install
npm run dev
```

## Play

- Use the home dashboard to choose a friendly, training, or career match.
- Configure men's international, women's international, or Pixel League club teams and AI difficulty before kickoff.
- Move with **WASD** or **arrow keys**, move your mouse to aim, hold **Space** to charge a shot, hold **X** to charge a pass, and switch players with **Tab**. Longer holds add power.
- Career progress is saved in the browser's local storage.

## Deploy

Import this repository into Vercel. The build command is `npm run build`, and the output directory is `dist`. `vercel.json` routes client-side paths back to the app.
