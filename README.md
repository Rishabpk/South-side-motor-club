# Southside Motor Club website

React + Vite + Tailwind. No other runtime dependencies.

## Run
    npm install
    npm run dev        # local preview
    npm run build      # outputs dist/, upload that folder to GitHub Pages or Cloudflare Pages

## Pages
- `#/` Home (events, apply for drives)
- `#/garage` Member garage
- `#/admin` Admin sign-in (name + shared admin code)

## Connect the Google Sheet
1. Create the tabs and headers listed at the top of `backend/Code.gs`.
2. Paste `backend/Code.gs` into Extensions > Apps Script.
3. Project Settings > Script properties: add `ADMIN_CODE` with a long code (12+ characters). Share it only with the admins.
4. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone). Copy the URL.
5. Copy `.env.example` to `.env`, set `VITE_API_URL` to that URL, rebuild.
Changed Code.gs later? Deploy > Manage deployments > Edit > New version.

## Ticketing (optional, off by default)
Set `VITE_TICKETING=true` in `.env` and rebuild. Add the `Bookings` tab to the sheet. A Bookings tab then appears in Admin.

## Where to change things
- Club text, fallback events, links: `src/config.js`
- Colours: tokens at the top of `src/index.css`
- New page: add a file in `src/pages/` and list it in `src/App.jsx`
- New admin tab: add an entry in `src/admin/panels.js` and the tab in `backend/Code.gs`
- Sheet requests: `src/lib/api.js` only

## Hero background video (optional)
1. Put a short looping clip in `public/` (for example `public/hero.mp4`).
2. Set `VITE_HERO_VIDEO=hero.mp4` in `.env` and rebuild.
3. Keep it light so phones load fast: 10 to 20 seconds, 720p, no audio, under about 4 MB. To shrink a clip:
       ffmpeg -i input.mp4 -vf scale=1280:-2 -an -c:v libx264 -crf 28 -movflags +faststart public/hero.mp4
Use footage the club owns or has permission to use. Visitors with reduced-motion or data-saver on see the plain hero instead.
