# Dragons of Mugloar

<img src="./assets/readme-banner.png" alt="Dragons of Mugloar banner" width="900">

This application solves two challenges from [Dragons of Mugloar](https://dragonsofmugloar.com/):

- **Visual Adventure**: provides a visual interface for playing the game and making the right choices.
- **Scripting Adventure**: implements backend logic that plays the game automatically using its API.

## Contents

- [Documentation](#documentation)
- [Project goals](#project-goals)
- [Features](#features)
- [Used Technologies](#used-technologies)
- [Getting Started](#getting-started)
- [Testing](#testing)
- [Limitations](#limitations)

## Documentation

- [Project structure](./docs/project-structure.md)
- [API endpoints](./docs/api.md)
- [Auto-play game strategy](./docs/auto-play-strategy.md)
- [Statistics](./docs/statistics.md)
- [Load testing](./docs/load-testing.md)

## Project goals

- Create a web app based on the provided instructions.
- Ensure responsiveness and cross-browser compatibility.
- Implement state management.
- Develop a program that reaches 1,000+ points in the game.
- Ensure proper error handling and input validation.
- Write unit tests to verify the code, including backend business logic.

## Features

- **Frontend**
  - **Manual play**
    - Start a new game and view the current game state.
    - Refresh the shop, view available items, and buy them.
    - View purchased items in the inventory.
    - Request the player's reputation.
    - Request and solve quests.
    - Receive notifications about quest and purchase results.
    - Start a new game after the adventure ends.
  - **Auto-play**
    - Start an automated game.
    - Follow its progress and view the action log, score, and turn count.
    - Start a new game after the adventure ends.
- **Backend**
  - Provides endpoints for manual play.
  - Starts auto-play on request, tracks its progress, and maintains an action log.
  - Records completed auto-play game statistics by score range in `game-statistics.json`.
  - Integrates with the Dragons of Mugloar API for game actions.
  - Schedules auto-play turns and removes completed games from the cache after 24 hours.
  - Provides a load test that runs multiple auto-play games concurrently.

## Used Technologies

- **Frontend:** React, Redux Toolkit, React Redux, React Toastify, TypeScript, CSS Modules, Vite.
- **Backend:** Node.js, TypeScript, Fastify, @fastify/cors, Zod, fastify-type-provider-zod, Pino,
  p-queue.
- **Testing and tooling:** Node.js test runner, ESLint, Prettier, npm.

## Getting Started

Install Node.js and npm. Node.js 24 is recommended.

Start the backend from the repository root:

```sh
cd backend
npm ci
npm run build
npm start
```

In a second terminal, start the frontend from the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The backend runs at
`http://localhost:3000`.

The backend's CORS policy allows `http://localhost:5173` and `http://127.0.0.1:5173`.
To use a different frontend origin, update `frontendOrigins` in
[`backend/src/config.ts`](./backend/src/config.ts).

## Testing

Run the backend unit tests from the repository root:

```sh
cd backend
npm test
```

The frontend currently has no tests.

## Limitations

- The auto-play action log is stored in memory and is lost when the server restarts.
- Refreshing the page resets the frontend auto-play state, but the game continues on the server.
- The backend is intended for a single process: the cache is not shared, and concurrent processes
  can conflict when writing statistics.
- When the game API returns HTTP 410, it does not provide a final score, so statistics use the
  score from the last recorded action. This may be outdated if an action succeeded but its response
  was not received.
- The application depends on the availability of the external game API.
- In a sample of 50 auto-play games, approximately 0% scored below 1,000 points, 20% scored
  1,000–1,999 points, and 80% scored 2,000 or more. Individual results may vary.