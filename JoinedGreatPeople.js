"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.joinedGreatPeople = exports.JoinedGreatPeopleRegistry = exports.JoinedGreatPeople = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * The great people who have joined a city for good, how many of each kind, keyed by the kind's type name. They are
 *  no units: what each adds is the glue's, through a plain city `Yield` rule. The record stays with the city, so a
 *  city that changes hands keeps them for its new player, and goes when the city is destroyed.
 */
class JoinedGreatPeople extends DataObject_1.DataObject {
    constructor(city) {
        super();
        this._joined = {};
        this._city = city;
        this.addKey('city', 'joined');
    }
    /** One more of `kind` has joined. */
    add(kind) {
        var _a;
        this._joined[kind] = ((_a = this._joined[kind]) !== null && _a !== void 0 ? _a : 0) + 1;
    }
    city() {
        return this._city;
    }
    /** How many of `kind` have joined: of every kind, with none given. */
    count(kind) {
        var _a;
        if (kind !== undefined) {
            return (_a = this._joined[kind]) !== null && _a !== void 0 ? _a : 0;
        }
        return Object.values(this._joined).reduce((total, count) => total + count, 0);
    }
    /** How many of each kind have joined, in the order of the kinds' names. */
    joined() {
        return Object.fromEntries(Object.keys(this._joined)
            .sort()
            .map((kind) => [kind, this._joined[kind]]));
    }
}
exports.JoinedGreatPeople = JoinedGreatPeople;
class JoinedGreatPeopleRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(JoinedGreatPeople);
        // A record's city never changes, so nothing needs re-filing.
        this._byCity = this.index((joined) => joined.city());
    }
    /** The city's record, if anyone has joined it: reading never makes one. */
    getByCity(city) {
        var _a;
        return (_a = this._byCity.get(city)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** How many of `kind` (of every kind, with none given) have joined `city`. */
    count(city, kind) {
        var _a, _b;
        return (_b = (_a = this.getByCity(city)) === null || _a === void 0 ? void 0 : _a.count(kind)) !== null && _b !== void 0 ? _b : 0;
    }
    /** How many of each kind have joined `city`, by type name. */
    joined(city) {
        var _a, _b;
        return (_b = (_a = this.getByCity(city)) === null || _a === void 0 ? void 0 : _a.joined()) !== null && _b !== void 0 ? _b : {};
    }
    /** The city's record, made the first time it is asked for: only to add to it, as one made is saved. */
    forCity(city) {
        const existing = this.getByCity(city);
        if (existing !== null) {
            return existing;
        }
        const joined = new JoinedGreatPeople(city);
        this.register(joined);
        return joined;
    }
    /** Forgets the city's record, as when the city is destroyed. */
    forget(city) {
        const joined = this.getByCity(city);
        if (joined !== null) {
            this.unregister(joined);
        }
    }
}
exports.JoinedGreatPeopleRegistry = JoinedGreatPeopleRegistry;
/** Each city's joined great people, saved with the game. */
exports.joinedGreatPeople = (0, Extension_1.defineExtension)('core-great-person:joined', {
    create: () => new JoinedGreatPeopleRegistry(),
    disposition: 'state',
});
exports.default = JoinedGreatPeople;
//# sourceMappingURL=JoinedGreatPeople.js.map