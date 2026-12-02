# Stage view: revealed cards in the name bar (v0.109.1 test copy)

To check this copy, extract the ZIP and double-click **index.html**. It includes everything from v0.96.0 to v0.108.0. You need a second player (another browser or a private window), and both in the **Stage** layout helps.

1. **Revealed top of Library.** As the second player, right-click your Library and choose to play with the top card revealed (or reveal the top card once). On the first player's screen, that opponent's bar now shows a **small card with a gold ring** beside the Library number. Point at it: the card shows full size. Stop revealing: the small card goes away.
2. **Whole hand revealed.** As the second player: ☰ → My hand → **Reveal my hand to everyone**. On the first player's screen that opponent's hand count gets a gold highlight (no words). Click it: a window opens with every card of the hand; point at a card to read it. Close it with ✕ or Esc.
3. **One card revealed.** Reveal a single card from your hand. The hand count gets the same gold highlight, and clicking it opens just that card.
4. **Hand shared with one player.** ☰ → My hand → Share my hand with one player…: only that player's screen lights up and can open the hand.
   - When nothing is being shown, the hand count is plain and clicking it does nothing.
5. **Graveyard and Exile.** Put a card in each: their top card shows as a small card beside the number; clicking the number or picture still opens the pile.
6. Sidebar and Grid: unchanged (they still use the strip under each board).

## Assistant verification
- `test_stage_view_browser` (two players, real relay, both looks) now also checks: no card is shown while the Library top is hidden; when the opponent reveals it, a small card marked as revealed appears and it is the real top card; it disappears when hidden again. A hidden hand is not clickable; when the opponent reveals their hand the hand count is marked as revealed, clicking it opens a window titled as their revealed hand holding every card of that hand, it does not switch boards, no strip comes back, the bar is still one line, and it goes back to plain when they stop.
- All unit checks and the opening-hand, Preferences, start screen and life-in-name-bar browser tests pass.
- I looked at screenshots of a revealed Library top (with the full-size card on hover), a shown hand in the bar, and the window it opens. The first screenshot showed the hand chip reading "REVEALED SHOWN" and pushing the other numbers off the bar; Chris asked for no words at all, only the highlight; v0.109.1 does that and the test checks that the chip shows only the count and that every chip stays inside the bar.
- **Not tested by an assistant:** a single revealed card and a privately shared hand in Stage (same code as the whole hand, but not run), the window updating if the hand changes while it is open (it shows the cards as they were when you clicked), and readability on your screen.
