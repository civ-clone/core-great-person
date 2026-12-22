"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.greatPeopleBorn = exports.GreatPeopleBornRegistry = exports.GreatPeopleBorn = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * How many great people of each kind have been born to a player, keyed by the kind's type name: what thresholds are
 *  counted from. A player keeps their count whatever happens to the great people, or to the cities they came from.
 */
class GreatPeopleBorn extends DataObject_1.DataObject {
    constructor(player) {
        super();
        this._born = {};
        this._player = player;
        this.addKey('born', 'player');
    }
    /** Counts one more of `kind`. */
    add(kind) {
        var _a;
        this._born[kind] = ((_a = this._born[kind]) !== null && _a !== void 0 ? _a : 0) + 1;
    }
    /** How many of `kind` have been born: of every kind, with none given. */
    count(kind) {
        var _a;
        if (kind !== undefined) {
            return (_a = this._born[kind]) !== null && _a !== void 0 ? _a : 0;
        }
        return Object.values(this._born).reduce((total, count) => total + count, 0);
    }
    /** How many of each kind have been born, in the order of the kinds' names. */
    born() {
        return Object.fromEntries(Object.keys(this._born)
            .sort()
            .map((kind) => [kind, this._born[kind]]));
    }
    player() {
        return this._player;
    }
}
exports.GreatPeopleBorn = GreatPeopleBorn;
class GreatPeopleBornRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(GreatPeopleBorn);
        this._byPlayer = this.index((born) => born.player());
    }
    /** The player's count, if they have one yet: one with none born has none, so reading never makes one. */
    getByPlayer(player) {
        var _a;
        return (_a = this._byPlayer.get(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** How many great people of `kind` (of every kind, with none given) have been born to `player`. */
    count(player, kind) {
        var _a, _b;
        return (_b = (_a = this.getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.count(kind)) !== null && _b !== void 0 ? _b : 0;
    }
    /** How many of each kind have been born to `player`, by type name. */
    born(player) {
        var _a, _b;
        return (_b = (_a = this.getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.born()) !== null && _b !== void 0 ? _b : {};
    }
    /** The player's count, made the first time it is asked for: only to add to it, as one made is saved. */
    forPlayer(player) {
        const existing = this.getByPlayer(player);
        if (existing !== null) {
            return existing;
        }
        const born = new GreatPeopleBorn(player);
        this.register(born);
        return born;
    }
}
exports.GreatPeopleBornRegistry = GreatPeopleBornRegistry;
/** Each player's great people born, by kind, saved with the game. */
exports.greatPeopleBorn = (0, Extension_1.defineExtension)('core-great-person:born', {
    create: () => new GreatPeopleBornRegistry(),
    disposition: 'state',
});
exports.default = GreatPeopleBorn;
//# sourceMappingURL=GreatPeopleBorn.js.map