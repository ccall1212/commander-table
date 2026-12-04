# New logo and tab icon (v0.113.1 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. **Browser tab icon.** Open `index.html` and look at the tab: it should show the fan of five cards (blue, white, red, green, black) on a dark square. Compare with a regular tab next to it. Browsers cache tab icons hard: if you still see the old one, close the tab and open the file again.
2. **Logo above the title.** Turn on **⚙ Preferences → Beta look**. Your main logo is above "Commander Table" (about 270 pixels wide on a laptop, smaller on a phone). With the Beta look off, the start screen has no logo, as before.
3. **Flashing tab.** In a game with a second player, switch to another tab/window while it is the other player's turn, then have them pass the turn to you. Your game tab should flash its title and the icon should show the fan with a small **red dot**. Come back to the tab and the normal icon returns.
4. **Admin page.** Open `admin.html`: the logo mark is at the top left of the header.
5. **Small logo in the game.** Start any game (Practice solo is fine). The top bar starts with a small logo, then the room code (or SOLO). It is a picture only. Narrow the window below about 760 pixels and it disappears so the bar does not crowd.
6. **Desktop notifications.** If you turned them on (☰ → Display & layout → Tab alerts), the pop-up shows the logo.
7. **Phone or iPad:** "Add to Home Screen" uses the 180-pixel icon with the crown.

Tell me: is the tab icon clear enough at its real size, is the logo the right size above the title, and do you want the logo anywhere else (for example next to the room code in the top bar)?

## What each file is
- `assets/logo.webp`: your main logo (transparent, cropped and shrunk to 640 pixels wide, 94 KB).
- `favicon.ico` (16, 32, 48 pixels), `assets/favicon-16.png` (your own 16 pixel file) and `assets/favicon-32.png` (made from your 256 pixel file): tab icons.
- `assets/apple-touch-icon.png` (180) and `assets/icon-256.png`: made from your crown version.
- `assets/favicon-alert-16.png` and `-32.png`: the tab icon with a red dot for the flashing alert.
- Not used: your 380 × 250 app icon. A web-app manifest (for installing the page like an app) needs 192 and 512 pixel square icons, so I did not build one.

## Assistant verification
- New browser test `test_branding_browser`: every icon the start and Admin pages point to exists and loads; each file is the size it claims; the .ico holds three sizes; the logo decodes, is not blank, shows above the title with the Beta look only, fits a phone, and the Admin header shows the mark.
- The same test now starts a game and checks the small logo loads, sits left of the room code on the same line, is not a button, and is hidden at 700 pixels wide. The opening-readiness and Host/Join tests (which check the top bar does not overlap) still pass.
- `test_tab_alerts_browser` (two players) now checks that every tab icon on the page is swapped for the red-dot version while alerting and restored after.
- All unit checks pass. I looked at screenshots of the start screen at laptop and phone width, the Admin header, and the tab icons enlarged on light and dark tab strips.
- **Not tested by an assistant:** a real browser tab (headless Chromium has no tab strip), how Safari and Firefox pick among the icons, the phone home-screen icon, and the desktop pop-up icon.
