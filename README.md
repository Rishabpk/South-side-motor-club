# Southside Motor Club website

React + Vite + Tailwind. No other runtime dependencies.

## Run
    npm install
    npm run dev        # local preview
    npm run build      # outputs dist/ with the public site and the admin page

## Two separate pages
- **Public site:** `/` (events, drive applications, `#/garage` for the member garage)
- **Admin site:** `/admin` (also `/admin.html`). It is not linked from the public site. Share the address only with the club admins.
  Changes made there go live on the public site straight away, because both read the same Google Sheet.

## Connect the Google Sheet
1. Create the tabs and headers listed at the top of `backend/Code.gs` (note the `image` column on Events).
2. Paste `backend/Code.gs` into Extensions > Apps Script.
3. Project Settings > Script properties: add `ADMIN_CODE` with a long code (12+ characters). Share it only with the admins.
4. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone). Copy the URL.
5. Set `VITE_API_URL` to that URL (in `.env`, or in your host's Variables settings), rebuild.
Changed Code.gs later? Deploy > Manage deployments > Edit > New version. Allow Drive access when Google asks (needed for event photos).

## Events
Publish them from `/admin`: title, type, date, place and an optional photo. Photos are shrunk in the browser and saved to a Drive folder.
With no events published the site shows "No events scheduled". Hide an event in Admin when it is over.

## Ticketing (optional, off by default)
Set `VITE_TICKETING=true` and rebuild. Add the `Bookings` tab to the sheet. A Bookings tab then appears in Admin.

## Hero background video (optional)
Put a short clip in `public/hero.mp4`. Set `VITE_HERO_VIDEO=` (empty) to switch it off.
Keep it light: 10 to 20 seconds, 720p, no audio, under about 4 MB.

To change it without rebuilding: `/admin` > Hero Video > upload an MP4 or WebM. `public/hero.mp4` stays as the default.

## Where to change things
- Club text, links: `src/config.js`
- Colours: tokens at the top of `src/index.css`
- New public page: add a file in `src/pages/` and list it in `src/App.jsx`
- New admin tab: add an entry in `src/admin/panels.js` and the tab in `backend/Code.gs`
- Sheet requests: `src/lib/api.js` only
- 
