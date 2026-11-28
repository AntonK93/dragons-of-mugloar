# Project Structure

```text
.
├── .editorconfig                     # Shared editor formatting settings
├── .gitignore                        # Files excluded from Git
├── .nvmrc                            # Recommended Node.js version
├── README.md                         # Project documentation
├── assets/
│   └── readme-banner.png             # README banner
├── docs/
│   ├── api.md                        # Backend API endpoints
│   ├── auto-play-strategy.md         # Auto-play strategy
│   ├── load-testing.md               # Load-test usage and behavior
│   ├── project-structure.md          # Project file overview
│   └── statistics.md                 # Statistics collection and format
├── backend/
│   ├── eslint.config.mjs             # Backend ESLint configuration
│   ├── package.json                  # Backend dependencies and scripts
│   ├── package-lock.json             # Locked backend dependencies
│   ├── tsconfig.json                 # Backend TypeScript configuration
│   ├── src/
│   │   ├── index.ts                  # Fastify server setup and startup
│   │   ├── config.ts                 # API, CORS, statistics, and auto-play settings
│   │   ├── fastify.d.ts              # Fastify instance type extensions
│   │   ├── cache/
│   │   │   └── autoPlayGames.ts      # In-memory auto-play games and action logs
│   │   ├── endpoints/game/
│   │   │   ├── routes.ts             # Game route definitions
│   │   │   └── handlers.ts           # Game request handlers
│   │   ├── errors/
│   │   │   ├── errorHandler.ts       # HTTP error and not-found handlers
│   │   │   ├── errors.ts             # Application error classes and codes
│   │   │   ├── gameApiError.ts       # External game API errors
│   │   │   └── validationError.ts    # Request validation error formatting
│   │   ├── helpers/
│   │   │   ├── crypto.ts             # Base64 and ROT13 decoding
│   │   │   ├── format.ts             # Number formatting
│   │   │   └── math.ts               # Percentage calculation
│   │   ├── loadTest/
│   │   │   ├── index.ts              # Load-test CLI entry point
│   │   │   └── loadTest.ts           # Game-count parsing and load-test execution
│   │   ├── schemas/
│   │   │   ├── endpoints.ts          # Request parameter validation schemas
│   │   │   ├── gameApi.ts            # External game API response schemas
│   │   │   └── gameStatistics.ts     # Statistics file schema
│   │   ├── services/
│   │   │   ├── autoPlay.ts           # Auto-play game and turn logic
│   │   │   ├── gameApi.ts            # External game API operations
│   │   │   └── gameStatistics.ts     # Completed-game statistics persistence
│   │   ├── tasks/
│   │   │   ├── autoPlayTask.ts       # Runs turns for active games
│   │   │   ├── cleanupTask.ts        # Removes expired completed games
│   │   │   └── scheduler.ts          # Schedules and runs background tasks
│   │   ├── tools/
│   │   │   ├── fetchClient.ts        # HTTP client, validation, and request queue
│   │   │   └── logger.ts             # Backend logger
│   │   └── types/
│   │       ├── autoplay.ts           # Auto-play action types
│   │       ├── endpoints.ts          # Request parameter types
│   │       ├── game.ts               # Game API response types
│   │       ├── response.ts           # Error response types
│   │       └── task.ts               # Scheduled task types
│   └── test/
│       ├── cache/autoPlayGames.test.mjs       # Auto-play store tests
│       ├── errors/errorHandler.test.mjs       # HTTP error handler tests
│       ├── errors/gameApiError.test.mjs       # Game API error tests
│       ├── errors/validationError.test.mjs    # Validation and route tests
│       ├── helpers/crypto.test.mjs            # Decoding tests
│       ├── helpers/format.test.mjs            # Number formatting tests
│       ├── helpers/math.test.mjs              # Percentage calculation tests
│       ├── loadTest/loadTest.test.mjs         # Load-test logic tests
│       ├── services/autoPlay.test.mjs         # Auto-play strategy tests
│       ├── services/gameStatistics.test.mjs   # Statistics persistence tests
│       ├── tasks/autoPlayTask.test.mjs        # Auto-play task tests
│       ├── tasks/cleanupTask.test.mjs         # Cleanup task tests
│       ├── tasks/scheduler.test.mjs           # Scheduler tests
│       └── tools/fetchClient.test.mjs         # HTTP client and queue tests
└── frontend/
    ├── .gitignore                    # Frontend files excluded from Git
    ├── eslint.config.mjs             # Frontend ESLint configuration
    ├── index.html                    # HTML entry point
    ├── package.json                  # Frontend dependencies and scripts
    ├── package-lock.json             # Locked frontend dependencies
    ├── tsconfig.json                 # TypeScript project references
    ├── tsconfig.app.json             # Application TypeScript configuration
    ├── tsconfig.node.json            # Tooling TypeScript configuration
    ├── vite.config.ts                # Vite configuration
    └── src/
        ├── main.tsx                  # React entry point
        ├── App.tsx                   # Root application component
        ├── App.module.css            # Root component styles
        ├── index.css                 # Global styles
        ├── shared.module.css         # Shared component styles
        ├── config.ts                 # Frontend configuration
        ├── errorCodes.ts             # Backend error codes used by the UI
        ├── components/
        │   ├── AdventurePanel/
        │   │   ├── AdventurePanel.tsx        # Main adventure interface
        │   │   └── AdventurePanel.module.css # Adventure panel styles
        │   ├── AutoPlay/
        │   │   ├── AutoPlay.tsx              # Auto-play status and action log
        │   │   └── AutoPlay.module.css       # Auto-play styles
        │   ├── GameStartActions/
        │   │   ├── GameStartActions.tsx      # Manual and auto-play start controls
        │   │   └── GameStartActions.module.css # Start control styles
        │   ├── GameStats/
        │   │   ├── GameStats.tsx             # Current game statistics
        │   │   └── GameStats.module.css      # Game statistics styles
        │   ├── Icon/
        │   │   └── Icon.tsx                  # Reusable icons
        │   ├── Inventory/
        │   │   ├── Inventory.tsx             # Purchased items
        │   │   └── Inventory.module.css      # Inventory styles
        │   ├── Merchant/
        │   │   ├── Merchant.tsx              # Shop and purchasing interface
        │   │   └── Merchant.module.css       # Merchant styles
        │   ├── Messages/
        │   │   ├── Messages.tsx              # Quest list and actions
        │   │   └── Messages.module.css       # Quest list styles
        │   ├── Notifications/
        │   │   ├── Notifications.tsx         # Toast notifications
        │   │   └── Notifications.module.css  # Notification styles
        │   └── Reputation/
        │       ├── Reputation.tsx            # Reputation display and action
        │       └── Reputation.module.css     # Reputation styles
        ├── store/
        │   ├── gameSlice.ts          # Game state and asynchronous actions
        │   ├── hooks.ts              # Typed Redux hooks
        │   └── store.ts              # Redux store setup
        └── tools/
            └── fetchClient.ts        # Backend HTTP client
```

Generated files and dependency directories are omitted. `game-statistics.json` is created in the
repository root after the first completed auto-play game.

