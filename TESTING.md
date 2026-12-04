# Sagas on the back of a card, e.g. Dion (v0.119.0 test copy)

To check this copy, extract the ZIP and double-click **index.html**.

## What to look at
1. Start a game (alone is fine), put **Dion, Bahamut's Dominant** on the battlefield, plus one or two other creatures.
2. Flip Dion (**F**, or the card menu). Bahamut, Warden of Light should show **chapter dots (I II III)** at the bottom with **I lit**, a **Lore counter**, and the chapter text in **Reminders**.
3. **Bahamut himself** should show a **flying** marker (printed at the bottom of the card); flipping back to Dion removes it.
3b. Your **other creatures** should get a **flying** marker (temporary). Dion himself should not.
4. Click chapter **II**: flying again. Click chapter **III**: nothing. Pass the turn: the temporary flying goes away.
5. With a second window, the other player should see the dots on the flipped Dion too.
6. Try another card with a Saga on its back (any double-faced Saga card): dots, lore counter and Reminders should work the same.

## What was checked by the assistant
Automated: new unit checks for the face-aware tracker and an extended two-browser test (flip Dion, dots and lore counter, flying given on chapters I and II but not III and not to Dion, the other player sees the dots). The +1/+1 counters on the chapter are not added automatically. Other cards' chapters were only checked through Dion's text; their wording may differ.
