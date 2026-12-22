"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GreatPersonKind = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Which kind of great person `city` has, once one of its progresses is full, from that progress's `tallies`. The first
 *  answer that is a kind counts; with none, the kind with the most points. Civilization IV's style draws one weighted
 *  by the tallies, Civilization V's has the progress's only kind (`civ4Kind`, `civ5Kind`).
 */
class GreatPersonKind extends Rule_1.default {
}
exports.GreatPersonKind = GreatPersonKind;
exports.default = GreatPersonKind;
//# sourceMappingURL=GreatPersonKind.js.map