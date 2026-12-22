import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { PointsByKind } from './GreatPersonProgress';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * The great people who have joined a city for good, how many of each kind, keyed by the kind's type name. They are
 *  no units: what each adds is the glue's, through a plain city `Yield` rule. The record stays with the city, so a
 *  city that changes hands keeps them for its new player, and goes when the city is destroyed.
 */
export class JoinedGreatPeople extends DataObject {
  private _city: City;
  private _joined: PointsByKind = {};

  constructor(city: City) {
    super();

    this._city = city;

    this.addKey('city', 'joined');
  }

  /** One more of `kind` has joined. */
  add(kind: string): void {
    this._joined[kind] = (this._joined[kind] ?? 0) + 1;
  }

  city(): City {
    return this._city;
  }

  /** How many of `kind` have joined: of every kind, with none given. */
  count(kind?: string): number {
    if (kind !== undefined) {
      return this._joined[kind] ?? 0;
    }

    return Object.values(this._joined).reduce(
      (total: number, count: number): number => total + count,
      0
    );
  }

  /** How many of each kind have joined, in the order of the kinds' names. */
  joined(): PointsByKind {
    return Object.fromEntries(
      Object.keys(this._joined)
        .sort()
        .map((kind): [string, number] => [kind, this._joined[kind]])
    );
  }
}

export class JoinedGreatPeopleRegistry extends EntityRegistry<JoinedGreatPeople> {
  // A record's city never changes, so nothing needs re-filing.
  private _byCity = this.index(
    (joined: JoinedGreatPeople): City => joined.city()
  );

  constructor() {
    super(JoinedGreatPeople);
  }

  /** The city's record, if anyone has joined it: reading never makes one. */
  getByCity(city: City): JoinedGreatPeople | null {
    return this._byCity.get(city)[0] ?? null;
  }

  /** How many of `kind` (of every kind, with none given) have joined `city`. */
  count(city: City, kind?: string): number {
    return this.getByCity(city)?.count(kind) ?? 0;
  }

  /** How many of each kind have joined `city`, by type name. */
  joined(city: City): PointsByKind {
    return this.getByCity(city)?.joined() ?? {};
  }

  /** The city's record, made the first time it is asked for: only to add to it, as one made is saved. */
  forCity(city: City): JoinedGreatPeople {
    const existing = this.getByCity(city);

    if (existing !== null) {
      return existing;
    }

    const joined = new JoinedGreatPeople(city);

    this.register(joined);

    return joined;
  }

  /** Forgets the city's record, as when the city is destroyed. */
  forget(city: City): void {
    const joined = this.getByCity(city);

    if (joined !== null) {
      this.unregister(joined);
    }
  }
}

/** Each city's joined great people, saved with the game. */
export const joinedGreatPeople = defineExtension('core-great-person:joined', {
  create: () => new JoinedGreatPeopleRegistry(),
  disposition: 'state',
});

export default JoinedGreatPeople;
