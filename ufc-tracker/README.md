# UFC Tracker

A single-user React app for tracking UFC fighters, events, and fights (Jared's app). Built with Create React App, Supabase, and CSS Modules. See the `anthropic-skills:ufc-app` skill for full architecture/conventions before making changes here.

Pages: Search (`/`), Upcoming Fights (`/upcoming`), Events (`/events`), Rankings (`/rankings`), Fighter Stats (`/stats`), Favorites (`/favorites`), Picks (`/picks`, in progress).

## Current state (as of 2026-12-12)

A UI overhaul is in progress, page by page, aimed at replacing the original generic-feeling design (emoji headers, translucent glowing borders, gradient text) with a deliberate design system — see `docs/superpowers/specs/2026-08-*-ui-overhaul*.md` and `docs/superpowers/specs/2026-11-26-events-redesign-design.md` for the full spec/plan trail, and the `ufc-app-mockups` project skill for how mockups get built for future pages.

- **Upcoming Fights** (`/upcoming`) — fully redesigned, both mobile (single-column, chronological card list) and desktop (list+detail split with a live countdown). This is the flagship/reference implementation for the new design system.
- **Events** (`/events`) — redesigned for desktop and phones. Both share `components/Events/FightList.js`: bouts open in place into `FightComparisonCard` (striking/grappling radars in `MatchupRadar.js`, finish-rate split bars, recent fights in `RecentFightsColumn.js`) and `FightBreakdownPanel` (strike placement). Desktop wraps it in `EventListSidebar.js` (collapsible) + `EventDetailPane.js`; below 860px `EventCard.js` renders the same list. The old `FightCard`/`BettingCard` components are gone. The list sizes itself with CSS container queries, so narrow rules follow the list width, not the screen width.
- All other pages (Search, Rankings, Fighter Stats, Favorites) still use the pre-overhaul visual style and haven't been touched yet.
- **Favorites / Interested** — one level per fighter; the latest click wins. All saves go through `setFavoriteStatus` in `api/fighters.js`; don't write to `user_favorites` any other way. The database has no unique constraint, so only the app enforces this.
- Finish rates on Events come from `fight_history` (which can be far shorter than a career record), and many past fights have no stored round/time.
- Known pre-existing gaps, not yet fixed: `App.test.js` still asserts on the original CRA boilerplate text (fails, unrelated to real app behavior); `/static/images/placeholder.jpg` 404s (the `onError` fallback to a generated placeholder still works); the main-card start time shown on Upcoming Fights sometimes reflects the early-prelims time instead.
- Fixed 2026-11-27: a decision-percentage bug (regex only matched long-form method strings like "Decision - Unanimous" instead of the real short codes `fight_history.method` actually stores, e.g. "DEC") that made Decision% always read 0 in both the new Events finish-rate toggle and the existing Upcoming Fights "Fight Finishes" comparison stat — both now fixed (`eventsDesktopHelpers.js` and `UpcomingFights.js`).

---

# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
