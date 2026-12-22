"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GreatPersonThreshold = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * How many points `player`'s city needs for its next great person of `kind`. The first answer counts; with none, no
 *  great person is born. Civilization IV's style ignores the kind and counts every great person born to the player,
 *  Civilization V's counts each kind, or a group of kinds, apart (`civ4Threshold`, `civ5Threshold`).
 */
class GreatPersonThreshold extends Rule_1.default {
}
exports.GreatPersonThreshold = GreatPersonThreshold;
exports.default = GreatPersonThreshold;
//# sourceMappingURL=GreatPersonThreshold.js.map