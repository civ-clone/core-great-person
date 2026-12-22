import {
  GreatMerchantPoints,
  GreatPersonPoints,
  GreatScientistPoints,
} from '../../Yields';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import { Land } from '@civ-clone/core-terrain/Types';
import Player from '@civ-clone/core-player/Player';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Unit from '@civ-clone/core-unit/Unit';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import World from '@civ-clone/core-world/World';
import Yield from '@civ-clone/core-yield/Yield';
import registerGreatPeople, { GreatPeopleOptions } from '../../greatPeople';

export class Plains extends Land {}

class PlainsGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Plains());
  }
}

/** A set's base yield, as its own pass processes it. */
export class Food extends Yield {}

/** A set's trade, with corruption a kind of it that takes some away. */
export class Trade extends Yield {}
export class Corruption extends Trade {}

/** What a test city earns a turn, by points class. */
export type Earning = [typeof GreatPersonPoints, number][];

/**
 * A game with great people and one city of one player, earning `earning` a turn (a Scientist's and a Merchant's points
 *  by default), and in civil disorder while `disorder.on` is. `setRules` registers rules ahead of the package's own, as
 *  a set's glue does. `options` are `registerGreatPeople`'s; `trade.value` is the city's trade each turn, less 1 for
 *  corruption.
 */
export const setUp = async (
  setRules: (game: Game) => void = (): void => {},
  earning: Earning = [
    [GreatScientistPoints, 6],
    [GreatMerchantPoints, 4],
  ],
  options: GreatPeopleOptions = {}
) => {
  const game = new Game(),
    disorder = { on: false },
    trade = { value: 5 },
    workedOut = { count: 0 };

  // The set's own: a unit made is in the game's units, as a set's `Created` rules have it.
  game.rules.register(
    new UnitCreated(new Effect((unit: Unit): void => game.units.register(unit)))
  );
  setRules(game);
  registerGreatPeople(game, options);
  game.rules.register(
    new CityYield(
      'test:city/yield/trade',
      new Effect((): Yield[] => [new Trade(trade.value), new Corruption(-1)])
    ),
    new CityYield(
      'test:city/yield/great-person-points',
      new Effect((): Yield[] => {
        workedOut.count++;

        return earning.map(([Points, value]) => new Points(value));
      })
    ),
    new CivilDisorder(new Effect((): boolean => disorder.on))
  );

  const world = await new World(
      new PlainsGenerator(8, 8),
      game.rules,
      game.landMasses
    ).build(),
    player = new Player(game.rules),
    city = new City(player, world.get(3, 3), 'City', game.rules),
    // The set's pass at the player's turn start: its yields worked out once, and each base total processed.
    turn = (): void => {
      game.turn.increment();

      const cityYields = city.yields();

      [new Food(2), new Food(1)].forEach((total) =>
        game.rules.process(ProcessYield, total, city, cityYields)
      );
    };

  game.cities.register(city);

  return { city, disorder, game, player, trade, turn, workedOut, world };
};

export default setUp;
