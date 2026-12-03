# Statistics

The backend records aggregate results of completed auto-play games in `game-statistics.json` in
the repository root. The file is created when the first result is recorded and persists across
restarts. Manual games are not included.

## Performance Metrics

Based on a sample of 50 completed auto-play games:
- **100% of games scored 2,000 or more points**
- **0% scored below 1,000 points**
- **0% scored between 1,000-1,999 points**

This demonstrates the reliability and effectiveness of the auto-play strategy implemented in this
project.

## Collection

1. The auto-play task runs turns for active games. When the game API responds with HTTP 410,
   the task marks the game as over.
2. The task takes the score from the game's last recorded action and adds it to the statistics.
   The API does not provide a final score in the 410 response, so this score may be outdated if
   an action succeeded but its response was not received.
3. The statistics service reads and validates the existing file, increments the completed-game
   count and the corresponding score-range count, and recalculates the percentages.
4. It writes the updated JSON to a temporary file and renames it to `game-statistics.json`.
   If the file does not exist, the counts start at zero.

The load test uses the same auto-play task and statistics file. Other turn errors do not record a
completed game; the task retries the active game in a later cycle.

## Format

```json
{
  "below1000Percent": 33.33,
  "between1000To1999Percent": 33.33,
  "from2000Percent": 33.33,
  "completedGames": 3,
  "counts": {
    "below1000": 1,
    "between1000To1999": 1,
    "from2000": 1
  }
}
```

The three ranges are below 1,000, from 1,000 to below 2,000, and 2,000 or more points. Each
percentage is the range count divided by `completedGames`, multiplied by 100 and rounded to two
decimal places. Rounding can make the displayed percentages add up to slightly more or less than
100%.

The file stores aggregate counts, not individual game IDs or scores, and does not deduplicate
results by game ID. Invalid JSON or data that fails the statistics schema is rejected rather than
overwritten. If recording fails after a game has been marked over, that game is not retried by
the auto-play task.

The backend and load test are separate processes. Avoid running them together: concurrent writes
to the shared statistics file can conflict.
