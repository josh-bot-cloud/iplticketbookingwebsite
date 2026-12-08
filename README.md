# IPL Ticket Arena

A responsive, fan-made IPL booking demo built with React, JSX, and Vite. Its match fixtures, dates, standings, prices, and bookings are examples only. This site is not affiliated with the IPL or any team, and it does not issue real tickets or collect payment.

## Run the project in VS Code

1. Open the `IPL-TICKET-BOOKING` folder in Visual Studio Code.
2. Open **Terminal → New Terminal**.
3. Install the project packages:

   ```powershell
   npm install
   ```

4. Start the Vite development server:

   ```powershell
   npm run dev
   ```

5. Open the local URL printed in the terminal (usually `http://localhost:5173`).
6. To stop the server, focus the terminal and press **Ctrl+C**.

If PowerShell blocks `npm.ps1` because of its execution policy, use `npm.cmd install` and `npm.cmd run dev` instead.

To create and preview a production build, run `npm run build`, then `npm run preview`.

## Project structure

```text
IPL-TICKET-BOOKING/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── assets/
│   └── matches/
└── src/
    ├── App.jsx
    ├── App.css
    ├── main.jsx
    ├── components/
    │   ├── Hero.jsx
    │   ├── MatchCard.jsx
    │   ├── MatchList.jsx
    │   └── Navbar.jsx
```

## React features to explore

- `Navbar`, `Hero`, `MatchList`, and `MatchCard` are reusable functional components.
- `MatchCard` receives one match object through props; `MatchList` uses `.map()` to render the fixtures.
- `src/App.jsx` contains the sample 2027 fixtures, teams, team colors, and ticket prices shown on every match card. Dates and matchups are illustrative, not official.
- `useState` controls the team filter, grid/list layout, selected match, ticket quantity, stand, and demo confirmations.
- Selecting a team card filters the lineup. Submitting the form adds a confirmation to the recent-bookings list for the current page session.
- `src/App.css` imports the shared styles in `CSS/style.css` and adds React-specific adjustments.
