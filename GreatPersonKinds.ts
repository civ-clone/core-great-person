import ConstructorRegistry from '@civ-clone/core-registry/ConstructorRegistry';
import GreatPerson from './GreatPerson';
import { defineExtension } from '@civ-clone/core-game/Extension';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** The kinds of great person a game has, which its saved points and counts name by type name. */
export class GreatPersonKindRegistry extends ConstructorRegistry<GreatPerson> {
  constructor() {
    super(GreatPerson);
  }

  /** The kind named `name`, or `null` for one the game hasn't got. */
  named(name: string): typeof GreatPerson | null {
    return (
      (this.entries().find((Kind): boolean => typeNameOf(Kind) === name) as
        | typeof GreatPerson
        | undefined) ?? null
    );
  }
}

/** The kinds of great person a game has: filled as it is set up, never saved. */
export const greatPersonKinds = defineExtension('core-great-person:kinds', {
  create: () => new GreatPersonKindRegistry(),
  disposition: 'classes',
});

export default GreatPersonKindRegistry;
