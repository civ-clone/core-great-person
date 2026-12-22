import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { PointsByKind } from './GreatPersonProgress';
/**
 * How many great people of each kind have been born to a player, keyed by the kind's type name: what thresholds are
 *  counted from. A player keeps their count whatever happens to the great people, or to the cities they came from.
 */
export declare class GreatPeopleBorn extends DataObject {
  private _born;
  private _player;
  constructor(player: Player);
  /** Counts one more of `kind`. */
  add(kind: string): void;
  /** How many of `kind` have been born: of every kind, with none given. */
  count(kind?: string): number;
  /** How many of each kind have been born, in the order of the kinds' names. */
  born(): PointsByKind;
  player(): Player;
}
export declare class GreatPeopleBornRegistry extends EntityRegistry<GreatPeopleBorn> {
  private _byPlayer;
  constructor();
  /** The player's count, if they have one yet: one with none born has none, so reading never makes one. */
  getByPlayer(player: Player): GreatPeopleBorn | null;
  /** How many great people of `kind` (of every kind, with none given) have been born to `player`. */
  count(player: Player, kind?: string): number;
  /** How many of each kind have been born to `player`, by type name. */
  born(player: Player): PointsByKind;
  /** The player's count, made the first time it is asked for: only to add to it, as one made is saved. */
  forPlayer(player: Player): GreatPeopleBorn;
}
/** Each player's great people born, by kind, saved with the game. */
export declare const greatPeopleBorn: import('@civ-clone/core-game/Extension').Extension<GreatPeopleBornRegistry>;
export default GreatPeopleBorn;
