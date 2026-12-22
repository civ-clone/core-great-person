import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { PointsByKind } from './GreatPersonProgress';
/**
 * The great people who have joined a city for good, how many of each kind, keyed by the kind's type name. They are
 *  no units: what each adds is the glue's, through a plain city `Yield` rule. The record stays with the city, so a
 *  city that changes hands keeps them for its new player, and goes when the city is destroyed.
 */
export declare class JoinedGreatPeople extends DataObject {
  private _city;
  private _joined;
  constructor(city: City);
  /** One more of `kind` has joined. */
  add(kind: string): void;
  city(): City;
  /** How many of `kind` have joined: of every kind, with none given. */
  count(kind?: string): number;
  /** How many of each kind have joined, in the order of the kinds' names. */
  joined(): PointsByKind;
}
export declare class JoinedGreatPeopleRegistry extends EntityRegistry<JoinedGreatPeople> {
  private _byCity;
  constructor();
  /** The city's record, if anyone has joined it: reading never makes one. */
  getByCity(city: City): JoinedGreatPeople | null;
  /** How many of `kind` (of every kind, with none given) have joined `city`. */
  count(city: City, kind?: string): number;
  /** How many of each kind have joined `city`, by type name. */
  joined(city: City): PointsByKind;
  /** The city's record, made the first time it is asked for: only to add to it, as one made is saved. */
  forCity(city: City): JoinedGreatPeople;
  /** Forgets the city's record, as when the city is destroyed. */
  forget(city: City): void;
}
/** Each city's joined great people, saved with the game. */
export declare const joinedGreatPeople: import('@civ-clone/core-game/Extension').Extension<JoinedGreatPeopleRegistry>;
export default JoinedGreatPeople;
