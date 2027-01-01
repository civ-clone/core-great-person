import { GreatPersonPoints } from './Yields';
import { GreatPersonTallies } from './Rules/GreatPersonKind';
import { PointsByKind } from './GreatPersonProgress';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from './GreatPerson';
import Player from '@civ-clone/core-player/Player';
import Yield from '@civ-clone/core-yield/Yield';
/** What great people read of a game. */
export type GreatPeopleGame = Pick<
  Game,
  'classes' | 'extension' | 'rules' | 'turn'
>;
/** One progress of a city: the kinds that fill it, with their points, its total, and the threshold it fills at. */
export type GreatPersonProgressOf = {
  /** The progress's key, as the `GreatPersonPool` rules give it. */
  pool: string;
  tallies: GreatPersonTallies;
  points: number;
  /** `Infinity` where no `GreatPersonThreshold` rule answers. */
  threshold: number;
};
/** The kinds of great person a game has unless it says otherwise, in the order of their names: not `furtherKinds`. */
export declare const kinds: (typeof GreatPerson)[];
/** The points of each of `kinds`, in the same order. */
export declare const points: (typeof GreatPersonPoints)[];
/** The kinds that only a game that has a use for them has: it gives them among its `kinds`. */
export declare const furtherKinds: (typeof GreatPerson)[];
/** The points of each of `furtherKinds`, in the same order. */
export declare const furtherPoints: (typeof GreatPersonPoints)[];
/** The progress `player`'s points of `Kind` fill: the first `GreatPersonPool` answer, or the kind's own. */
export declare const poolOf: (
  player: Player,
  Kind: typeof GreatPerson,
  game: Pick<Game, 'rules'>
) => string;
/**
 * How many points `player` needs for their next great person of `Kind`: the first `GreatPersonThreshold` answer that
 *  is a number above nought, or `Infinity`, so no great person is born where no rule says.
 */
export declare const thresholdOf: (
  player: Player,
  Kind: typeof GreatPerson,
  game: Pick<Game, 'rules'>
) => number;
/**
 * `city`'s progresses, in the order of their keys: its points of each kind the game has, gathered by `poolOf`, each
 *  with the threshold of the kind it has most points of (any kind's, for a style whose threshold ignores the kind).
 */
export declare const progressesOf: (
  city: City,
  game: Pick<Game, 'extension' | 'rules'>
) => GreatPersonProgressOf[];
/** The kind `city` has from a full progress's `tallies`: the first `GreatPersonKind` answer, else the most points'. */
export declare const kindFrom: (
  city: City,
  tallies: GreatPersonTallies,
  game: Pick<Game, 'rules'>
) => typeof GreatPerson;
/** The points of each kind in `cityYields`, by the kind's type name: only those that come to more than nought. */
export declare const pointsIn: (cityYields: Yield[]) => PointsByKind;
/**
 * Gives `city`'s player a great person, if one of its progresses is full: at most one a turn, from the progress furthest
 *  over its threshold, as a share of it, so a progress left full one turn is the first taken the next (the first in
 *  the order of their keys, of those as far over). The barbarians have none. The kind is `kindFrom`'s; it is born on the city's tile with no home city, so
 *  no city supports it, and counted as born to the player. Points over the threshold stay, shared between the
 *  progress's kinds as before. Then the `GreatPersonBorn` rules are processed. Returns the great person, or `null`.
 */
export declare const checkForGreatPerson: (
  city: City,
  game: Pick<Game, 'extension' | 'rules'>
) => GreatPerson | null;
/** Whether `city` has banked its points in `turn` already, as its saved progress says. */
export declare const bankedIn: (
  city: City,
  turn: number,
  game: Pick<Game, 'extension'>
) => boolean;
/**
 * Banks `city`'s great person points from `cityYields`, its yields for the turn: none while it is in civil disorder,
 *  and none for the barbarians. What it banked, and the turn (`turn`), are kept, for a client to show and so it banks
 *  once a turn. A city with no points has no progress made for it. Then it may have a great person
 *  (`checkForGreatPerson`).
 */
export declare const bankGreatPersonPoints: (
  city: City,
  cityYields: Yield[],
  game: Pick<Game, 'extension' | 'rules'>,
  turn?: number | null
) => GreatPerson | null;
/** Whether `city`'s output has been recorded in `turn` already, as its saved history says. */
export declare const recordedIn: (
  city: City,
  turn: number,
  game: Pick<Game, 'extension'>
) => boolean;
/** What a city's history records: the yield, and how many turns of it are kept. */
export type HistoryOptions = {
  /** What is recorded: what the city's yields of this type, and of its kinds (corruption, say), come to. */
  yield: typeof Yield;
  /** How many turns are kept: `HISTORY_TURNS` without. */
  turns?: number;
};
/**
 * Records what `cityYields`, `city`'s yields for the turn, have of `history.yield` as `turn`'s, keeping the last
 *  `history.turns`. None for the barbarians.
 */
export declare const recordOutput: (
  city: City,
  cityYields: Yield[],
  game: Pick<Game, 'extension'>,
  turn: number | null,
  { yield: Recorded, turns }: HistoryOptions
) => void;
/** What `city` made of its history's yield over the turns kept, a turn at a time, the latest last: none with none. */
export declare const historyOf: (
  city: City,
  game: Pick<Game, 'extension'>
) => number[];
/**
 * Counts a great person of `Kind` as having joined `city` for good, in the city's saved record. The order that joins
 *  it uses the unit up. It earns no points there: what it adds is the glue's, through a plain city `Yield` rule reading
 *  `joinedTo`.
 */
export declare const addJoined: (
  city: City,
  Kind: typeof GreatPerson,
  game: Pick<Game, 'extension'>
) => void;
/** How many great people of each kind have joined `city`, by type name: none with none. */
export declare const joinedTo: (
  city: City,
  game: Pick<Game, 'extension'>
) => PointsByKind;
/** Options for `registerGreatPeople`. */
export interface GreatPeopleOptions {
  /** The rules' ids start `<prefix>:`. `core-great-person` without. */
  prefix?: string;
  /** The kinds the game has: `kinds` without. `furtherKinds` are to be had too. */
  kinds?: (typeof GreatPerson)[];
  /** What each city's history records (its trade, for the Merchant): nothing without. */
  history?: HistoryOptions;
}
/**
 * Great people in `game`: its kinds (`greatPersonKinds`) and classes, and the rules that bank each city's points once
 *  a turn and give it a great person when a progress is full. A city's points are banked from the yields its set's own
 *  pass at its player's turn start works out for it, as it processes the first of them, so its yields aren't worked out
 *  again for great people alone. The turn it banked in is saved with its progress, so a game saved part way through
 *  a turn's start banks no city twice once loaded. With `history`, each city's output of a yield (its trade, for the
 *  Merchant) is recorded once a turn in the same pass, over its last turns (`historyOf`), and forgotten when the city is
 *  captured or destroyed. The barbarians earn none, and have none. A city taken or destroyed loses its progress; its player keeps their count of great
 *  people born. Great people who joined a city (`addJoined`) stay with it when it is taken, and are lost when it is
 *  destroyed.
 *
 * What earns points, and the style of threshold, pool and kind, are the glue's: see `civ4Style` and `civ5Style`.
 *  Importing this package registers nothing.
 */
export declare const registerGreatPeople: (
  game: GreatPeopleGame,
  { prefix, kinds: gameKinds, history }?: GreatPeopleOptions
) => void;
export default registerGreatPeople;
