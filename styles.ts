import {
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from './Kinds';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from './GreatPerson';
import GreatPersonKind, { GreatPersonTallies } from './Rules/GreatPersonKind';
import GreatPersonPool from './Rules/GreatPersonPool';
import GreatPersonThreshold from './Rules/GreatPersonThreshold';
import Player from '@civ-clone/core-player/Player';
import { greatPeopleBorn } from './GreatPeopleBorn';
import { greatPersonKinds } from './GreatPersonKinds';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

// The two styles a set's glue chooses between, each a list of rules: Civilization IV's, with one count and one progress
//  for every kind, and the kind drawn by weight; Civilization V's, with a progress and a count of its own for each kind
//  (or a group of kinds). Great Generals have their own count and threshold in either, from battles, not points.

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
export const isKindOf = (
  Kind: typeof GreatPerson,
  Other: typeof GreatPerson
): boolean =>
  Kind === Other || Object.prototype.isPrototypeOf.call(Other, Kind);

/** Whether `Kind` is one of `apart`, or a kind of one. */
export const isApart = (
  Kind: typeof GreatPerson,
  apart: (typeof GreatPerson)[]
): boolean => apart.some((Apart): boolean => isKindOf(Kind, Apart));

/**
 * Civilization IV's threshold, after `born` great people: 100, 200 … up to 1000, then 200 more each. The numbers are
 *  the options'.
 *
 * In the original it goes on rising: with `every`, each of the first `every` less one adds `step`, each of the next
 *  `every` adds twice that, the next three times and so on, and `until` and `after` say nothing. Its own numbers are 100
 *  more every 10.
 */
export const civ4ThresholdAfter = (
  born: number,
  { first = 100, step = 100, until = 1000, after = 200, every = Infinity } = {}
): number => {
  if (Number.isFinite(every)) {
    // What's added by the 1st, 2nd … born.
    return Array.from({ length: born }, (_, index): number => index + 1).reduce(
      (total, count): number => total + step * (Math.floor(count / every) + 1),
      first
    );
  }

  const rising = Math.floor((until - first) / step) + 1;

  return born < rising
    ? first + step * born
    : until + after * (born - rising + 1);
};

/**
 * Civilization IV's threshold: one count for each player, of every great person born to them but those kept apart
 *  (`civ4ThresholdAfter`). The kind asked about makes no difference, but for one kept apart, which this doesn't answer.
 */
export const civ4Threshold = (
  game: StyleGame,
  { prefix = 'core-great-person', apart = [GreatGeneral] }: StyleOptions = {},
  numbers: Parameters<typeof civ4ThresholdAfter>[1] = {}
): GreatPersonThreshold[] => [
  new GreatPersonThreshold(
    `${prefix}:great-person/threshold/civ4`,
    new Criterion(
      (player: Player, Kind: typeof GreatPerson): boolean =>
        !isApart(Kind, apart)
    ),
    new Effect((player: Player): number => {
      const known = game.extension(greatPersonKinds),
        counted = Object.entries(game.extension(greatPeopleBorn).born(player))
          .filter(([name]): boolean => {
            const Kind = known.named(name);

            return Kind === null || !isApart(Kind, apart);
          })
          .reduce((total, [, count]): number => total + count, 0);

      return civ4ThresholdAfter(counted, numbers);
    })
  ),
];

/** Civilization IV's pool: every kind but those kept apart fills one progress, `great-people`. */
export const civ4Pool = ({
  prefix = 'core-great-person',
  apart = [GreatGeneral],
}: StyleOptions = {}): GreatPersonPool[] => [
  new GreatPersonPool(
    `${prefix}:great-person/pool/civ4`,
    new Criterion(
      (player: Player, Kind: typeof GreatPerson): boolean =>
        !isApart(Kind, apart)
    ),
    new Effect((): string => 'great-people')
  ),
];

/**
 * Draws one of `tallies`' kinds weighted by its points, with `random`, a number from 0 up to 1. Kinds with no points
 *  are never drawn.
 */
export const drawWeighted = (
  tallies: GreatPersonTallies,
  random: number
): typeof GreatPerson | null => {
  const weighted = tallies.filter(([, value]): boolean => value > 0),
    total = weighted.reduce((sum, [, value]): number => sum + value, 0);

  if (total <= 0) {
    return null;
  }

  let left = random * total;

  for (const [Kind, value] of weighted) {
    left -= value;

    if (left < 0) {
      return Kind;
    }
  }

  return weighted[weighted.length - 1][0];
};

/** Civilization IV's kind: drawn from the full progress's tallies, weighted by kind, with the game's seeded numbers. */
export const civ4Kind = (
  game: StyleGame,
  { prefix = 'core-great-person' }: StyleOptions = {}
): GreatPersonKind[] => [
  new GreatPersonKind(
    `${prefix}:great-person/kind/civ4`,
    new Effect(
      (city: City, tallies: GreatPersonTallies): typeof GreatPerson | null =>
        // One draw only where there's a choice, so a progress of one kind takes nothing from the stream.
        tallies.filter(([, value]): boolean => value > 0).length > 1
          ? drawWeighted(tallies, game.rng())
          : tallies.find(([, value]): boolean => value > 0)?.[0] ?? null
    )
  ),
];

/** Civilization IV's style: `civ4Threshold`, `civ4Pool` and `civ4Kind`. */
export const civ4Style = (
  game: StyleGame,
  options: StyleOptions = {},
  numbers: Parameters<typeof civ4ThresholdAfter>[1] = {}
): (GreatPersonThreshold | GreatPersonPool | GreatPersonKind)[] => [
  ...civ4Threshold(game, options, numbers),
  ...civ4Pool(options),
  ...civ4Kind(game, options),
];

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
export const civ5Threshold = (
  game: StyleGame,
  {
    prefix = 'core-great-person',
    apart = [GreatGeneral],
    groups = [[GreatScientist, GreatEngineer, GreatMerchant]],
    first = 100,
    step = 100,
  }: Civ5Options = {}
): GreatPersonThreshold[] => [
  new GreatPersonThreshold(
    `${prefix}:great-person/threshold/civ5`,
    new Criterion(
      (player: Player, Kind: typeof GreatPerson): boolean =>
        !isApart(Kind, apart)
    ),
    new Effect((player: Player, Kind: typeof GreatPerson): number => {
      const known = game.extension(greatPersonKinds),
        group = groups.find((members): boolean =>
          members.some((Member): boolean => isKindOf(Kind, Member))
        ) ?? [Kind];

      // Each kind born counts towards the group it is a kind of a member of.
      return (
        first +
        step *
          Object.entries(game.extension(greatPeopleBorn).born(player))
            .filter(([name]): boolean => {
              const Born = known.named(name);

              return (
                Born !== null &&
                group.some((Member): boolean => isKindOf(Born, Member))
              );
            })
            .reduce((total, [, count]): number => total + count, 0)
      );
    })
  ),
];

/** Civilization V's pool: each kind fills its own progress, by its type name. */
export const civ5Pool = ({
  prefix = 'core-great-person',
}: StyleOptions = {}): GreatPersonPool[] => [
  new GreatPersonPool(
    `${prefix}:great-person/pool/civ5`,
    new Effect((player: Player, Kind: typeof GreatPerson): string =>
      typeNameOf(Kind)
    )
  ),
];

/** Civilization V's kind: the full progress's own, the kind with points in it. */
export const civ5Kind = ({
  prefix = 'core-great-person',
}: StyleOptions = {}): GreatPersonKind[] => [
  new GreatPersonKind(
    `${prefix}:great-person/kind/civ5`,
    new Effect(
      (city: City, tallies: GreatPersonTallies): typeof GreatPerson | null =>
        tallies.find(([, value]): boolean => value > 0)?.[0] ?? null
    )
  ),
];

/** Civilization V's style: `civ5Threshold`, `civ5Pool` and `civ5Kind`. */
export const civ5Style = (
  game: StyleGame,
  options: Civ5Options = {}
): (GreatPersonThreshold | GreatPersonPool | GreatPersonKind)[] => [
  ...civ5Threshold(game, options),
  ...civ5Pool(options),
  ...civ5Kind(options),
];
