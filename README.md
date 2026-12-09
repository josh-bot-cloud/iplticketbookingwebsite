# IPL Ticket Arena

A responsive IPL ticket-booking demo built with React, JSX, Vite, and Supabase. The SQL sample fixtures are illustrative, not official IPL announcements. This fan-made app is not affiliated with the IPL or any team, does not collect payment, and does not issue real tickets.

## Open the live website

The Supabase-connected app is served by Vite; opening `index.html` directly from File Explorer will not connect to Supabase. On Windows, double-click `start-app.bat` to start the server and open the app. You can also start it from a terminal as described below, then open `http://localhost:5173/`. The old standalone sample page is preserved as `standalone.html` and does not show live seat counts.

## Set up Supabase

1. Create a Supabase account and select **New project** in the [Supabase dashboard](https://supabase.com/dashboard). Choose an organization, project name, database password, and region.
2. In the new project's **SQL Editor**, open `supabase/schema.sql` from this repository, paste its complete contents, and run it. This creates `matches` and `bookings`, applies row-level security, adds the atomic booking function, enables Realtime for `matches`, and inserts six illustrative fixtures. Running it again does not duplicate those fixtures.
3. In the dashboard, open **Project Settings → API Keys** to copy the Project URL and the **publishable** key (`sb_publishable_...`). Depending on the dashboard version, the Project URL may also be shown under **Project Settings → Data API**.
4. Copy `.env.example` to `.env` in the project root and fill in the values:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

   Never put a `service_role` or secret key in this file or frontend code. `.env` is ignored by Git.

## Run the React app with Vite

1. Open the `IPL-TICKET-BOOKING` folder in Visual Studio Code.
2. Open **Terminal → New Terminal**.
3. Install the project packages (including Supabase JS):

   ```powershell
   npm install
   ```

4. Start (or restart) the Vite development server after saving `.env`:

   ```powershell
   npm run dev
   ```

5. Open `http://localhost:5173/` to view the live React app. `/react.html` remains an alternate entry.
6. To stop the server, focus the terminal and press **Ctrl+C**.

If PowerShell blocks `npm.ps1` because of its execution policy, use `npm.cmd install` and `npm.cmd run dev` instead.

To create and preview a production React build, run `npm run build`, then `npm run preview`, and open the root URL.

## Verify the booking flow

1. Open `http://localhost:5173/`; the fixture cards and prices should load from `public.matches`.
2. Select a match, choose a stand, and submit valid name, email, phone, and ticket quantity details.
3. On success, the confirmation appears in the page. In the Supabase **Table Editor**, confirm that a row was added to `bookings` and that the same match's `available_seats` decreased.
4. Open the root URL in a second browser tab and verify that the displayed seats refresh when a booking is made in the first tab. `matches` updates are subscribed through Supabase Realtime.
5. To verify the oversell guard, temporarily reduce a fixture's `available_seats` to `1` in the Table Editor, then try booking two seats for it. The database function must reject the booking and keep the count at `1`.

The `book_tickets` PostgreSQL function performs the guarded seat decrement and booking insert in one transaction. If either step fails, both changes roll back. Table RLS allows public match reads but does not permit direct access to booking rows; the browser can invoke only the validated booking function. The recent-bookings UI shows confirmations from the current page session only.

## Project structure

```text
IPL-TICKET-BOOKING/
├── index.html
├── react.html
├── standalone.html
├── start-app.bat
├── app.js
├── .env.example
├── package.json
├── package-lock.json
├── supabase/
│   └── schema.sql
├── vite.config.js
├── assets/
│   └── matches/
└── src/
    ├── App.jsx
    ├── App.css
    ├── main.jsx
    ├── supabase.js
    ├── components/
    │   ├── Hero.jsx
    │   ├── MatchCard.jsx
    │   ├── MatchList.jsx
    │   └── Navbar.jsx
```

## React features to explore

- `Navbar`, `Hero`, `MatchList`, and `MatchCard` are reusable functional components.
- `MatchCard` receives one match object through props; `MatchList` uses `.map()` to render the fixtures.
- `src/App.jsx` loads match records and prices from Supabase, derives its team filter from the loaded fixtures, and subscribes to Realtime updates.
- `src/supabase.js` reads the Vite environment variables; the browser uses only the Supabase publishable key.
- Submitting the form calls `book_tickets`; PostgreSQL validates the details and atomically reserves seats and inserts the booking.
- Selecting a team card filters the lineup. Recent booking confirmations remain in page memory; booking records are stored in Supabase.
- `src/App.css` imports the shared styles in `CSS/style.css` and adds React-specific adjustments. `standalone.html` is retained as a separate sample-only version.
