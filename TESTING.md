# Quiet connection blips — v0.91.1 test copy

To check this copy, extract the ZIP and double-click **index.html**. Best tested with your group, over a few sessions.

1. Play as usual. When a blip happens (about half a second, every few minutes), the top banner, the **Reconnecting…** label and the greyed-out player tile should **not** appear for anyone.
2. If a real outage lasts more than about 3 seconds (turn your wifi off for 10 seconds), it **is** shown, and clears when you are back.
3. Actions during a blip still arrive: for example press **Pass turn** the moment the connection drops.
4. If anything still looks like a blip, open **Menu → Display & layout → Connection log…**, press Copy and send it to me.

## Assistant verification
- A 12-minute test with four players on the real relay saw six drops (all code 1006, back in 0.5 to 0.9 seconds), the same pattern you describe.
- New three-player Chromium test `test_reconnect_blip_browser`: a short socket cut shows nothing on any screen (guest and host cases); a cut that lasts longer shows the label and banner and greys the player, then clears; a life change by others and by the dropped player reaches all three screens; a Pass turn made while down is delivered. The host case fails on the previous version.
- Unit tests, pass-turn, share-hand, temporary-effects and step-tracker browser tests pass.
- **Not tested:** your real network's blips, or drops longer than 20 seconds (queued actions that old are dropped by design, with a message).
