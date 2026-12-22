"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.greatPersonKinds = exports.GreatPersonKindRegistry = void 0;
const ConstructorRegistry_1 = require("@civ-clone/core-registry/ConstructorRegistry");
const GreatPerson_1 = require("./GreatPerson");
const Extension_1 = require("@civ-clone/core-game/Extension");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** The kinds of great person a game has, which its saved points and counts name by type name. */
class GreatPersonKindRegistry extends ConstructorRegistry_1.default {
    constructor() {
        super(GreatPerson_1.default);
    }
    /** The kind named `name`, or `null` for one the game hasn't got. */
    named(name) {
        var _a;
        return ((_a = this.entries().find((Kind) => (0, DataObject_1.typeNameOf)(Kind) === name)) !== null && _a !== void 0 ? _a : null);
    }
}
exports.GreatPersonKindRegistry = GreatPersonKindRegistry;
/** The kinds of great person a game has: filled as it is set up, never saved. */
exports.greatPersonKinds = (0, Extension_1.defineExtension)('core-great-person:kinds', {
    create: () => new GreatPersonKindRegistry(),
    disposition: 'classes',
});
exports.default = GreatPersonKindRegistry;
//# sourceMappingURL=GreatPersonKinds.js.map