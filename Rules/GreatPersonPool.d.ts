import GreatPerson from '../GreatPerson';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * Which progress `player`'s points of `kind` fill, by its key: kinds with the same key fill one progress together. The
 *  first answer counts; with none, each kind fills its own. Civilization IV's style puts every kind in one, Civilization
 *  V's gives each its own (`civ4Pool`, `civ5Pool`).
 */
export declare class GreatPersonPool extends Rule<
  [player: Player, kind: typeof GreatPerson],
  string
> {}
export default GreatPersonPool;
