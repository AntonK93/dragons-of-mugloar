# Load Testing

To start 15 games and run auto-play, build the backend and run:

```sh
cd backend
npm run build
npm run load-test -- --gameCount 15
```

`--gameCount` must be a positive safe integer. Game starts are initiated concurrently and their
requests share the client's queue. If any start fails, the test waits for all attempts, logs the
failures, and stops without playing the games.

After all games start, each cycle attempts a turn for every active game in parallel and waits for
all attempts before starting the next cycle. HTTP 410 marks a game as over and records its last
known score in the repository-root `game-statistics.json` file; completed games are skipped in later
cycles. Other turn errors are logged and the game remains active. The test stops when no games
remain active, so persistent errors can prevent it from finishing.

The client queues requests and allows up to `gameApi.maxConcurrentRequests` simultaneous fetches
(currently 3), configured in [`backend/src/config.ts`](../backend/src/config.ts). Additionally, the
client enforces a rate limit of `gameApi.maxRequestsPerInterval` requests per minute (currently 60),
which is also configured in [`backend/src/config.ts`](../backend/src/config.ts). These two mechanisms
work together: concurrency limits parallel connections, while the interval cap ensures sustainable
request rates over time. A queue slot is
released when `fetch` resolves, before the response body is necessarily read. The configured
5-second request timeout starts when the fetch leaves the queue, not while it waits.

The test and backend run in separate processes, so they have separate caches and queues. Avoid
running them together: their combined requests can overload the API, and concurrent statistics
writes can conflict.
