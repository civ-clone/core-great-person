# core-great-person

Great people for [civ-clone](https://civ.one), for any set's glue to build on. Importing it registers nothing.

- **The unit:** `GreatPerson`, a land unit, and its kinds `GreatScientist`, `GreatEngineer`, `GreatMerchant`,
  `GreatArtist` and `GreatGeneral`. A great person is born, never built, and has no home city. `GreatProphet` and
  `GreatSpy` are only in a game that gives them among its `kinds` (`[...kinds, ...furtherKinds]`).
- **Points:** a `Yield` for each kind (`GreatScientistPoints` and the rest). A set's glue says what earns them, with
  plain city `Yield` rules.
- **Saved state,** as `state` extensions:
  - `core-great-person:progress`: each city's points of each kind, and what it banked last;
  - `core-great-person:born`: each player's great people born, by kind;
  - `core-great-person:joined`: the great people of each kind who have joined each city for good (`addJoined`,
    `joinedTo`). They are no units and earn no points; what they add is the glue's, through a plain city `Yield` rule.
    The record stays with a city that is taken, for its new player, and goes with one destroyed;
  - `core-great-person:history`: what each city made of one yield (its trade, for the Great Merchant) in each of its
    last turns, 8 unless the glue says, with the turns there are early in a game.
- **`registerGreatPeople(game)`:** banks each city's points once a turn, from the yields its set's own pass works out,
  with none while it is in civil disorder. When one of a city's progresses is full, a great person is born on its
  tile. A city that is taken or destroyed loses its progress, and its player keeps their count. With
  `{ history: { yield, turns } }`, each city's output of `yield` (its own type and its kinds, so corruption comes off)
  is recorded once a turn in the same pass, with points or none and in civil disorder too (`historyOf`); a city taken
  starts it afresh, as what it made was its old player's, and one destroyed loses it.
- **Rule types:**
  - `GreatPersonThreshold` (`[Player, kind] → number`): how many points the next one takes;
  - `GreatPersonPool` (`[Player, kind] → key`): which kinds fill one progress together;
  - `GreatPersonKind` (`[City, tallies] → kind`): which kind a full progress gives;
  - `GreatPersonBorn` (`[GreatPerson, City]`): one was born, for notices and computer players.
- **Two styles,** each a list of rules a set's glue registers:

  - `civ4Style(game)`: one count and one progress for every kind but the General; 100, 200 … 1000, then 200 more each;
    the kind drawn weighted by the city's points, with the game's seeded numbers;
  - `civ5Style(game)`: a progress for each kind, at 100 + 100 × those born of its group (the Scientist, Engineer and
    Merchant share one count).

  Each part can be taken alone (`civ4Threshold`, `civ5Pool` and the rest).

## Building and testing

```bash
pnpm install --ignore-scripts
npm run build
npm test
```
