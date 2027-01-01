import Game from '@civ-clone/core-game/Game';
import GreatPerson from './GreatPerson';
import GreatPersonKind, { GreatPersonTallies } from './Rules/GreatPersonKind';
import GreatPersonPool from './Rules/GreatPersonPool';
import GreatPersonThreshold from './Rules/GreatPersonThreshold';
/** What the styles read of a game. */
export type StyleGame = Pick<Game, 'extension' | 'rng'>;
/** Options for the styles' rules. */
export interface StyleOptions {
  /** The rules' ids start `<prefix>:`. `core-great-person` without. */
  prefix?: string;
  /** The kinds kept apart from the others' count and progress: the Great General without. */
  apart?: (typeof GreatPerson)[];
}
/** Whether `Kind` is `Other`, or a kind of it. */
export declare const isKindOf: (
  Kind: typeof GreatPerson,
  Other: typeof GreatPerson
) => boolean;
/** Whether `Kind` is one of `apart`, or a kind of one. */
export declare const isApart: (
  Kind: typeof GreatPerson,
  apart: (typeof GreatPerson)[]
) => boolean;
/**
 * Civilization IV's threshold, after `born` great people: 100, 200 … up to 1000, then 200 more each. The numbers are
 *  the options'.
 *
 * In the original it goes on rising: with `every`, each of the first `every` less one adds `step`, each of the next
 *  `every` adds twice that, the next three times and so on, and `until` and `after` say nothing. Its own numbers are 100
 *  more every 10.
 */
export declare const civ4ThresholdAfter: (
  born: number,
  {
    first,
    step,
    until,
    after,
    every,
  }?: {
    first?: number | undefined;
    step?: number | undefined;
    until?: number | undefined;
    after?: number | undefined;
    every?: number | undefined;
  }
) => number;
/**
 * Civilization IV's threshold: one count for each player, of every great person born to them but those kept apart
 *  (`civ4ThresholdAfter`). The kind asked about makes no difference, but for one kept apart, which this doesn't answer.
 */
export declare const civ4Threshold: (
  game: StyleGame,
  { prefix, apart }?: StyleOptions,
  numbers?: Parameters<typeof civ4ThresholdAfter>[1]
) => GreatPersonThreshold[];
/** Civilization IV's pool: every kind but those kept apart fills one progress, `great-people`. */
export declare const civ4Pool: ({
  prefix,
  apart,
}?: StyleOptions) => GreatPersonPool[];
/**
 * Draws one of `tallies`' kinds weighted by its points, with `random`, a number from 0 up to 1. Kinds with no points
 *  are never drawn.
 */
export declare const drawWeighted: (
  tallies: GreatPersonTallies,
  random: number
) => typeof GreatPerson | null;
/** Civilization IV's kind: drawn from the full progress's tallies, weighted by kind, with the game's seeded numbers. */
export declare const civ4Kind: (
  game: StyleGame,
  { prefix }?: StyleOptions
) => GreatPersonKind[];
/** Civilization IV's style: `civ4Threshold`, `civ4Pool` and `civ4Kind`. */
export declare const civ4Style: (
  game: StyleGame,
  options?: StyleOptions,
  numbers?: Parameters<typeof civ4ThresholdAfter>[1]
) => (GreatPersonThreshold | GreatPersonPool | GreatPersonKind)[];
/** Options for Civilization V's style. */
export interface Civ5Options extends StyleOptions {
  /** Kinds that share one count, though each fills its own progress: the Scientist, Engineer and Merchant without. */
  groups?: (typeof GreatPerson)[][];
  first?: number;
  step?: number;
}
/**
 * Civilization V's threshold: `first` + `step` × the great people born to the player of the kind asked about, or of
 *  any kind in its group (100 + 100 × born).
 */
export declare const civ5Threshold: (
  game: StyleGame,
  { prefix, apart, groups, first, step }?: Civ5Options
) => GreatPersonThreshold[];
/** Civilization V's pool: each kind fills its own progress, by its type name. */
export declare const civ5Pool: ({ prefix }?: StyleOptions) => GreatPersonPool[];
/** Civilization V's kind: the full progress's own, the kind with points in it. */
export declare const civ5Kind: ({ prefix }?: StyleOptions) => GreatPersonKind[];
/** Civilization V's style: `civ5Threshold`, `civ5Pool` and `civ5Kind`. */
export declare const civ5Style: (
  game: StyleGame,
  options?: Civ5Options
) => (GreatPersonThreshold | GreatPersonPool | GreatPersonKind)[];
