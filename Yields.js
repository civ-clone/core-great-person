"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.kindOfPoints = exports.GreatSpyPoints = exports.GreatScientistPoints = exports.GreatProphetPoints = exports.GreatMerchantPoints = exports.GreatGeneralPoints = exports.GreatEngineerPoints = exports.GreatArtistPoints = exports.GreatPersonPoints = void 0;
const FurtherKinds_1 = require("./FurtherKinds");
const Kinds_1 = require("./Kinds");
const Yield_1 = require("@civ-clone/core-yield/Yield");
/**
 * Points towards a great person, which a city earns as it does its other yields, and banks once a turn. Each kind has
 *  a class of its own, as a tag on one class would be lost when yields are copied: `greatPerson` is the kind it counts
 *  towards. A set's glue says what earns them, with plain city `Yield` rules.
 */
class GreatPersonPoints extends Yield_1.default {
}
exports.GreatPersonPoints = GreatPersonPoints;
/** The kind of great person these points count towards: none on this class, which is no kind's. */
GreatPersonPoints.greatPerson = null;
class GreatArtistPoints extends GreatPersonPoints {
}
exports.GreatArtistPoints = GreatArtistPoints;
GreatArtistPoints.greatPerson = Kinds_1.GreatArtist;
class GreatEngineerPoints extends GreatPersonPoints {
}
exports.GreatEngineerPoints = GreatEngineerPoints;
GreatEngineerPoints.greatPerson = Kinds_1.GreatEngineer;
/** A Great General's points come from battles, not from a city's yields, which bank none of them. */
class GreatGeneralPoints extends GreatPersonPoints {
}
exports.GreatGeneralPoints = GreatGeneralPoints;
GreatGeneralPoints.greatPerson = Kinds_1.GreatGeneral;
class GreatMerchantPoints extends GreatPersonPoints {
}
exports.GreatMerchantPoints = GreatMerchantPoints;
GreatMerchantPoints.greatPerson = Kinds_1.GreatMerchant;
class GreatProphetPoints extends GreatPersonPoints {
}
exports.GreatProphetPoints = GreatProphetPoints;
GreatProphetPoints.greatPerson = FurtherKinds_1.GreatProphet;
class GreatScientistPoints extends GreatPersonPoints {
}
exports.GreatScientistPoints = GreatScientistPoints;
GreatScientistPoints.greatPerson = Kinds_1.GreatScientist;
class GreatSpyPoints extends GreatPersonPoints {
}
exports.GreatSpyPoints = GreatSpyPoints;
GreatSpyPoints.greatPerson = FurtherKinds_1.GreatSpy;
/** The kind `PointsType` counts towards, or `null`. */
const kindOfPoints = (PointsType) => Object.prototype.isPrototypeOf.call(GreatPersonPoints, PointsType) ||
    PointsType === GreatPersonPoints
    ? PointsType.greatPerson
    : null;
exports.kindOfPoints = kindOfPoints;
//# sourceMappingURL=Yields.js.map