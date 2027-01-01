# Jumpstart merge review

The reference is [ccall1212/commander-table at c0812b6](https://github.com/ccall1212/commander-table/tree/c0812b6fac7407333d80d4f52e845b7628fc7207). All 281 tracked files there retain the same Git objects and file modes. The [jumpstart-only branch](https://github.com/ooberguts/commander-table/tree/jumpstart-only) starts at that commit. Its only changes are additions for Jumpstart.

[Jumpstart overview and screenshots](../JUMPSTART.md) · [Test instructions](../JUMPSTART-TESTING.md) · [Player guide](JUMPSTART-GUIDE.md)

## Where to play

| Entry point | Behavior |
| --- | --- |
| `index.html` | The Commander lobby and game. The beginner card links to Jumpstart. |
| `jumpstart.html` | The separate Jumpstart lobby, teaching packs, guided lesson, practice table and multiplayer games. |
| `duel.html` | Computer opponent, including offline play. The back link goes to Jumpstart. |

The original merge above added Jumpstart separately. Starting with Commander 0.129.1, **Play Jumpstart** on the homepage and its smaller link after dismissal navigate to `jumpstart.html`. The Commander page loads no Jumpstart assets.

## What stays separate

- **Startup.** The original pages load their original scripts and styles. The homepage update refreshes cache versions and changes the two beginner links. Commander gameplay and the admin interface stay the same.
- **Table.** Jumpstart reads the existing library files for decks, widgets, preferences and networking. Its own controller in `js/jumpstart-table.js` is derived from the fork's tabletop controller at `e815bb7`. It runs without a build step, including from a local file. It has its own lobby, lesson controller, card faces, help and combat. The shared helpers remain unmodified. Future fixes inside the upstream table controller need separate review for Jumpstart.
- **Saves.** Before loading any game scripts, each Jumpstart page gives its own window a storage view with a `jumpstart.` prefix. This covers both tab storage and local storage. The computer page retains its existing dedicated `ct.offline.duel.1` and `ct.duel.*` keys. No Commander saves or preferences are imported, removed or migrated. Practice seats created by older builds through `index.html` stay with that page. The two modes still share the browser's storage quota when served from the same origin.
- **Rooms.** The existing relay accepts five-character codes. Regular room generation excludes the letter I. Jumpstart hosts use I followed by four characters from the regular alphabet, and clients reject ordinary codes before connecting. Jumpstart hosts check the seat prefix as well. This separates normal matchmaking, without changing the relay protocol or providing an authentication boundary. Both Jumpstart players need this build. Invite links retain the Jumpstart page.
- **Review history.** The fork's earlier main branch already contains shared edits. Its [review PR](https://github.com/ooberguts/commander-table/pull/2) therefore shows restorations. Use `jumpstart-only` as the source when comparing to the original repository.

## Audit the original Jumpstart merge

From a Git checkout with the two commits available, run the following with a recent Git that supports `merge-tree --write-tree`. The check creates a temporary Git tree and leaves the working directory, branches and index in place.

```sh
node tools/check-jumpstart-scope.cjs c0812b6fac7407333d80d4f52e845b7628fc7207 77eea3511a35efc2a0da34cc7e00cffb79ec2772
```

The check compares the merge result with the chosen base. It fails for conflicts, changed or missing original objects, changed file modes, symlinks or added paths outside the Jumpstart file list. This additions-only check covers [PR #187](https://github.com/ccall1212/commander-table/pull/187). The later homepage link intentionally edits existing files.

## Check the current build

```sh
node tests/test_jumpstart_isolation.cjs
node tests/test_jumpstart_isolation_browser.cjs
bash tests/run_checks.sh
```

The browser check requires Playwright and Chrome. It opens a normal 40-life Commander game and records the deck, player, game, hand and browser settings. It plays and reloads a separate 20-life practice game, leaves, starts a computer duel and resumes the original game in the same tab. It checks the original saved values byte for byte and watches for Jumpstart resources loading during Commander startup. It runs from extracted files by default. To check a shared web origin, set `CT_TEST_URL` to the served `index.html` URL.
