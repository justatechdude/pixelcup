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
- Regulation matches take four minutes of active play. A tied knockout match adds 90 seconds of extra time, plus any shootout; stoppages and pauses add real time.
- Build and customize your career player with 20 hairstyles and a live preview of their in-game appearance, shirt number, and position.
- Choose any of the 20 clubs for your career; changing clubs keeps your existing career progress.
- Configure men's international, women's international, or 20 European club teams, match mode, and AI difficulty before kickoff. International selections include the top 20 from the [men's live ranking](https://www.fussball-wm.eu/en/world-ranking) on 14 December 2026 and the [women's ranking](https://www.fussball-wm.eu/en/womens-world-ranking) on 7 December 2026, while retaining existing teams. The clubs are based on the [UEFA five-year ranking on 10 December 2026](https://sport.sky.it/calcio/ranking-uefa-2026-2027-club), with Juventus replacing Club Brugge. Existing Brugge careers continue at Juventus.
- Every player has an overhead jersey-number and name label. Club squads and numbers are 2026/27 snapshots, not live updates. Men's international numbers use the 2026 World Cup squads (Nigeria uses the 2025 AFCON); European women's numbers use the 2025 Euros, and the US, Brazil, Japan, and Canada use their 2024 Olympic squads. Pixel-art skin tones and hairstyles are stylized approximations of the players' public appearance, not portraits.
- Goalkeepers wear distinct kit colors selected to contrast with the teams and each other.
- Choose sunny, cloudy, rain, snow, or night under **Stadium Conditions** in kickoff, career, or training. The selection is saved and changes visuals only.
- Choose **CPU vs CPU** to watch the tactical agents control both teams; pause or exit the match at any time.
- Matches begin with both teams walking out to the supplied track, followed by the home and away starting lineups and their real coaches (December 2026 snapshot). Select **Skip to match** to go straight to kickoff. The track respects the game sound setting and stops at kickoff.
- In training, select any available team and a starter, substitute, or your career player to control. The new international squads use recent national-team call-ups; their starting XIs, detailed positions, appearances, and any missing shirt numbers are game estimates.
- Move with **WASD** or **arrow keys**, move your mouse to aim, hold **Space** to charge a shot, hold **X** to charge a pass, and switch players with **Tab**. Longer holds add power.
- Control automatically switches to a home-team AI player when they gain possession, including when a teammate receives your pass.
- Pause with the clearly labeled button beside **Exit Match**, or press **Escape**.
- In the pause menu, queue substitutions for either team. They take effect at the next restart or half-time, with a board showing the incoming player in green and the outgoing player in red.
- In career or exhibition, pause and select **Sim to End** to simulate the remaining goals and, for tied knockout matches, extra time and penalties. Queued substitutions take effect before simulation; results and career progress are recorded normally. Other match actions are not simulated.
- Cycle **Rookie → Pro → Legend** during a match with the **AI · [DIFFICULTY] ↻** button. Higher modes increase opponent speed and pressing, goalkeeper reactions and reach, and the opponent agent's shot power. The selection is saved for your next match.
- On touch screens, use the on-pitch directional pad and pass/shoot buttons; tap or drag on the pitch to aim.
- Both teams use role-based off-ball movement: defenders hold and shift their line, midfielders support passing lanes, forwards make runs, and the nearest player presses or recovers. The opponent requests tactical plans from `POST /api/agent`; CPU vs CPU mode requests plans for both teams. The same endpoint is available through the Vite dev server, and local AI movement remains available if the API is offline.
- AI goalkeepers hold saves briefly, then look for an open teammate; your keeper prefers passing to your controlled player when they are open. Opposing field players stay clear until the keeper releases the ball.
- Selected recorded crowd loops and chant clips play during matches. Recorded voice clips cover first goals, halftime leads, and drawn full time; kickoff uses the pack's whistle. No synthetic text-to-speech is used, so events without a matching recording have crowd and effects only. The audio files are a small subset of the user-authorized pack, not the full archive. Game sounds are on by default for new players and can be muted in the profile menu; saved sound preferences are respected.
- Career progress, sound preference, and AI difficulty are saved in the browser's local storage.
- The career record book shows season and career player stats, team stats, standings, and award history for completed matches recorded after this update. Standings include only played league and qualifier matches, not simulated fixtures; teams may have played different numbers of games. Shootouts count toward team wins and losses but not league scores. At season end, earn Goal Machine for 5 player goals, Playmaker for 3 assists, and Consistent Performer for a 7.5 average match rating in at least 3 appearances. Older saves retain their progress, but unrecorded past matches cannot be reconstructed.
- Major in-game awards include the Ballon d'Or, The Best FIFA Player, Yashin and Kopa trophies, Golden Boy, Puskás, league and European scoring and positional awards, FIFPRO World 11, and World Cup awards. The record book shows provisional races, winners and shortlists; your wins trigger animated ceremonies after the season ends, saved until watched. The Ballon d'Or reveals the top ten in reverse order before showing your player in a suit with the trophy. Earlier saved awards can only show the finalists they recorded. These are game approximations, not official voting: each recorded career matchday generates deterministic simulated rival performances, while participating AI players' actual recorded match stats replace their simulated stats. Club and national roster entries are separate rivals, and only the appropriate roster competes in each fixture; duplicate names are removed from the Ballon d'Or shortlist. Rankings use relevant recorded goals, assists, saves, defensive stats and ratings, with ties resolved alphabetically. Young-player eligibility assumes the career player starts at age 18 in season 1; rival ages are estimates. Puskás uses the longest recorded non-penalty goal distance, not a subjective goal-quality vote.
- Award ceremonies feature a presenter and formalwear. Team trophies show the winning match's starting eleven and coach; league titles use the latest recorded league lineup. Older saves without a recorded lineup use the team's current roster snapshot.
- In the shortened career format, domestic cups, European competitions and the season playoff are single-match finals. At season end the league champion is decided using a separate simulated four-round table, incorporating recorded league results and simulating other games; the recorded-only standings remain unchanged. You share the title if you played for the winning club during that season. The World Cup trophy requires wins in all three World Cup rounds (matchdays 5, 7 and 8); otherwise matchday 8 is a placement match. These team trophies and major awards begin tracking with this update; earlier results are not retroactively crowned.
- Open the profile menu to toggle sound and review controls.

## Verify

```sh
npm test
npm run build
```

## Deploy

Import this repository into Vercel. The build command is `npm run build`, and the output directory is `dist`. Vercel deploys `api/agent.js` as a Node serverless function; no API key or third-party AI service is required. `vercel.json` routes client-side paths back to the app.
