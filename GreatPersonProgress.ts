import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Points by kind, keyed by the kind's type name, as a save holds them. */
export type PointsByKind = { [kind: string]: number };

/** Points to a millionth, so sums of fractions (half a point a turn) don't drift from what they should come to. */
export const roundPoints = (value: number): number =>
  Math.round(value * 1e6) / 1e6;

/**
 * How far a city has got towards its next great people: its points of each kind (`points`), which a set's
 *  `GreatPersonPool` rules gather into progresses, and the points it banked last time it earned any (`banked`), for a
 *  client to show what it earns a turn without working out the city's yields again.
 */
export class GreatPersonProgress extends DataObject {
  private _banked: PointsByKind = {};
  private _bankedTurn: number | null = null;
  private _city: City;
  private _points: PointsByKind = {};

  constructor(city: City) {
    super();

    this._city = city;

    this.addKey('banked', 'bankedTurn', 'city', 'points');
  }

  /** Adds `value` points of `kind`. */
  add(kind: string, value: number): void {
    this._points[kind] = roundPoints((this._points[kind] ?? 0) + value);
  }

  /** What the city banked last time, by kind. */
  banked(): PointsByKind {
    return { ...this._banked };
  }

  /** The turn the city last banked its points in, saved, so a game loaded part way through a turn banks no twice. */
  bankedTurn(): number | null {
    return this._bankedTurn;
  }

  city(): City {
    return this._city;
  }

  /** The city's points, by kind, in the order of the kinds' names. */
  points(): PointsByKind {
    return Object.fromEntries(
      Object.keys(this._points)
        .sort()
        .map((kind): [string, number] => [kind, this._points[kind]])
    );
  }

  /** Sets what the city banked this time, by kind (nothing, for a turn it earned none), and the turn it was. */
  setBanked(banked: PointsByKind, turn: number | null = null): void {
    this._banked = { ...banked };
    this._bankedTurn = turn;
  }

  /** Sets the city's points of `kind` to `value`: a kind at none is forgotten. */
  setPoints(kind: string, value: number): void {
    if (roundPoints(value) <= 0) {
      delete this._points[kind];

      return;
    }

    this._points[kind] = roundPoints(value);
  }
}

export class GreatPersonProgressRegistry extends EntityRegistry<GreatPersonProgress> {
  // A progress's city never changes, so nothing needs re-filing.
  private _byCity = this.index(
    (progress: GreatPersonProgress): City => progress.city()
  );

  constructor() {
    super(GreatPersonProgress);
  }

  /** The city's progress, if it has one yet. */
  getByCity(city: City): GreatPersonProgress | null {
    return this._byCity.get(city)[0] ?? null;
  }

  /** The city's progress, made the first time it is asked for: only to add to it, as one made is saved. */
  forCity(city: City): GreatPersonProgress {
    const existing = this.getByCity(city);

    if (existing !== null) {
      return existing;
    }

    const progress = new GreatPersonProgress(city);

    this.register(progress);

    return progress;
  }

  /** Forgets the city's progress, as when the city is taken or destroyed. */
  forget(city: City): void {
    const progress = this.getByCity(city);

    if (progress !== null) {
      this.unregister(progress);
    }
  }
}

/** Each city's progress towards its next great people, saved with the game. */
export const greatPersonProgress = defineExtension(
  'core-great-person:progress',
  {
    create: () => new GreatPersonProgressRegistry(),
    disposition: 'state',
  }
);

export default GreatPersonProgress;
