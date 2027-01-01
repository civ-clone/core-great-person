"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerGreatPeople = exports.joinedTo = exports.addJoined = exports.historyOf = exports.recordOutput = exports.recordedIn = exports.bankGreatPersonPoints = exports.bankedIn = exports.checkForGreatPerson = exports.pointsIn = exports.kindFrom = exports.progressesOf = exports.thresholdOf = exports.poolOf = exports.furtherPoints = exports.furtherKinds = exports.points = exports.kinds = void 0;
const FurtherKinds_1 = require("./FurtherKinds");
const Kinds_1 = require("./Kinds");
const Yields_1 = require("./Yields");
const GreatPersonKind_1 = require("./Rules/GreatPersonKind");
const GreatPersonProgress_1 = require("./GreatPersonProgress");
const GreatPeopleBorn_1 = require("./GreatPeopleBorn");
const JoinedGreatPeople_1 = require("./JoinedGreatPeople");
const OutputHistory_1 = require("./OutputHistory");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const CivilDisorder_1 = require("@civ-clone/core-city-happiness/Rules/CivilDisorder");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatPerson_1 = require("./GreatPerson");
const GreatPersonBorn_1 = require("./Rules/GreatPersonBorn");
const GreatPersonPool_1 = require("./Rules/GreatPersonPool");
const GreatPersonThreshold_1 = require("./Rules/GreatPersonThreshold");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const GreatPersonKinds_1 = require("./GreatPersonKinds");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** The kinds of great person a game has unless it says otherwise, in the order of their names: not `furtherKinds`. */
exports.kinds = [
    Kinds_1.GreatArtist,
    Kinds_1.GreatEngineer,
    Kinds_1.GreatGeneral,
    Kinds_1.GreatMerchant,
    Kinds_1.GreatScientist,
];
/** The points of each of `kinds`, in the same order. */
exports.points = [
    Yields_1.GreatArtistPoints,
    Yields_1.GreatEngineerPoints,
    Yields_1.GreatGeneralPoints,
    Yields_1.GreatMerchantPoints,
    Yields_1.GreatScientistPoints,
];
/** The kinds that only a game that has a use for them has: it gives them among its `kinds`. */
exports.furtherKinds = [FurtherKinds_1.GreatProphet, FurtherKinds_1.GreatSpy];
/** The points of each of `furtherKinds`, in the same order. */
exports.furtherPoints = [
    Yields_1.GreatProphetPoints,
    Yields_1.GreatSpyPoints,
];
/** The progress `player`'s points of `Kind` fill: the first `GreatPersonPool` answer, or the kind's own. */
const poolOf = (player, Kind, game) => {
    var _a;
    return (_a = game.rules
        .process(GreatPersonPool_1.default, player, Kind)
        .find((pool) => typeof pool === 'string')) !== null && _a !== void 0 ? _a : (0, DataObject_1.typeNameOf)(Kind);
};
exports.poolOf = poolOf;
/**
 * How many points `player` needs for their next great person of `Kind`: the first `GreatPersonThreshold` answer that
 *  is a number above nought, or `Infinity`, so no great person is born where no rule says.
 */
const thresholdOf = (player, Kind, game) => {
    var _a;
    return (_a = game.rules
        .process(GreatPersonThreshold_1.default, player, Kind)
        .find((threshold) => typeof threshold === 'number' && threshold > 0)) !== null && _a !== void 0 ? _a : Infinity;
};
exports.thresholdOf = thresholdOf;
/**
 * `city`'s progresses, in the order of their keys: its points of each kind the game has, gathered by `poolOf`, each
 *  with the threshold of the kind it has most points of (any kind's, for a style whose threshold ignores the kind).
 */
const progressesOf = (city, game) => {
    const progress = game.extension(GreatPersonProgress_1.greatPersonProgress).getByCity(city);
    if (progress === null) {
        return [];
    }
    const known = game.extension(GreatPersonKinds_1.greatPersonKinds), pools = new Map();
    Object.entries(progress.points()).forEach(([name, value]) => {
        var _a;
        const Kind = known.named(name);
        if (Kind === null || value <= 0) {
            return;
        }
        const pool = (0, exports.poolOf)(city.player(), Kind, game);
        pools.set(pool, [...((_a = pools.get(pool)) !== null && _a !== void 0 ? _a : []), [Kind, value]]);
    });
    return [...pools.keys()].sort().map((pool) => {
        const tallies = pools.get(pool), [[Most]] = [...tallies].sort(([, a], [, b]) => b - a);
        return {
            pool,
            tallies,
            points: tallies.reduce((total, [, value]) => total + value, 0),
            threshold: (0, exports.thresholdOf)(city.player(), Most, game),
        };
    });
};
exports.progressesOf = progressesOf;
/** The kind `city` has from a full progress's `tallies`: the first `GreatPersonKind` answer, else the most points'. */
const kindFrom = (city, tallies, game) => {
    const chosen = game.rules
        .process(GreatPersonKind_1.default, city, tallies)
        .find((Kind) => typeof Kind === 'function' &&
        Object.prototype.isPrototypeOf.call(GreatPerson_1.default, Kind));
    if (chosen !== undefined) {
        return chosen;
    }
    return [...tallies].sort(([, a], [, b]) => b - a)[0][0];
};
exports.kindFrom = kindFrom;
/** The points of each kind in `cityYields`, by the kind's type name: only those that come to more than nought. */
const pointsIn = (cityYields) => {
    const byKind = {};
    cityYields.forEach((cityYield) => {
        var _a;
        const Kind = (0, Yields_1.kindOfPoints)(cityYield.constructor);
        if (Kind !== null) {
            const name = (0, DataObject_1.typeNameOf)(Kind);
            byKind[name] = ((_a = byKind[name]) !== null && _a !== void 0 ? _a : 0) + cityYield.value();
        }
    });
    return Object.fromEntries(Object.entries(byKind).filter(([, value]) => value > 0));
};
exports.pointsIn = pointsIn;
/**
 * Gives `city`'s player a great person, if one of its progresses is full: at most one a turn, from the progress furthest
 *  over its threshold, as a share of it, so a progress left full one turn is the first taken the next (the first in
 *  the order of their keys, of those as far over). The barbarians have none. The kind is `kindFrom`'s; it is born on the city's tile with no home city, so
 *  no city supports it, and counted as born to the player. Points over the threshold stay, shared between the
 *  progress's kinds as before. Then the `GreatPersonBorn` rules are processed. Returns the great person, or `null`.
 */
const checkForGreatPerson = (city, game) => {
    if ((0, isBarbarian_1.default)(city.player())) {
        return null;
    }
    const [full] = (0, exports.progressesOf)(city, game)
        .filter(({ points, threshold }) => Number.isFinite(threshold) && points >= threshold)
        // Stable, so of those as far over, the first by key stays first.
        .sort((a, b) => b.points / b.threshold - a.points / a.threshold);
    if (full === undefined) {
        return null;
    }
    const progress = game.extension(GreatPersonProgress_1.greatPersonProgress).forCity(city), Kind = (0, exports.kindFrom)(city, full.tallies, game), kept = (full.points - full.threshold) / full.points;
    full.tallies.forEach(([TalliedKind, value]) => progress.setPoints((0, DataObject_1.typeNameOf)(TalliedKind), value * kept));
    game
        .extension(GreatPeopleBorn_1.greatPeopleBorn)
        .forPlayer(city.player())
        .add((0, DataObject_1.typeNameOf)(Kind));
    const greatPerson = new Kind(null, city.player(), city.tile(), game.rules);
    game.rules.process(GreatPersonBorn_1.default, greatPerson, city);
    return greatPerson;
};
exports.checkForGreatPerson = checkForGreatPerson;
/** Whether `city` has banked its points in `turn` already, as its saved progress says. */
const bankedIn = (city, turn, game) => { var _a; return ((_a = game.extension(GreatPersonProgress_1.greatPersonProgress).getByCity(city)) === null || _a === void 0 ? void 0 : _a.bankedTurn()) === turn; };
exports.bankedIn = bankedIn;
/**
 * Banks `city`'s great person points from `cityYields`, its yields for the turn: none while it is in civil disorder,
 *  and none for the barbarians. What it banked, and the turn (`turn`), are kept, for a client to show and so it banks
 *  once a turn. A city with no points has no progress made for it. Then it may have a great person
 *  (`checkForGreatPerson`).
 */
const bankGreatPersonPoints = (city, cityYields, game, turn = null) => {
    if ((0, isBarbarian_1.default)(city.player())) {
        return null;
    }
    const inDisorder = game.rules
        .process(CivilDisorder_1.default, city, cityYields)
        .some((result) => result === true), banked = inDisorder ? {} : (0, exports.pointsIn)(cityYields), progresses = game.extension(GreatPersonProgress_1.greatPersonProgress), progress = Object.keys(banked).length > 0
        ? progresses.forCity(city)
        : progresses.getByCity(city);
    if (progress === null) {
        return null;
    }
    progress.setBanked(banked, turn);
    Object.entries(banked).forEach(([kind, value]) => progress.add(kind, value));
    return (0, exports.checkForGreatPerson)(city, game);
};
exports.bankGreatPersonPoints = bankGreatPersonPoints;
/** Whether `city`'s output has been recorded in `turn` already, as its saved history says. */
const recordedIn = (city, turn, game) => { var _a; return ((_a = game.extension(OutputHistory_1.outputHistory).getByCity(city)) === null || _a === void 0 ? void 0 : _a.turn()) === turn; };
exports.recordedIn = recordedIn;
/**
 * Records what `cityYields`, `city`'s yields for the turn, have of `history.yield` as `turn`'s, keeping the last
 *  `history.turns`. None for the barbarians.
 */
const recordOutput = (city, cityYields, game, turn, { yield: Recorded, turns = OutputHistory_1.HISTORY_TURNS }) => {
    if ((0, isBarbarian_1.default)(city.player())) {
        return;
    }
    game
        .extension(OutputHistory_1.outputHistory)
        .forCity(city)
        .record(cityYields
        .filter((cityYield) => cityYield instanceof Recorded)
        .reduce((total, cityYield) => total + cityYield.value(), 0), turn, turns);
};
exports.recordOutput = recordOutput;
/** What `city` made of its history's yield over the turns kept, a turn at a time, the latest last: none with none. */
const historyOf = (city, game) => { var _a, _b; return (_b = (_a = game.extension(OutputHistory_1.outputHistory).getByCity(city)) === null || _a === void 0 ? void 0 : _a.values()) !== null && _b !== void 0 ? _b : []; };
exports.historyOf = historyOf;
/**
 * Counts a great person of `Kind` as having joined `city` for good, in the city's saved record. The order that joins
 *  it uses the unit up. It earns no points there: what it adds is the glue's, through a plain city `Yield` rule reading
 *  `joinedTo`.
 */
const addJoined = (city, Kind, game) => game.extension(JoinedGreatPeople_1.joinedGreatPeople).forCity(city).add((0, DataObject_1.typeNameOf)(Kind));
exports.addJoined = addJoined;
/** How many great people of each kind have joined `city`, by type name: none with none. */
const joinedTo = (city, game) => game.extension(JoinedGreatPeople_1.joinedGreatPeople).joined(city);
exports.joinedTo = joinedTo;
/**
 * Great people in `game`: its kinds (`greatPersonKinds`) and classes, and the rules that bank each city's points once
 *  a turn and give it a great person when a progress is full. A city's points are banked from the yields its set's own
 *  pass at its player's turn start works out for it, as it processes the first of them, so its yields aren't worked out
 *  again for great people alone. The turn it banked in is saved with its progress, so a game saved part way through
 *  a turn's start banks no city twice once loaded. With `history`, each city's output of a yield (its trade, for the
 *  Merchant) is recorded once a turn in the same pass, over its last turns (`historyOf`), and forgotten when the city is
 *  captured or destroyed. The barbarians earn none, and have none. A city taken or destroyed loses its progress; its player keeps their count of great
 *  people born. Great people who joined a city (`addJoined`) stay with it when it is taken, and are lost when it is
 *  destroyed.
 *
 * What earns points, and the style of threshold, pool and kind, are the glue's: see `civ4Style` and `civ5Style`.
 *  Importing this package registers nothing.
 */
const registerGreatPeople = (game, { prefix = 'core-great-person', kinds: gameKinds = exports.kinds, history, } = {}) => {
    const forget = (city) => game.extension(GreatPersonProgress_1.greatPersonProgress).forget(city);
    game.extension(GreatPersonKinds_1.greatPersonKinds).register(...gameKinds);
    game.classes.register(...gameKinds, GreatPeopleBorn_1.default, GreatPersonProgress_1.default, JoinedGreatPeople_1.default, OutputHistory_1.default, ...exports.points, ...exports.furtherPoints.filter(({ greatPerson }) => greatPerson !== null && gameKinds.includes(greatPerson)));
    game.rules.register(new ProcessYield_1.default(`${prefix}:city/process-yield/great-person-points`, new Criterion_1.default((cityYield, city) => !city.destroyed() && !(0, exports.bankedIn)(city, game.turn.value(), game)), new Effect_1.default((cityYield, city, cityYields) => {
        // Every rule's criteria are checked before any effect runs, so the set's own rule for this yield may have
        //  destroyed the city since, or another pass banked it already.
        if (city.destroyed() || (0, exports.bankedIn)(city, game.turn.value(), game)) {
            return;
        }
        (0, exports.bankGreatPersonPoints)(city, cityYields, game, game.turn.value());
    })), new Captured_1.default(`${prefix}:city/captured/progress`, new Effect_1.default((city) => forget(city))), new Destroyed_1.default(`${prefix}:city/destroyed/progress`, new Effect_1.default((city) => forget(city))), 
    // Joined great people stay with a city that is taken, as in Civilization IV, and are lost with one destroyed.
    new Destroyed_1.default(`${prefix}:city/destroyed/joined`, new Effect_1.default((city) => game.extension(JoinedGreatPeople_1.joinedGreatPeople).forget(city))));
    if (history === undefined) {
        return;
    }
    game.rules.register(
    // Its own rule, with its own saved turn, so every city is recorded once a turn, with points or none, and in civil
    //  disorder too.
    new ProcessYield_1.default(`${prefix}:city/process-yield/history`, new Criterion_1.default((cityYield, city) => !city.destroyed() && !(0, exports.recordedIn)(city, game.turn.value(), game)), new Effect_1.default((cityYield, city, cityYields) => {
        if (city.destroyed() || (0, exports.recordedIn)(city, game.turn.value(), game)) {
            return;
        }
        (0, exports.recordOutput)(city, cityYields, game, game.turn.value(), history);
    })), 
    // A city taken starts its history afresh, as what it made was its old player's, and is gone when destroyed.
    new Captured_1.default(`${prefix}:city/captured/history`, new Effect_1.default((city) => game.extension(OutputHistory_1.outputHistory).forget(city))), new Destroyed_1.default(`${prefix}:city/destroyed/history`, new Effect_1.default((city) => game.extension(OutputHistory_1.outputHistory).forget(city))));
};
exports.registerGreatPeople = registerGreatPeople;
exports.default = exports.registerGreatPeople;
//# sourceMappingURL=greatPeople.js.map