# Age Tracker UI

A React web app for keeping track of the ages of the people you care about. Sign up, add people with their date of birth, and see each person's exact age in years, months and days.

Live site: https://badrri-narayanan.github.io/Age_Tracker_UI/

It talks to the [Age Tracker API](https://github.com/Badrri-Narayanan/Age_Tracker_API), a Go service hosted on Render.

## Features

- Create an account and sign in. Each account gets a Customer Account Number (CAN), shown in the top bar.
- Your list of people is private: the API only returns people stored under your own CAN.
- Add a person with a name and date of birth.
- See everyone's age, worked out fresh each time you open the list.
- You are signed out automatically when your session expires.

## Tech stack

- React 18 and TypeScript, built with Create React App (`react-scripts`)
- Material UI for components and the date picker
- React Router with hash URLs (`#/home`), so GitHub Pages needs no server-side routing
- pullstate for app-wide state (session, loading state)

## Run it locally

You need Node.js 22 or later.

```bash
npm ci
npm start
```

The app opens at http://localhost:3000 and uses the hosted API by default. To use an API running on your own machine:

```bash
REACT_APP_API_URL=http://localhost:8000 npm start
```

The hosted API runs on Render's free tier and goes to sleep when idle, so the first request after a pause can take up to a minute.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Runs the development server with live reload |
| `npm test` | Runs the tests in watch mode (`npm test -- --watchAll=false` to run once) |
| `npm run build` | Builds the production site into `build/` |
| `npm run lint` | Checks the code with ESLint |
| `npm run format` | Formats the code with Prettier |

## Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `REACT_APP_API_URL` | `https://age-tracker-api.onrender.com` | Base URL of the Age Tracker API. Read at build time. |

## Deployment

The site is deployed to GitHub Pages by the [Deploy to GitHub Pages](.github/workflows/deploy.yml) workflow:

- **Pull requests to `main`:** the tests and the build run as a check. Nothing is deployed.
- **Pushes to `main`:** the tests and the build run, then the site is published.
- **Manual run:** start the workflow from the Actions tab to redeploy without a new commit.

### One-time setup

1. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Optional: to build against a different API, add a repository variable `REACT_APP_API_URL` under **Settings > Secrets and variables > Actions > Variables**.

The site used to be published by pushing the build to a `gh-pages` branch. That is no longer used, and the branch can be deleted once the workflow has deployed successfully.

## Project structure

```
src/
  api.ts              API client: adds the sign-in token, signs out on 401
  auth/               Session storage and sign-in/sign-out helpers
  components/         App bar, navigation drawer, table, route guard, dialogs
  pages/
    Login/            Sign-in and registration pages
    home/             The list of people and their ages
    AddPerson/        Form to add a person
  store/store.ts      App-wide state
  config.ts           API base URL
```

## License

See [LICENSE](LICENSE).
