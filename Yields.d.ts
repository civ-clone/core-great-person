import GreatPerson from './GreatPerson';
import Yield from '@civ-clone/core-yield/Yield';
/**
 * Points towards a great person, which a city earns as it does its other yields, and banks once a turn. Each kind has
 *  a class of its own, as a tag on one class would be lost when yields are copied: `greatPerson` is the kind it counts
 *  towards. A set's glue says what earns them, with plain city `Yield` rules.
 */
export declare class GreatPersonPoints extends Yield {
  /** The kind of great person these points count towards: none on this class, which is no kind's. */
  static readonly greatPerson: typeof GreatPerson | null;
}
export declare class GreatArtistPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson;
}
export declare class GreatEngineerPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson;
}
/** A Great General's points come from battles, not from a city's yields, which bank none of them. */
export declare class GreatGeneralPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson;
}
export declare class GreatMerchantPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson;
}
export declare class GreatProphetPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson;
}
export declare class GreatScientistPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson;
}
export declare class GreatSpyPoints extends GreatPersonPoints {
  static readonly greatPerson: typeof GreatPerson;
}
/** The kind `PointsType` counts towards, or `null`. */
export declare const kindOfPoints: (
  PointsType: typeof Yield
) => typeof GreatPerson | null;
