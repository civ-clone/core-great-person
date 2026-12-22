"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.outputHistory = exports.OutputHistoryRegistry = exports.OutputHistory = exports.HISTORY_TURNS = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
const GreatPersonProgress_1 = require("./GreatPersonProgress");
/** How many turns of a city's output are kept, without a set's own number: the last 8, for the Merchant (§6). */
exports.HISTORY_TURNS = 8;
/**
 * What a city made of one yield (its trade, for a Great Merchant's trade mission) in each of its last turns, the
 *  latest last, and the turn it was last recorded in, saved so a game loaded part way through a turn's start records
 *  no city twice. Early in a game it has the turns there are.
 */
class OutputHistory extends DataObject_1.DataObject {
    constructor(city) {
        super();
        this._turn = null;
        this._values = [];
        this._city = city;
        this.addKey('city', 'turn', 'values');
    }
    city() {
        return this._city;
    }
    /** Adds `value` as `turn`'s, keeping the last `keep` turns: none, with none to keep. */
    record(value, turn, keep = exports.HISTORY_TURNS) {
        // `slice(-0)` would keep everything: keeping none keeps none.
        this._values =
            keep > 0 ? [...this._values, (0, GreatPersonProgress_1.roundPoints)(value)].slice(-keep) : [];
        this._turn = turn;
    }
    /** The turn the city's output was last recorded in. */
    turn() {
        return this._turn;
    }
    /** What was recorded, a turn at a time, the latest last. */
    values() {
        return [...this._values];
    }
    /** What was recorded, all together. */
    total() {
        return (0, GreatPersonProgress_1.roundPoints)(this._values.reduce((total, value) => total + value, 0));
    }
}
exports.OutputHistory = OutputHistory;
class OutputHistoryRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(OutputHistory);
        // A history's city never changes, so nothing needs re-filing.
        this._byCity = this.index((history) => history.city());
    }
    /** The city's history, if it has one yet: reading never makes one. */
    getByCity(city) {
        var _a;
        return (_a = this._byCity.get(city)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The city's history, made the first time it is asked for: only to record in it, as one made is saved. */
    forCity(city) {
        const existing = this.getByCity(city);
        if (existing !== null) {
            return existing;
        }
        const history = new OutputHistory(city);
        this.register(history);
        return history;
    }
    /** Forgets the city's history, as when the city is destroyed. */
    forget(city) {
        const history = this.getByCity(city);
        if (history !== null) {
            this.unregister(history);
        }
    }
}
exports.OutputHistoryRegistry = OutputHistoryRegistry;
/** Each city's output over its last turns, saved with the game. */
exports.outputHistory = (0, Extension_1.defineExtension)('core-great-person:history', {
    create: () => new OutputHistoryRegistry(),
    disposition: 'state',
});
exports.default = OutputHistory;
//# sourceMappingURL=OutputHistory.js.map