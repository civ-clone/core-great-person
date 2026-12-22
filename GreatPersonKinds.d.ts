import ConstructorRegistry from '@civ-clone/core-registry/ConstructorRegistry';
import GreatPerson from './GreatPerson';
/** The kinds of great person a game has, which its saved points and counts name by type name. */
export declare class GreatPersonKindRegistry extends ConstructorRegistry<GreatPerson> {
  constructor();
  /** The kind named `name`, or `null` for one the game hasn't got. */
  named(name: string): typeof GreatPerson | null;
}
/** The kinds of great person a game has: filled as it is set up, never saved. */
export declare const greatPersonKinds: import('@civ-clone/core-game/Extension').Extension<GreatPersonKindRegistry>;
export default GreatPersonKindRegistry;
