"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civ5Style = exports.civ5Kind = exports.civ5Pool = exports.civ5Threshold = exports.civ4Style = exports.civ4Kind = exports.drawWeighted = exports.civ4Pool = exports.civ4Threshold = exports.civ4ThresholdAfter = exports.isApart = exports.isKindOf = void 0;
const Kinds_1 = require("./Kinds");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatPersonKind_1 = require("./Rules/GreatPersonKind");
const GreatPersonPool_1 = require("./Rules/GreatPersonPool");
const GreatPersonThreshold_1 = require("./Rules/GreatPersonThreshold");
const GreatPeopleBorn_1 = require("./GreatPeopleBorn");
const GreatPersonKinds_1 = require("./GreatPersonKinds");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** Whether `Kind` is `Other`, or a kind of it. */
const isKindOf = (Kind, Other) => Kind === Other || Object.prototype.isPrototypeOf.call(Other, Kind);
exports.isKindOf = isKindOf;
/** Whether `Kind` is one of `apart`, or a kind of one. */
const isApart = (Kind, apart) => apart.some((Apart) => (0, exports.isKindOf)(Kind, Apart));
exports.isApart = isApart;
/**
 * Civilization IV's threshold, after `born` great people: 100, 200 … up to 1000, then 200 more each. The numbers are
 *  the options'.
 *
 * In the original it goes on rising: with `every`, each of the first `every` less one adds `step`, each of the next
 *  `every` adds twice that, the next three times and so on, and `until` and `after` say nothing. Its own numbers are 100
 *  more every 10.
 */
const civ4ThresholdAfter = (born, { first = 100, step = 100, until = 1000, after = 200, every = Infinity } = {}) => {
    if (Number.isFinite(every)) {
        // What's added by the 1st, 2nd … born.
        return Array.from({ length: born }, (_, index) => index + 1).reduce((total, count) => total + step * (Math.floor(count / every) + 1), first);
    }
    const rising = Math.floor((until - first) / step) + 1;
    return born < rising
        ? first + step * born
        : until + after * (born - rising + 1);
};
exports.civ4ThresholdAfter = civ4ThresholdAfter;
/**
 * Civilization IV's threshold: one count for each player, of every great person born to them but those kept apart
 *  (`civ4ThresholdAfter`). The kind asked about makes no difference, but for one kept apart, which this doesn't answer.
 */
const civ4Threshold = (game, { prefix = 'core-great-person', apart = [Kinds_1.GreatGeneral] } = {}, numbers = {}) => [
    new GreatPersonThreshold_1.default(`${prefix}:great-person/threshold/civ4`, new Criterion_1.default((player, Kind) => !(0, exports.isApart)(Kind, apart)), new Effect_1.default((player) => {
        const known = game.extension(GreatPersonKinds_1.greatPersonKinds), counted = Object.entries(game.extension(GreatPeopleBorn_1.greatPeopleBorn).born(player))
            .filter(([name]) => {
            const Kind = known.named(name);
            return Kind === null || !(0, exports.isApart)(Kind, apart);
        })
            .reduce((total, [, count]) => total + count, 0);
        return (0, exports.civ4ThresholdAfter)(counted, numbers);
    })),
];
exports.civ4Threshold = civ4Threshold;
/** Civilization IV's pool: every kind but those kept apart fills one progress, `great-people`. */
const civ4Pool = ({ prefix = 'core-great-person', apart = [Kinds_1.GreatGeneral], } = {}) => [
    new GreatPersonPool_1.default(`${prefix}:great-person/pool/civ4`, new Criterion_1.default((player, Kind) => !(0, exports.isApart)(Kind, apart)), new Effect_1.default(() => 'great-people')),
];
exports.civ4Pool = civ4Pool;
/**
 * Draws one of `tallies`' kinds weighted by its points, with `random`, a number from 0 up to 1. Kinds with no points
 *  are never drawn.
 */
const drawWeighted = (tallies, random) => {
    const weighted = tallies.filter(([, value]) => value > 0), total = weighted.reduce((sum, [, value]) => sum + value, 0);
    if (total <= 0) {
        return null;
    }
    let left = random * total;
    for (const [Kind, value] of weighted) {
        left -= value;
        if (left < 0) {
            return Kind;
        }
    }
    return weighted[weighted.length - 1][0];
};
exports.drawWeighted = drawWeighted;
/** Civilization IV's kind: drawn from the full progress's tallies, weighted by kind, with the game's seeded numbers. */
const civ4Kind = (game, { prefix = 'core-great-person' } = {}) => [
    new GreatPersonKind_1.default(`${prefix}:great-person/kind/civ4`, new Effect_1.default((city, tallies) => {
        var _a, _b;
        // One draw only where there's a choice, so a progress of one kind takes nothing from the stream.
        return tallies.filter(([, value]) => value > 0).length > 1
            ? (0, exports.drawWeighted)(tallies, game.rng())
            : (_b = (_a = tallies.find(([, value]) => value > 0)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : null;
    })),
];
exports.civ4Kind = civ4Kind;
/** Civilization IV's style: `civ4Threshold`, `civ4Pool` and `civ4Kind`. */
const civ4Style = (game, options = {}, numbers = {}) => [
    ...(0, exports.civ4Threshold)(game, options, numbers),
    ...(0, exports.civ4Pool)(options),
    ...(0, exports.civ4Kind)(game, options),
];
exports.civ4Style = civ4Style;
/**
 * Civilization V's threshold: `first` + `step` × the great people born to the player of the kind asked about, or of
 *  any kind in its group (100 + 100 × born).
 */
const civ5Threshold = (game, { prefix = 'core-great-person', apart = [Kinds_1.GreatGeneral], groups = [[Kinds_1.GreatScientist, Kinds_1.GreatEngineer, Kinds_1.GreatMerchant]], first = 100, step = 100, } = {}) => [
    new GreatPersonThreshold_1.default(`${prefix}:great-person/threshold/civ5`, new Criterion_1.default((player, Kind) => !(0, exports.isApart)(Kind, apart)), new Effect_1.default((player, Kind) => {
        var _a;
        const known = game.extension(GreatPersonKinds_1.greatPersonKinds), group = (_a = groups.find((members) => members.some((Member) => (0, exports.isKindOf)(Kind, Member)))) !== null && _a !== void 0 ? _a : [Kind];
        // Each kind born counts towards the group it is a kind of a member of.
        return (first +
            step *
                Object.entries(game.extension(GreatPeopleBorn_1.greatPeopleBorn).born(player))
                    .filter(([name]) => {
                    const Born = known.named(name);
                    return (Born !== null &&
                        group.some((Member) => (0, exports.isKindOf)(Born, Member)));
                })
                    .reduce((total, [, count]) => total + count, 0));
    })),
];
exports.civ5Threshold = civ5Threshold;
/** Civilization V's pool: each kind fills its own progress, by its type name. */
const civ5Pool = ({ prefix = 'core-great-person', } = {}) => [
    new GreatPersonPool_1.default(`${prefix}:great-person/pool/civ5`, new Effect_1.default((player, Kind) => (0, DataObject_1.typeNameOf)(Kind))),
];
exports.civ5Pool = civ5Pool;
/** Civilization V's kind: the full progress's own, the kind with points in it. */
const civ5Kind = ({ prefix = 'core-great-person', } = {}) => [
    new GreatPersonKind_1.default(`${prefix}:great-person/kind/civ5`, new Effect_1.default((city, tallies) => { var _a, _b; return (_b = (_a = tallies.find(([, value]) => value > 0)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : null; })),
];
exports.civ5Kind = civ5Kind;
/** Civilization V's style: `civ5Threshold`, `civ5Pool` and `civ5Kind`. */
const civ5Style = (game, options = {}) => [
    ...(0, exports.civ5Threshold)(game, options),
    ...(0, exports.civ5Pool)(options),
    ...(0, exports.civ5Kind)(options),
];
exports.civ5Style = civ5Style;
//# sourceMappingURL=styles.js.map