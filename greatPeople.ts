import { GreatProphet, GreatSpy } from './FurtherKinds';
import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from './Kinds';
import {
  GreatArtistPoints,
  GreatEngineerPoints,
  GreatGeneralPoints,
  GreatMerchantPoints,
  GreatPersonPoints,
  GreatProphetPoints,
  GreatScientistPoints,
  GreatSpyPoints,
  kindOfPoints,
} from './Yields';
import GreatPersonKind, { GreatPersonTallies } from './Rules/GreatPersonKind';
import GreatPersonProgress, {
  PointsByKind,
  greatPersonProgress,
} from './GreatPersonProgress';
import GreatPeopleBorn, { greatPeopleBorn } from './GreatPeopleBorn';
import JoinedGreatPeople, { joinedGreatPeople } from './JoinedGreatPeople';
import OutputHistory, { HISTORY_TURNS, outputHistory } from './OutputHistory';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityDestroyed from '@civ-clone/core-city/Rules/Destroyed';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from './GreatPerson';
import GreatPersonBorn from './Rules/GreatPersonBorn';
import GreatPersonPool from './Rules/GreatPersonPool';
import GreatPersonThreshold from './Rules/GreatPersonThreshold';
import Player from '@civ-clone/core-player/Player';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Yield from '@civ-clone/core-yield/Yield';
import { greatPersonKinds } from './GreatPersonKinds';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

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
export const kinds: (typeof GreatPerson)[] = [
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
];

/** The points of each of `kinds`, in the same order. */
export const points: (typeof GreatPersonPoints)[] = [
  GreatArtistPoints,
  GreatEngineerPoints,
  GreatGeneralPoints,
  GreatMerchantPoints,
  GreatScientistPoints,
];

/** The kinds that only a game that has a use for them has: it gives them among its `kinds`. */
export const furtherKinds: (typeof GreatPerson)[] = [GreatProphet, GreatSpy];

/** The points of each of `furtherKinds`, in the same order. */
export const furtherPoints: (typeof GreatPersonPoints)[] = [
  GreatProphetPoints,
  GreatSpyPoints,
];

/** The progress `player`'s points of `Kind` fill: the first `GreatPersonPool` answer, or the kind's own. */
export const poolOf = (
  player: Player,
  Kind: typeof GreatPerson,
  game: Pick<Game, 'rules'>
): string =>
  game.rules
    .process(GreatPersonPool, player, Kind)
    .find((pool: unknown): pool is string => typeof pool === 'string') ??
  typeNameOf(Kind);

/**
 * How many points `player` needs for their next great person of `Kind`: the first `GreatPersonThreshold` answer that
 *  is a number above nought, or `Infinity`, so no great person is born where no rule says.
 */
export const thresholdOf = (
  player: Player,
  Kind: typeof GreatPerson,
  game: Pick<Game, 'rules'>
): number =>
  game.rules
    .process(GreatPersonThreshold, player, Kind)
    .find(
      (threshold: unknown): threshold is number =>
        typeof threshold === 'number' && threshold > 0
    ) ?? Infinity;

/**
 * `city`'s progresses, in the order of their keys: its points of each kind the game has, gathered by `poolOf`, each
 *  with the threshold of the kind it has most points of (any kind's, for a style whose threshold ignores the kind).
 */
export const progressesOf = (
  city: City,
  game: Pick<Game, 'extension' | 'rules'>
): GreatPersonProgressOf[] => {
  const progress = game.extension(greatPersonProgress).getByCity(city);

  if (progress === null) {
    return [];
  }

  const known = game.extension(greatPersonKinds),
    pools = new Map<string, GreatPersonTallies>();

  Object.entries(progress.points()).forEach(([name, value]): void => {
    const Kind = known.named(name);

    if (Kind === null || value <= 0) {
      return;
    }

    const pool = poolOf(city.player(), Kind, game);

    pools.set(pool, [...(pools.get(pool) ?? []), [Kind, value]]);
  });

  return [...pools.keys()].sort().map((pool): GreatPersonProgressOf => {
    const tallies = pools.get(pool)!,
      [[Most]] = [...tallies].sort(([, a], [, b]): number => b - a);

    return {
      pool,
      tallies,
      points: tallies.reduce((total, [, value]): number => total + value, 0),
      threshold: thresholdOf(city.player(), Most, game),
    };
  });
};

/** The kind `city` has from a full progress's `tallies`: the first `GreatPersonKind` answer, else the most points'. */
export const kindFrom = (
  city: City,
  tallies: GreatPersonTallies,
  game: Pick<Game, 'rules'>
): typeof GreatPerson => {
  const chosen = game.rules
    .process(GreatPersonKind, city, tallies)
    .find(
      (Kind: unknown): Kind is typeof GreatPerson =>
        typeof Kind === 'function' &&
        Object.prototype.isPrototypeOf.call(GreatPerson, Kind)
    );

  if (chosen !== undefined) {
    return chosen;
  }

  return [...tallies].sort(([, a], [, b]): number => b - a)[0][0];
};

/** The points of each kind in `cityYields`, by the kind's type name: only those that come to more than nought. */
export const pointsIn = (cityYields: Yield[]): PointsByKind => {
  const byKind: PointsByKind = {};

  cityYields.forEach((cityYield: Yield): void => {
    const Kind = kindOfPoints(cityYield.constructor as typeof Yield);

    if (Kind !== null) {
      const name = typeNameOf(Kind);

      byKind[name] = (byKind[name] ?? 0) + cityYield.value();
    }
  });

  return Object.fromEntries(
    Object.entries(byKind).filter(([, value]): boolean => value > 0)
  );
};

/**
 * Gives `city`'s player a great person, if one of its progresses is full: at most one a turn, from the progress furthest
 *  over its threshold, as a share of it, so a progress left full one turn is the first taken the next (the first in
 *  the order of their keys, of those as far over). The barbarians have none. The kind is `kindFrom`'s; it is born on the city's tile with no home city, so
 *  no city supports it, and counted as born to the player. Points over the threshold stay, shared between the
 *  progress's kinds as before. Then the `GreatPersonBorn` rules are processed. Returns the great person, or `null`.
 */
export const checkForGreatPerson = (
  city: City,
  game: Pick<Game, 'extension' | 'rules'>
): GreatPerson | null => {
  if (isBarbarian(city.player())) {
    return null;
  }

  const [full] = progressesOf(city, game)
    .filter(
      ({ points, threshold }): boolean =>
        Number.isFinite(threshold) && points >= threshold
    )
    // Stable, so of those as far over, the first by key stays first.
    .sort((a, b): number => b.points / b.threshold - a.points / a.threshold);

  if (full === undefined) {
    return null;
  }

  const progress = game.extension(greatPersonProgress).forCity(city),
    Kind = kindFrom(city, full.tallies, game),
    kept = (full.points - full.threshold) / full.points;

  full.tallies.forEach(([TalliedKind, value]): void =>
    progress.setPoints(typeNameOf(TalliedKind), value * kept)
  );

  game
    .extension(greatPeopleBorn)
    .forPlayer(city.player())
    .add(typeNameOf(Kind));

  const greatPerson = new Kind(null, city.player(), city.tile(), game.rules);

  game.rules.process(GreatPersonBorn, greatPerson, city);

  return greatPerson;
};

/** Whether `city` has banked its points in `turn` already, as its saved progress says. */
export const bankedIn = (
  city: City,
  turn: number,
  game: Pick<Game, 'extension'>
): boolean =>
  game.extension(greatPersonProgress).getByCity(city)?.bankedTurn() === turn;

/**
 * Banks `city`'s great person points from `cityYields`, its yields for the turn: none while it is in civil disorder,
 *  and none for the barbarians. What it banked, and the turn (`turn`), are kept, for a client to show and so it banks
 *  once a turn. A city with no points has no progress made for it. Then it may have a great person
 *  (`checkForGreatPerson`).
 */
export const bankGreatPersonPoints = (
  city: City,
  cityYields: Yield[],
  game: Pick<Game, 'extension' | 'rules'>,
  turn: number | null = null
): GreatPerson | null => {
  if (isBarbarian(city.player())) {
    return null;
  }

  const inDisorder = game.rules
      .process(CivilDisorder, city, cityYields)
      .some((result: boolean): boolean => result === true),
    banked = inDisorder ? {} : pointsIn(cityYields),
    progresses = game.extension(greatPersonProgress),
    progress: GreatPersonProgress | null =
      Object.keys(banked).length > 0
        ? progresses.forCity(city)
        : progresses.getByCity(city);

  if (progress === null) {
    return null;
  }

  progress.setBanked(banked, turn);

  Object.entries(banked).forEach(([kind, value]): void =>
    progress.add(kind, value)
  );

  return checkForGreatPerson(city, game);
};

/** Whether `city`'s output has been recorded in `turn` already, as its saved history says. */
export const recordedIn = (
  city: City,
  turn: number,
  game: Pick<Game, 'extension'>
): boolean => game.extension(outputHistory).getByCity(city)?.turn() === turn;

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
export const recordOutput = (
  city: City,
  cityYields: Yield[],
  game: Pick<Game, 'extension'>,
  turn: number | null,
  { yield: Recorded, turns = HISTORY_TURNS }: HistoryOptions
): void => {
  if (isBarbarian(city.player())) {
    return;
  }

  game
    .extension(outputHistory)
    .forCity(city)
    .record(
      cityYields
        .filter((cityYield: Yield): boolean => cityYield instanceof Recorded)
        .reduce(
          (total: number, cityYield: Yield): number =>
            total + cityYield.value(),
          0
        ),
      turn,
      turns
    );
};

/** What `city` made of its history's yield over the turns kept, a turn at a time, the latest last: none with none. */
export const historyOf = (
  city: City,
  game: Pick<Game, 'extension'>
): number[] => game.extension(outputHistory).getByCity(city)?.values() ?? [];

/**
 * Counts a great person of `Kind` as having joined `city` for good, in the city's saved record. The order that joins
 *  it uses the unit up. It earns no points there: what it adds is the glue's, through a plain city `Yield` rule reading
 *  `joinedTo`.
 */
export const addJoined = (
  city: City,
  Kind: typeof GreatPerson,
  game: Pick<Game, 'extension'>
): void =>
  game.extension(joinedGreatPeople).forCity(city).add(typeNameOf(Kind));

/** How many great people of each kind have joined `city`, by type name: none with none. */
export const joinedTo = (
  city: City,
  game: Pick<Game, 'extension'>
): PointsByKind => game.extension(joinedGreatPeople).joined(city);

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
export const registerGreatPeople = (
  game: GreatPeopleGame,
  {
    prefix = 'core-great-person',
    kinds: gameKinds = kinds,
    history,
  }: GreatPeopleOptions = {}
): void => {
  const forget = (city: City): void =>
    game.extension(greatPersonProgress).forget(city);

  game.extension(greatPersonKinds).register(...gameKinds);
  game.classes.register(
    ...gameKinds,
    GreatPeopleBorn,
    GreatPersonProgress,
    JoinedGreatPeople,
    OutputHistory,
    ...points,
    ...furtherPoints.filter(
      ({ greatPerson }): boolean =>
        greatPerson !== null && gameKinds.includes(greatPerson)
    )
  );

  game.rules.register(
    new ProcessYield(
      `${prefix}:city/process-yield/great-person-points`,
      new Criterion(
        (cityYield: Yield, city: City): boolean =>
          !city.destroyed() && !bankedIn(city, game.turn.value(), game)
      ),
      new Effect((cityYield: Yield, city: City, cityYields: Yield[]): void => {
        // Every rule's criteria are checked before any effect runs, so the set's own rule for this yield may have
        //  destroyed the city since, or another pass banked it already.
        if (city.destroyed() || bankedIn(city, game.turn.value(), game)) {
          return;
        }

        bankGreatPersonPoints(city, cityYields, game, game.turn.value());
      })
    ),
    new Captured(
      `${prefix}:city/captured/progress`,
      new Effect((city: City): void => forget(city))
    ),
    new CityDestroyed(
      `${prefix}:city/destroyed/progress`,
      new Effect((city: City): void => forget(city))
    ),
    // Joined great people stay with a city that is taken, as in Civilization IV, and are lost with one destroyed.
    new CityDestroyed(
      `${prefix}:city/destroyed/joined`,
      new Effect((city: City): void =>
        game.extension(joinedGreatPeople).forget(city)
      )
    )
  );

  if (history === undefined) {
    return;
  }

  game.rules.register(
    // Its own rule, with its own saved turn, so every city is recorded once a turn, with points or none, and in civil
    //  disorder too.
    new ProcessYield(
      `${prefix}:city/process-yield/history`,
      new Criterion(
        (cityYield: Yield, city: City): boolean =>
          !city.destroyed() && !recordedIn(city, game.turn.value(), game)
      ),
      new Effect((cityYield: Yield, city: City, cityYields: Yield[]): void => {
        if (city.destroyed() || recordedIn(city, game.turn.value(), game)) {
          return;
        }

        recordOutput(city, cityYields, game, game.turn.value(), history);
      })
    ),
    // A city taken starts its history afresh, as what it made was its old player's, and is gone when destroyed.
    new Captured(
      `${prefix}:city/captured/history`,
      new Effect((city: City): void =>
        game.extension(outputHistory).forget(city)
      )
    ),
    new CityDestroyed(
      `${prefix}:city/destroyed/history`,
      new Effect((city: City): void =>
        game.extension(outputHistory).forget(city)
      )
    )
  );
};

export default registerGreatPeople;
