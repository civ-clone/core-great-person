import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/** How many turns of a city's output are kept, without a set's own number: the last 8, for the Merchant (§6). */
export declare const HISTORY_TURNS = 8;
/**
 * What a city made of one yield (its trade, for a Great Merchant's trade mission) in each of its last turns, the
 *  latest last, and the turn it was last recorded in, saved so a game loaded part way through a turn's start records
 *  no city twice. Early in a game it has the turns there are.
 */
export declare class OutputHistory extends DataObject {
  private _city;
  private _turn;
  private _values;
  constructor(city: City);
  city(): City;
  /** Adds `value` as `turn`'s, keeping the last `keep` turns: none, with none to keep. */
  record(value: number, turn: number | null, keep?: number): void;
  /** The turn the city's output was last recorded in. */
  turn(): number | null;
  /** What was recorded, a turn at a time, the latest last. */
  values(): number[];
  /** What was recorded, all together. */
  total(): number;
}
export declare class OutputHistoryRegistry extends EntityRegistry<OutputHistory> {
  private _byCity;
  constructor();
  /** The city's history, if it has one yet: reading never makes one. */
  getByCity(city: City): OutputHistory | null;
  /** The city's history, made the first time it is asked for: only to record in it, as one made is saved. */
  forCity(city: City): OutputHistory;
  /** Forgets the city's history, as when the city is destroyed. */
  forget(city: City): void;
}
/** Each city's output over its last turns, saved with the game. */
export declare const outputHistory: import('@civ-clone/core-game/Extension').Extension<OutputHistoryRegistry>;
export default OutputHistory;
