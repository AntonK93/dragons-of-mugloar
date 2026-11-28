# Auto-play game strategy

On each cycle, auto-play uses the latest recorded game state:

1. If the player has one life or less and at least 50 gold, it buys a healing potion and ends
   the cycle.
2. Otherwise, it buys the most expensive available non-potion item while reserving 50 gold
   for a potion. If an item is bought, the cycle ends.
3. If no item is bought, it retrieves the quests, decodes Base64 or ROT13 messages when needed,
   and selects the quest with the highest known success probability. If probabilities are equal,
   it prefers the quest that expires sooner. Unknown probabilities have lower priority than known
   ones.
4. If the selected quest contains `Steal` or `Infiltrate`, it checks reputation and refreshes the
   quest list. The reputation check consumes a turn and is recorded in the action log. When state
   reputation is negative, it prioritizes quests without those keywords.
5. It solves the selected quest and records the result in the action log.

If the shop or quest list is empty, the current cycle ends with an error and auto-play retries
in a later cycle.

When the game API returns HTTP 410, auto-play marks the game as over and records the last known
score in the statistics.
