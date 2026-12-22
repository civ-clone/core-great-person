import GreatPerson from '../GreatPerson';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * How many points `player`'s city needs for its next great person of `kind`. The first answer counts; with none, no
 *  great person is born. Civilization IV's style ignores the kind and counts every great person born to the player,
 *  Civilization V's counts each kind, or a group of kinds, apart (`civ4Threshold`, `civ5Threshold`).
 */
export declare class GreatPersonThreshold extends Rule<
  [player: Player, kind: typeof GreatPerson],
  number
> {}
export default GreatPersonThreshold;
