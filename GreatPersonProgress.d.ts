import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/** Points by kind, keyed by the kind's type name, as a save holds them. */
export type PointsByKind = {
  [kind: string]: number;
};
/** Points to a millionth, so sums of fractions (half a point a turn) don't drift from what they should come to. */
export declare const roundPoints: (value: number) => number;
/**
 * How far a city has got towards its next great people: its points of each kind (`points`), which a set's
 *  `GreatPersonPool` rules gather into progresses, and the points it banked last time it earned any (`banked`), for a
 *  client to show what it earns a turn without working out the city's yields again.
 */
export declare class GreatPersonProgress extends DataObject {
  private _banked;
  private _bankedTurn;
  private _city;
  private _points;
  constructor(city: City);
  /** Adds `value` points of `kind`. */
  add(kind: string, value: number): void;
  /** What the city banked last time, by kind. */
  banked(): PointsByKind;
  /** The turn the city last banked its points in, saved, so a game loaded part way through a turn banks no twice. */
  bankedTurn(): number | null;
  city(): City;
  /** The city's points, by kind, in the order of the kinds' names. */
  points(): PointsByKind;
  /** Sets what the city banked this time, by kind (nothing, for a turn it earned none), and the turn it was. */
  setBanked(banked: PointsByKind, turn?: number | null): void;
  /** Sets the city's points of `kind` to `value`: a kind at none is forgotten. */
  setPoints(kind: string, value: number): void;
}
export declare class GreatPersonProgressRegistry extends EntityRegistry<GreatPersonProgress> {
  private _byCity;
  constructor();
  /** The city's progress, if it has one yet. */
  getByCity(city: City): GreatPersonProgress | null;
  /** The city's progress, made the first time it is asked for: only to add to it, as one made is saved. */
  forCity(city: City): GreatPersonProgress;
  /** Forgets the city's progress, as when the city is taken or destroyed. */
  forget(city: City): void;
}
/** Each city's progress towards its next great people, saved with the game. */
export declare const greatPersonProgress: import('@civ-clone/core-game/Extension').Extension<GreatPersonProgressRegistry>;
export default GreatPersonProgress;
