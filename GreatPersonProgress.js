"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.greatPersonProgress = exports.GreatPersonProgressRegistry = exports.GreatPersonProgress = exports.roundPoints = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Points to a millionth, so sums of fractions (half a point a turn) don't drift from what they should come to. */
const roundPoints = (value) => Math.round(value * 1e6) / 1e6;
exports.roundPoints = roundPoints;
/**
 * How far a city has got towards its next great people: its points of each kind (`points`), which a set's
 *  `GreatPersonPool` rules gather into progresses, and the points it banked last time it earned any (`banked`), for a
 *  client to show what it earns a turn without working out the city's yields again.
 */
class GreatPersonProgress extends DataObject_1.DataObject {
    constructor(city) {
        super();
        this._banked = {};
        this._bankedTurn = null;
        this._points = {};
        this._city = city;
        this.addKey('banked', 'bankedTurn', 'city', 'points');
    }
    /** Adds `value` points of `kind`. */
    add(kind, value) {
        var _a;
        this._points[kind] = (0, exports.roundPoints)(((_a = this._points[kind]) !== null && _a !== void 0 ? _a : 0) + value);
    }
    /** What the city banked last time, by kind. */
    banked() {
        return { ...this._banked };
    }
    /** The turn the city last banked its points in, saved, so a game loaded part way through a turn banks no twice. */
    bankedTurn() {
        return this._bankedTurn;
    }
    city() {
        return this._city;
    }
    /** The city's points, by kind, in the order of the kinds' names. */
    points() {
        return Object.fromEntries(Object.keys(this._points)
            .sort()
            .map((kind) => [kind, this._points[kind]]));
    }
    /** Sets what the city banked this time, by kind (nothing, for a turn it earned none), and the turn it was. */
    setBanked(banked, turn = null) {
        this._banked = { ...banked };
        this._bankedTurn = turn;
    }
    /** Sets the city's points of `kind` to `value`: a kind at none is forgotten. */
    setPoints(kind, value) {
        if ((0, exports.roundPoints)(value) <= 0) {
            delete this._points[kind];
            return;
        }
        this._points[kind] = (0, exports.roundPoints)(value);
    }
}
exports.GreatPersonProgress = GreatPersonProgress;
class GreatPersonProgressRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(GreatPersonProgress);
        // A progress's city never changes, so nothing needs re-filing.
        this._byCity = this.index((progress) => progress.city());
    }
    /** The city's progress, if it has one yet. */
    getByCity(city) {
        var _a;
        return (_a = this._byCity.get(city)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The city's progress, made the first time it is asked for: only to add to it, as one made is saved. */
    forCity(city) {
        const existing = this.getByCity(city);
        if (existing !== null) {
            return existing;
        }
        const progress = new GreatPersonProgress(city);
        this.register(progress);
        return progress;
    }
    /** Forgets the city's progress, as when the city is taken or destroyed. */
    forget(city) {
        const progress = this.getByCity(city);
        if (progress !== null) {
            this.unregister(progress);
        }
    }
}
exports.GreatPersonProgressRegistry = GreatPersonProgressRegistry;
/** Each city's progress towards its next great people, saved with the game. */
exports.greatPersonProgress = (0, Extension_1.defineExtension)('core-great-person:progress', {
    create: () => new GreatPersonProgressRegistry(),
    disposition: 'state',
});
exports.default = GreatPersonProgress;
//# sourceMappingURL=GreatPersonProgress.js.map