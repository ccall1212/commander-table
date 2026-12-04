# Admin-editable start-screen tagline (v0.112.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## Important: this feature has two halves
- **The pages** (start screen and Admin page) are in this ZIP.
- **The relay** (the Cloudflare Worker that stores the text) must also be updated. It deploys from the published `main`, not from this ZIP. So from the ZIP **saving cannot work yet**: the Admin page will say "The relay has not been updated to support this yet, so nothing was saved", and the start screen keeps the built-in line. That is the expected, safe behavior until the Worker is updated.

## What you can check from the ZIP now
1. Turn on **⚙ Preferences → Beta look**. Under the title you still see *Gather your friends. Shuffle up. Play Commander.*
2. Open `admin.html` from the ZIP, sign in with your admin passphrase. At the bottom there is a **Start screen** card with a Tagline box, a character counter (0 / 120), **Save** and **Back to the built-in text**.
3. Type a line and press **Save**: you should see the "relay has not been updated" message (nothing is saved, nothing breaks).
4. Nothing else changes: games, rooms, the room list and the other admin buttons work as before.

## After you publish and Cloudflare has deployed the Worker
1. Open `https://ccall1212.github.io/commander-table/admin.html`, sign in, type a new tagline in **Start screen**, press **Save** ("Saved.").
2. Open the start screen in another browser or a private window (Beta look on): the new line shows under the title. A page that was already open shows it next time it is opened.
3. Switch your Wi-Fi off and reload: the remembered line still shows. 
4. Press **Back to the built-in text**: the original line returns (after the next visit).
5. Check that a long line is refused after 120 characters and that extra spaces are tidied.

## Assistant verification
- Worker test `test_admin_worker`: anyone can read the line; changing it is refused without the passphrase, with a wrong one, from a disallowed origin, with a wrong method, with no text, with a non-text value, and over 120 characters; a good change tidies spaces and control characters, everyone then reads it, exactly 120 characters is accepted, an empty text clears it; `/health` lists `site-text-v1`. (This ran against the Worker's own code with a simulated store.)
- I also ran the real Worker code in a local Cloudflare emulator (Miniflare): `PUT` without the passphrase gave 401, with it saved the line, `GET /site` returned it, and the start screen loaded from that relay showed it.
- Browser test `test_tagline_browser` (start screen): built-in line by default; relay text shown and remembered; remembered text shows with the relay unreachable; an older relay that does not know the feature changes nothing; text is shown as plain text (HTML is not interpreted); an over-long answer is ignored; "no tagline" restores the built-in line and forgets the remembered one; shown in the Beta look.
- Browser test `test_admin_browser` (simulated relay): the card shows the current line, Save sends it tidied with the passphrase, Back to the built-in text clears it, and every request carries the passphrase.
- I looked at screenshots of the Admin card and of the start screen showing a line from the local relay.
- **Not tested by an assistant:** the real Cloudflare Worker (it is only deployed when you publish), the real admin passphrase, and the live site.
