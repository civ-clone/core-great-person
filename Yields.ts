import { GreatProphet, GreatSpy } from './FurtherKinds';
import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from './Kinds';
import GreatPerson from './GreatPerson';
import Yield from '@civ-clone/core-yield/Yield';

/**
 * Points towards a great person, which a city earns as it does its other yields, and banks once a turn. Each kind has
 *  a class of its own, as a tag on one class would be lost when yields are copied: `greatPerson` is the kind it counts
 *  towards. A set's glue says what earns them, with plain city `Yield` rules.
 */
export class GreatPersonPoints extends Yield {
  /** The kind of great person these points count towards: none on this class, which is no kind's. */
  static readonly greatPerson: typeof GreatPerson | null = null;
}

export class GreatArtistPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson = GreatArtist;
}

export class GreatEngineerPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson = GreatEngineer;
}

/** A Great General's points come from battles, not from a city's yields, which bank none of them. */
export class GreatGeneralPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson = GreatGeneral;
}

export class GreatMerchantPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson = GreatMerchant;
}

export class GreatProphetPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson = GreatProphet;
}

export class GreatScientistPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson = GreatScientist;
}

export class GreatSpyPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson = GreatSpy;
}

/** The kind `PointsType` counts towards, or `null`. */
export const kindOfPoints = (
  PointsType: typeof Yield
): typeof GreatPerson | null =>
  Object.prototype.isPrototypeOf.call(GreatPersonPoints, PointsType) ||
  PointsType === GreatPersonPoints
    ? (PointsType as typeof GreatPersonPoints).greatPerson
    : null;
