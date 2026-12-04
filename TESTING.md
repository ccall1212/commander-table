# Paste the invite link into Join (v0.118.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. Host a game in one window. Click the room code at the top left (it copies the invite link).
2. In a second window open the start screen, choose a name and deck, click the **Join** box and **paste** (Ctrl+V). Only the 5-character code should appear.
3. Press **Join**: you should be in the game.
4. Typing the code by hand still works, and the box still holds at most five characters.
5. Try pasting just the code, or the code with a space after it.

## What was checked by the assistant
A browser test pastes several kinds of text into the Join box (the copied link, a link with more after the code, a plain code with spaces, a link with no code, typing, too many characters) and the right code appears each time. I did not try the real copy button and a real second browser by hand.
