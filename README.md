# Pixel Pitch Club

A browser-based, pixel-art 11v11 soccer game built with Vite and vanilla JavaScript. Vercel hosts the frontend and a small serverless tactical-agent endpoint for the opponent AI.

**Play in your browser:** [pixelpitchcup.vercel.app/](https://pixelpitchcup.vercel.app/)

## Run locally

```sh
npm install
npm run dev
```

## Play

- Use the home dashboard to choose a friendly, training, or career match.
- Configure men's international, women's international, or Manchester City, Real Madrid, Barcelona, PSG, Arsenal, and Bayern Munich teams, match mode, and AI difficulty before kickoff.
- Every player has an overhead jersey-number and name label. Club numbers follow current 2026/27 squad listings. Men's international numbers use the 2026 World Cup squads (Nigeria uses the 2025 AFCON); European women's numbers use the 2025 Euros, and the US, Brazil, Japan, and Canada use their 2024 Olympic squads. Pixel-art skin tones and hairstyles are stylized approximations of the players' public appearance, not portraits.
- Choose **CPU vs CPU** to watch the tactical agents control both teams; pause or exit the match at any time.
- Move with **WASD** or **arrow keys**, move your mouse to aim, hold **Space** to charge a shot, hold **X** to charge a pass, and switch players with **Tab**. Longer holds add power.
- Control automatically switches to a home-team AI player when they gain possession, including when a teammate receives your pass.
- Pause with the clearly labeled button beside **Exit Match**, or press **Escape**.
- Cycle **Rookie → Pro → Legend** during a match with the **AI · [DIFFICULTY] ↻** button. Higher modes increase opponent speed and pressing, goalkeeper reactions and reach, and the opponent agent's shot power. The selection is saved for your next match.
- On touch screens, use the on-pitch directional pad and pass/shoot buttons; tap or drag on the pitch to aim.
- Both teams use role-based off-ball movement: defenders hold and shift their line, midfielders support passing lanes, forwards make runs, and the nearest player presses or recovers. The opponent requests tactical plans from `POST /api/agent`; CPU vs CPU mode requests plans for both teams. The same endpoint is available through the Vite dev server, and local AI movement remains available if the API is offline.
- AI goalkeepers hold saves briefly, then look for an open teammate; your keeper prefers passing to your controlled player when they are open. Opposing field players stay clear until the keeper releases the ball.
- Selected recorded crowd loops and chant clips play during matches. Recorded voice clips cover first goals, halftime leads, and drawn full time; kickoff uses the pack's whistle. No synthetic text-to-speech is used, so events without a matching recording have crowd and effects only. The audio files are a small subset of the user-authorized pack, not the full archive. Game sounds are on by default for new players and can be muted in the profile menu; saved sound preferences are respected.
- Career progress, sound preference, and AI difficulty are saved in the browser's local storage.
- Open the profile menu to toggle sound and review controls.

## Verify

```sh
npm test
npm run build
```

## Deploy

Import this repository into Vercel. The build command is `npm run build`, and the output directory is `dist`. Vercel deploys `api/agent.js` as a Node serverless function; no API key or third-party AI service is required. `vercel.json` routes client-side paths back to the app.
