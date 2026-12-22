import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';
import { roundPoints } from './GreatPersonProgress';

/** How many turns of a city's output are kept, without a set's own number: the last 8, for the Merchant (§6). */
export const HISTORY_TURNS = 8;

/**
 * What a city made of one yield (its trade, for a Great Merchant's trade mission) in each of its last turns, the
 *  latest last, and the turn it was last recorded in, saved so a game loaded part way through a turn's start records
 *  no city twice. Early in a game it has the turns there are.
 */
export class OutputHistory extends DataObject {
  private _city: City;
  private _turn: number | null = null;
  private _values: number[] = [];

  constructor(city: City) {
    super();

    this._city = city;

    this.addKey('city', 'turn', 'values');
  }

  city(): City {
    return this._city;
  }

  /** Adds `value` as `turn`'s, keeping the last `keep` turns: none, with none to keep. */
  record(
    value: number,
    turn: number | null,
    keep: number = HISTORY_TURNS
  ): void {
    // `slice(-0)` would keep everything: keeping none keeps none.
    this._values =
      keep > 0 ? [...this._values, roundPoints(value)].slice(-keep) : [];
    this._turn = turn;
  }

  /** The turn the city's output was last recorded in. */
  turn(): number | null {
    return this._turn;
  }

  /** What was recorded, a turn at a time, the latest last. */
  values(): number[] {
    return [...this._values];
  }

  /** What was recorded, all together. */
  total(): number {
    return roundPoints(
      this._values.reduce(
        (total: number, value: number): number => total + value,
        0
      )
    );
  }
}

export class OutputHistoryRegistry extends EntityRegistry<OutputHistory> {
  // A history's city never changes, so nothing needs re-filing.
  private _byCity = this.index(
    (history: OutputHistory): City => history.city()
  );

  constructor() {
    super(OutputHistory);
  }

  /** The city's history, if it has one yet: reading never makes one. */
  getByCity(city: City): OutputHistory | null {
    return this._byCity.get(city)[0] ?? null;
  }

  /** The city's history, made the first time it is asked for: only to record in it, as one made is saved. */
  forCity(city: City): OutputHistory {
    const existing = this.getByCity(city);

    if (existing !== null) {
      return existing;
    }

    const history = new OutputHistory(city);

    this.register(history);

    return history;
  }

  /** Forgets the city's history, as when the city is destroyed. */
  forget(city: City): void {
    const history = this.getByCity(city);

    if (history !== null) {
      this.unregister(history);
    }
  }
}

/** Each city's output over its last turns, saved with the game. */
export const outputHistory = defineExtension('core-great-person:history', {
  create: () => new OutputHistoryRegistry(),
  disposition: 'state',
});

export default OutputHistory;
