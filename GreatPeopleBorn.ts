import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { PointsByKind } from './GreatPersonProgress';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * How many great people of each kind have been born to a player, keyed by the kind's type name: what thresholds are
 *  counted from. A player keeps their count whatever happens to the great people, or to the cities they came from.
 */
export class GreatPeopleBorn extends DataObject {
  private _born: PointsByKind = {};
  private _player: Player;

  constructor(player: Player) {
    super();

    this._player = player;

    this.addKey('born', 'player');
  }

  /** Counts one more of `kind`. */
  add(kind: string): void {
    this._born[kind] = (this._born[kind] ?? 0) + 1;
  }

  /** How many of `kind` have been born: of every kind, with none given. */
  count(kind?: string): number {
    if (kind !== undefined) {
      return this._born[kind] ?? 0;
    }

    return Object.values(this._born).reduce(
      (total: number, count: number): number => total + count,
      0
    );
  }

  /** How many of each kind have been born, in the order of the kinds' names. */
  born(): PointsByKind {
    return Object.fromEntries(
      Object.keys(this._born)
        .sort()
        .map((kind): [string, number] => [kind, this._born[kind]])
    );
  }

  player(): Player {
    return this._player;
  }
}

export class GreatPeopleBornRegistry extends EntityRegistry<GreatPeopleBorn> {
  private _byPlayer = this.index(
    (born: GreatPeopleBorn): Player => born.player()
  );

  constructor() {
    super(GreatPeopleBorn);
  }

  /** The player's count, if they have one yet: one with none born has none, so reading never makes one. */
  getByPlayer(player: Player): GreatPeopleBorn | null {
    return this._byPlayer.get(player)[0] ?? null;
  }

  /** How many great people of `kind` (of every kind, with none given) have been born to `player`. */
  count(player: Player, kind?: string): number {
    return this.getByPlayer(player)?.count(kind) ?? 0;
  }

  /** How many of each kind have been born to `player`, by type name. */
  born(player: Player): PointsByKind {
    return this.getByPlayer(player)?.born() ?? {};
  }

  /** The player's count, made the first time it is asked for: only to add to it, as one made is saved. */
  forPlayer(player: Player): GreatPeopleBorn {
    const existing = this.getByPlayer(player);

    if (existing !== null) {
      return existing;
    }

    const born = new GreatPeopleBorn(player);

    this.register(born);

    return born;
  }
}

/** Each player's great people born, by kind, saved with the game. */
export const greatPeopleBorn = defineExtension('core-great-person:born', {
  create: () => new GreatPeopleBornRegistry(),
  disposition: 'state',
});

export default GreatPeopleBorn;
