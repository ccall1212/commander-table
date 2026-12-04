# New logo and tab icon (v0.113.2 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. **Browser tab icon.** Open `index.html` and look at the tab: it should show the fan of five cards (blue, white, red, green, black) on a dark square. Compare with a regular tab next to it. Browsers cache tab icons hard: if you still see the old one, close the tab and open the file again.
2. **Logo above the title.** Turn on **⚙ Preferences → Beta look**. Your main logo is above "Commander Table" (about 270 pixels wide on a laptop, smaller on a phone). With the Beta look off, the start screen has no logo, as before.
3. **Flashing tab.** In a game with a second player, switch to another tab/window while it is the other player's turn, then have them pass the turn to you. Your game tab should flash its title and the icon should show the fan with a small **red dot**. Come back to the tab and the normal icon returns.
4. **Admin page.** Open `admin.html`: the logo mark is at the top left of the header.
5. **Small logo in the game.** Start any game (Practice solo is fine). The top bar starts with a small logo, then the room code (or SOLO). It is a picture only. When the bar is too full for it (a narrow window, or the normal look on a laptop before the game starts) it steps aside instead of pushing the ☰ menu off the screen; with the Beta look it fits on a laptop.
6. **Desktop notifications.** If you turned them on (☰ → Display & layout → Tab alerts), the pop-up shows the logo.
7. **Phone or iPad:** "Add to Home Screen" uses the 180-pixel icon with the crown.

Tell me: is the tab icon clear enough at its real size, is the logo the right size above the title, and do you want the logo anywhere else (for example next to the room code in the top bar)?

## What each file is
- `assets/logo.webp`: your main logo (transparent, cropped and shrunk to 640 pixels wide, 94 KB).
- `favicon.ico` (16, 32, 48 pixels), `assets/favicon-16.png` and `assets/favicon-32.png`: tab icons, all made from your large transparent fan (no crown) so every size is sharp.
- `assets/icon-256.png`: the same fan at 256 pixels, used for the small logo in the top bar, the Admin header and desktop pop-ups.
- `assets/apple-touch-icon.png` (180): the fan on a dark square for phones and tablets.
- `assets/favicon-alert-16.png` and `-32.png`: the tab icon with a red dot for the flashing alert.
- Not used: your crown versions at 256 pixels and the 380 × 250 app icon. (The transparent 256 file you sent had lost the black card's color, so I used your large transparent picture instead.) A web-app manifest needs 192 and 512 pixel icons, so I did not build one.

## Assistant verification
- New browser test `test_branding_browser`: the icons are transparent in every corner, and the black, red and blue cards are solid (the 256-pixel file you sent had a see-through black card); every icon the start and Admin pages point to exists and loads; each file is the size it claims; the .ico holds three sizes; the logo decodes, is not blank, shows above the title with the Beta look only, fits a phone, and the Admin header shows the mark.
- The same test starts a game and checks the small logo never pushes the top bar wider than the screen (the first version did that on a 1366-pixel laptop before a game started, which hid the ☰ menu and was caught by the Preferences test), sits left of the room code on the same line when there is room, is not a button, and steps aside in a narrow window. The opening-readiness and Host/Join tests (which check the top bar does not overlap) still pass.
- `test_tab_alerts_browser` (two players) now checks that every tab icon on the page is swapped for the red-dot version while alerting and restored after.
- All unit checks pass. I looked at screenshots of the start screen at laptop and phone width, the Admin header, and the tab icons enlarged on light and dark tab strips.
- **Not tested by an assistant:** a real browser tab (headless Chromium has no tab strip), how Safari and Firefox pick among the icons, the phone home-screen icon, and the desktop pop-up icon.
