# Big Start button — v0.91.2 test copy

To check this copy, extract the ZIP and double-click **index.html**. You need at least two players (a second browser or private window is fine).

1. Host a game and have another player join. While anyone has not kept their opening hand, you see only the small disabled **Start game** in the top bar.
2. When **everyone** has kept their hand, a big **Start game** button appears in the **middle of the host's screen**. The other players see "Everyone is ready · Waiting for the host to start the game…" and no button.
3. Click it: the game starts and the prompt disappears for everyone.
4. Try both **Sidebar** and **Grid** layouts and a small window. Tell me if it covers something you need before starting, or if it should be smaller or placed differently.

## Assistant verification
- New two-player Chromium test `test_start_prompt_browser` at 1366x768 and 1920x1080: nothing before everyone is ready, then a large button centered on the host's screen (more than twice the size of the old one), a waiting note for the other player, clicking starts the game and removes it, no page errors.
- Pass-turn, share-hand, step-tracker, tab-alert, reconnect-blip, counted-power, host-opening-prompt and opening-readiness browser tests (which all start games) pass.
- **Not tested:** touch, Grid layout appearance by eye, very small windows.
