# API

The backend exposes these endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/game/start` | Start a manual game. |
| POST | `/game/:gameId/investigate/reputation` | Check reputation. |
| GET | `/game/:gameId/messages` | List quests. |
| POST | `/game/:gameId/solve/:adId` | Solve a quest. |
| GET | `/game/:gameId/shop` | List shop items. |
| GET | `/game/:gameId/shop/buy/:itemId` | Buy an item. |
| POST | `/game/auto-play` | Start an automated game. |
| GET | `/game/:gameId/auto-play` | Get the auto-play status, last update, and action log. |
