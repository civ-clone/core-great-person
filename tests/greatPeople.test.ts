import { GreatProphet, GreatSpy } from '../FurtherKinds';
import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from '../Kinds';
import {
  GreatArtistPoints,
  GreatEngineerPoints,
  GreatGeneralPoints,
  GreatMerchantPoints,
  GreatPersonPoints,
  GreatProphetPoints,
  GreatScientistPoints,
  GreatSpyPoints,
} from '../Yields';
import {
  civ4Kind,
  civ4Pool,
  civ4Style,
  civ4Threshold,
  civ4ThresholdAfter,
  civ5Style,
  drawWeighted,
} from '../styles';
import {
  addJoined,
  bankedIn,
  checkForGreatPerson,
  furtherKinds,
  historyOf,
  joinedTo,
  kinds,
  progressesOf,
  recordedIn,
  thresholdOf,
} from '../greatPeople';
import JoinedGreatPeople, { joinedGreatPeople } from '../JoinedGreatPeople';
import OutputHistory, { outputHistory } from '../OutputHistory';
import City from '@civ-clone/core-city/City';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GreatPeopleBorn, { greatPeopleBorn } from '../GreatPeopleBorn';
import GreatPerson from '../GreatPerson';
import GreatPersonBorn from '../Rules/GreatPersonBorn';
import GreatPersonProgress, {
  greatPersonProgress,
} from '../GreatPersonProgress';
import Player from '@civ-clone/core-player/Player';
import { greatPersonKinds } from '../GreatPersonKinds';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import setUp, { Plains, Trade } from './lib/setUp';

const civ4 = (game: Game): void => game.rules.register(...civ4Style(game)),
  civ5 = (game: Game): void => game.rules.register(...civ5Style(game)),
  greatPeopleOf = (game: Game, player: Player): GreatPerson[] =>
    game.units
      .getByPlayer(player)
      .filter((unit): unit is GreatPerson => unit instanceof GreatPerson);

describe('registerGreatPeople', (): void => {
  it('should register nothing when the package is imported', (): void => {
    expect(new Game().rules.entries()).to.have.length(0);
  });

  it("should bank a city's points once a turn, from the yields its set's pass worked out", async (): Promise<void> => {
    const { city, game, turn, workedOut } = await setUp();

    turn();
    turn();

    const progress = game.extension(greatPersonProgress).getByCity(city)!;

    expect(progress.points()).to.eql({ GreatMerchant: 8, GreatScientist: 12 });
    expect(progress.banked()).to.eql({ GreatMerchant: 4, GreatScientist: 6 });
    // Once a turn: the set's own pass works them out, and nothing else does.
    expect(workedOut.count).to.equal(2);
  });

  it('should bank nothing for a city in civil disorder', async (): Promise<void> => {
    const { city, disorder, game, turn } = await setUp();

    turn();
    disorder.on = true;
    turn();

    const progress = game.extension(greatPersonProgress).getByCity(city)!;

    expect(progress.points()).to.eql({ GreatMerchant: 4, GreatScientist: 6 });
    expect(progress.banked()).to.eql({});
  });

  it('should give no great person where no rule says how many points it takes', async (): Promise<void> => {
    const { city, game, player, turn } = await setUp();

    for (let i = 0; i < 50; i++) {
      turn();
    }

    expect(greatPeopleOf(game, player)).to.have.length(0);
    expect(progressesOf(city, game).map(({ threshold }) => threshold)).to.eql([
      Infinity,
      Infinity,
    ]);
  });

  it('should forget the progress of a city that is taken or destroyed, and keep its player`s count', async (): Promise<void> => {
    const { city, game, player, turn } = await setUp(civ4);

    for (let i = 0; i < 10; i++) {
      turn();
    }

    expect(game.extension(greatPeopleBorn).forPlayer(player).count()).to.equal(
      1
    );

    city.capture(new Player(game.rules));

    expect(game.extension(greatPersonProgress).getByCity(city)).to.equal(null);
    expect(game.extension(greatPeopleBorn).forPlayer(player).count()).to.equal(
      1
    );

    turn();
    city.destroy();

    expect(game.extension(greatPersonProgress).getByCity(city)).to.equal(null);
  });
});

describe("Civilization IV's style", (): void => {
  it('should ask 100, 200 … 1000, then 200 more each', (): void => {
    expect(
      Array.from({ length: 13 }, (_, born) => civ4ThresholdAfter(born))
    ).to.eql([
      100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1400, 1600,
    ]);
  });

  it('should go on rising as the original’s does, when asked to', (): void => {
    expect(
      [0, 1, 9, 10, 19, 20, 30].map((born) =>
        civ4ThresholdAfter(born, { every: 10 })
      )
    ).to.eql([100, 200, 1000, 1200, 3000, 3300, 6400]);
    expect(civ4ThresholdAfter(20, { first: 30, step: 30, every: 10 })).to.equal(
      990
    );
  });

  it('should fill one progress with every kind but the General, and give a great person at the threshold', async (): Promise<void> => {
    const born: [GreatPerson, string][] = [],
      { city, game, player, turn } = await setUp((game: Game): void => {
        civ4(game);
        game.rules.register(
          new GreatPersonBorn(
            new Effect((greatPerson: GreatPerson, city): void => {
              born.push([greatPerson, city.name()]);
            })
          )
        );
      });

    for (let i = 0; i < 9; i++) {
      turn();
    }

    expect(progressesOf(city, game)).to.eql([
      {
        pool: 'great-people',
        tallies: [
          [GreatMerchant, 36],
          [GreatScientist, 54],
        ],
        points: 90,
        threshold: 100,
      },
    ]);
    expect(greatPeopleOf(game, player)).to.have.length(0);

    turn();

    const [greatPerson] = greatPeopleOf(game, player);

    expect(greatPerson).to.be.instanceOf(GreatPerson);
    expect([GreatMerchant, GreatScientist]).to.include(greatPerson.constructor);
    expect(greatPerson.city()).to.equal(null);
    expect(greatPerson.tile()).to.equal(city.tile());
    expect(born).to.eql([[greatPerson, 'City']]);
    expect(game.extension(greatPeopleBorn).forPlayer(player).count()).to.equal(
      1
    );
    // Nothing over: it starts again from nought, and the next one costs 200.
    expect(
      game.extension(greatPersonProgress).getByCity(city)!.points()
    ).to.eql({});
    expect(thresholdOf(player, GreatScientist, game)).to.equal(200);
  });

  it('should have a Prophet and a Spy in a game that asks for them, with their points, and not in others', async (): Promise<void> => {
    const earning: [typeof GreatPersonPoints, number][] = [
        [GreatProphetPoints, 3],
        [GreatSpyPoints, 1],
      ],
      { game, city, turn } = await setUp(undefined, earning, {
        kinds: [...kinds, ...furtherKinds],
      }),
      without = await setUp();

    turn();

    expect(
      progressesOf(city, game).flatMap(({ tallies }) => tallies)
    ).to.have.deep.members([
      [GreatProphet, 3],
      [GreatSpy, 1],
    ]);
    expect(
      [GreatProphet, GreatSpy, GreatProphetPoints, GreatSpyPoints].every(
        (each) => game.classes.has(each.name)
      )
    ).to.equal(true);
    expect(
      [GreatProphet, GreatSpy, GreatProphetPoints, GreatSpyPoints].some(
        (each) => without.game.classes.has(each.name)
      )
    ).to.equal(false);
  });

  it('should keep points over the threshold, shared between the kinds as before', async (): Promise<void> => {
    const { city, game, turn } = await setUp(civ4, [
      [GreatScientistPoints, 30],
      [GreatArtistPoints, 10],
    ]);

    for (let i = 0; i < 3; i++) {
      turn();
    }

    // 120 points of a threshold of 100: 20 stay, three to one.
    expect(
      game.extension(greatPersonProgress).getByCity(city)!.points()
    ).to.eql({ GreatArtist: 5, GreatScientist: 15 });
  });

  it("should keep the General's points and count apart from the others'", async (): Promise<void> => {
    const { city, game, player, turn } = await setUp(civ4, [
      [GreatGeneralPoints, 50],
      [GreatEngineerPoints, 50],
    ]);

    turn();
    turn();

    expect(greatPeopleOf(game, player).map((unit) => unit.constructor)).to.eql([
      GreatEngineer,
    ]);
    expect(progressesOf(city, game).map(({ pool }) => pool)).to.eql([
      'GreatGeneral',
    ]);
    expect(thresholdOf(player, GreatGeneral, game)).to.equal(Infinity);
    expect(thresholdOf(player, GreatArtist, game)).to.equal(200);
  });

  it("should draw the kind weighted by the city's points, with the game's own numbers", (): void => {
    const tallies: [typeof GreatPerson, number][] = [
      [GreatArtist, 1],
      [GreatMerchant, 0],
      [GreatScientist, 3],
    ];

    expect(drawWeighted(tallies, 0)).to.equal(GreatArtist);
    expect(drawWeighted(tallies, 0.24)).to.equal(GreatArtist);
    expect(drawWeighted(tallies, 0.25)).to.equal(GreatScientist);
    expect(drawWeighted(tallies, 0.99)).to.equal(GreatScientist);
    expect(drawWeighted([[GreatArtist, 0]], 0.5)).to.equal(null);

    const game = new Game(),
      [rule] = civ4Kind(game),
      draws = (): number => game.rng.calls();

    game.rng.restore(7, 0);

    const before = draws();

    rule.process(null as never, [[GreatArtist, 2]]);
    expect(draws()).to.equal(before);
    rule.process(null as never, tallies);
    expect(draws()).to.equal(before + 1);
  });

  it('should be chosen in parts', (): void => {
    const game = new Game();

    expect(civ4Threshold(game).map((rule) => rule.id())).to.eql([
      'core-great-person:great-person/threshold/civ4',
    ]);
    expect(civ4Pool({ prefix: 'glue' }).map((rule) => rule.id())).to.eql([
      'glue:great-person/pool/civ4',
    ]);
  });
});

describe("Civilization V's style", (): void => {
  it('should fill a progress for each kind, each with its own threshold', async (): Promise<void> => {
    const { city, game, player, turn } = await setUp(civ5, [
      [GreatScientistPoints, 30],
      [GreatMerchantPoints, 20],
      [GreatArtistPoints, 25],
    ]);

    for (let i = 0; i < 4; i++) {
      turn();
    }

    // The Scientist and the Artist fill theirs in the fourth turn, and one is born a turn: the Scientist's, furthest
    //  over its threshold (120 of 100, to the Artist's 100).
    expect(greatPeopleOf(game, player).map((unit) => unit.constructor)).to.eql([
      GreatScientist,
    ]);

    turn();

    // Then the Artist's, still full, before the Merchant's, which now needs 200.
    expect(greatPeopleOf(game, player).map((unit) => unit.constructor)).to.eql([
      GreatScientist,
      GreatArtist,
    ]);
    // The Scientist, Engineer and Merchant share one count; the Artist has its own.
    expect(thresholdOf(player, GreatScientist, game)).to.equal(200);
    expect(thresholdOf(player, GreatEngineer, game)).to.equal(200);
    expect(thresholdOf(player, GreatMerchant, game)).to.equal(200);
    expect(thresholdOf(player, GreatArtist, game)).to.equal(200);
    expect(
      progressesOf(city, game).map(({ pool, points, threshold }) => [
        pool,
        points,
        threshold,
      ])
    ).to.eql([
      ['GreatArtist', 25, 200],
      ['GreatMerchant', 100, 200],
      ['GreatScientist', 50, 200],
    ]);
  });
});

describe("each city's history", (): void => {
  const withHistory = (turns?: number) =>
    setUp(civ4, undefined, { history: { yield: Trade, turns } });

  it("should record each city's trade once a turn, less corruption, keeping the last 8 turns, and the turns there are before then", async (): Promise<void> => {
    const { city, game, trade, turn } = await withHistory();

    turn();
    turn();

    expect(historyOf(city, game)).to.eql([4, 4]);

    for (let i = 0; i < 8; i++) {
      trade.value = 10 + i;
      turn();
    }

    expect(historyOf(city, game)).to.eql([9, 10, 11, 12, 13, 14, 15, 16]);
    expect(game.extension(outputHistory).getByCity(city)!.total()).to.equal(
      100
    );
    expect(recordedIn(city, game.turn.value(), game)).to.equal(true);
  });

  it('should keep as many turns as the set says', async (): Promise<void> => {
    const { city, game, turn } = await withHistory(3);

    for (let i = 0; i < 5; i++) {
      turn();
    }

    expect(historyOf(city, game)).to.eql([4, 4, 4]);
  });

  it('should record a city with no points, and one in civil disorder', async (): Promise<void> => {
    const { city, disorder, game, turn } = await setUp(civ4, [], {
      history: { yield: Trade },
    });

    turn();
    disorder.on = true;
    turn();

    expect(game.extension(greatPersonProgress).getByCity(city)).to.equal(null);
    expect(historyOf(city, game)).to.eql([4, 4]);
  });

  it('should record nothing without a history, nor for the barbarians', async (): Promise<void> => {
    const plain = await setUp(civ4);

    plain.turn();

    expect(plain.game.extension(outputHistory).entries()).to.eql([]);

    const barbarian = await withHistory();

    barbarian.player.setCivilization(new Barbarian());
    barbarian.turn();

    expect(historyOf(barbarian.city, barbarian.game)).to.eql([]);
  });

  it('should start the history of a city that is taken afresh, and forget that of one destroyed', async (): Promise<void> => {
    const { city, game, turn } = await withHistory();

    turn();
    turn();
    city.capture(new Player(game.rules));

    expect(historyOf(city, game)).to.eql([]);

    turn();

    expect(historyOf(city, game)).to.eql([4]);

    city.destroy();

    expect(game.extension(outputHistory).getByCity(city)).to.equal(null);
    expect(historyOf(city, game)).to.eql([]);
  });

  it('should keep nothing where none is to be kept', (): void => {
    const history = new OutputHistory({} as never);

    history.record(5, 1, 0);
    history.record(6, 2, 0);

    expect(history.values()).to.eql([]);
    expect(history.turn()).to.equal(2);
  });

  it('should save the history, and record no city twice in a turn once loaded', async (): Promise<void> => {
    const { city, game, turn } = await withHistory();

    game.engine.registerPlugins({ '@civ-clone/core-great-person': 'test' });
    registerClasses(game);
    game.classes.register(Plains);
    turn();
    turn();

    const file = save(game, { name: 'test', createdAt: 0 }),
      loaded = gameForLoad(game);

    expect(file.registries['core-great-person:history']).to.have.length(1);

    hydrate(file, loaded);

    const [history] = loaded.extension(outputHistory).entries();

    expect(history).to.be.instanceOf(OutputHistory);
    expect(history.values()).to.eql(historyOf(city, game));
    expect(recordedIn(history.city(), game.turn.value(), loaded)).to.equal(
      true
    );
    expect(loaded.extension(outputHistory).getByCity(history.city())).to.equal(
      history
    );
  });
});

describe("each city's joined great people", (): void => {
  it('should count each kind that joins a city, and nothing for a city none has joined', async (): Promise<void> => {
    const { city, game, world } = await setUp(civ4),
      other = new City(
        new Player(game.rules),
        world.get(6, 6),
        'Other',
        game.rules
      );

    addJoined(city, GreatScientist, game);
    addJoined(city, GreatScientist, game);
    addJoined(city, GreatGeneral, game);

    expect(joinedTo(city, game)).to.eql({ GreatGeneral: 1, GreatScientist: 2 });
    expect(game.extension(joinedGreatPeople).count(city)).to.equal(3);
    expect(
      game.extension(joinedGreatPeople).count(city, 'GreatScientist')
    ).to.equal(2);
    expect(joinedTo(other, game)).to.eql({});
    expect(game.extension(joinedGreatPeople).getByCity(other)).to.equal(null);
  });

  it('should earn no points for those joined', async (): Promise<void> => {
    const { city, game, turn } = await setUp(civ4, []);

    addJoined(city, GreatScientist, game);
    turn();

    expect(game.extension(greatPersonProgress).getByCity(city)).to.equal(null);
  });

  it('should keep them with a city that is taken, for its new player, and lose them with one destroyed', async (): Promise<void> => {
    const { city, game } = await setUp(civ4),
      captor = new Player(game.rules);

    addJoined(city, GreatArtist, game);
    city.capture(captor);

    expect(city.player()).to.equal(captor);
    expect(joinedTo(city, game)).to.eql({ GreatArtist: 1 });

    city.destroy();

    expect(joinedTo(city, game)).to.eql({});
    expect(game.extension(joinedGreatPeople).entries()).to.have.length(0);
  });

  it('should save them, and load them', async (): Promise<void> => {
    const { city, game } = await setUp(civ4);

    game.engine.registerPlugins({ '@civ-clone/core-great-person': 'test' });
    registerClasses(game);
    game.classes.register(Plains);
    addJoined(city, GreatMerchant, game);
    addJoined(city, GreatEngineer, game);

    const file = save(game, { name: 'test', createdAt: 0 }),
      loaded = gameForLoad(game);

    expect(file.registries['core-great-person:joined']).to.have.length(1);

    hydrate(file, loaded);

    const [joined] = loaded.extension(joinedGreatPeople).entries();

    expect(joined).to.be.instanceOf(JoinedGreatPeople);
    expect(joined.joined()).to.eql({ GreatEngineer: 1, GreatMerchant: 1 });
    expect(joined.city().name()).to.equal('City');
    expect(
      loaded.extension(joinedGreatPeople).getByCity(joined.city())
    ).to.equal(joined);
  });
});

describe('the details', (): void => {
  class SeniorGeneral extends GreatGeneral {}
  class GreatInventor extends GreatScientist {}

  it('should give the barbarians no points and no great people', async (): Promise<void> => {
    const { city, game, player, turn } = await setUp(civ4, [
      [GreatScientistPoints, 200],
    ]);

    player.setCivilization(new Barbarian());
    turn();

    expect(game.extension(greatPersonProgress).getByCity(city)).to.equal(null);
    expect(checkForGreatPerson(city, game)).to.equal(null);
    expect(greatPeopleOf(game, player)).to.eql([]);
  });

  it("should keep a city's points to a millionth, so fractions add up as they should", async (): Promise<void> => {
    const { city, game, turn } = await setUp(civ4, [
      [GreatScientistPoints, 0.1],
    ]);

    for (let i = 0; i < 30; i++) {
      turn();
    }

    expect(
      game.extension(greatPersonProgress).getByCity(city)!.points()
    ).to.eql({ GreatScientist: 3 });
  });

  it('should make nothing to save just by reading', async (): Promise<void> => {
    const { city, game, player } = await setUp(civ4, []);

    expect(thresholdOf(player, GreatScientist, game)).to.equal(100);
    expect(progressesOf(city, game)).to.eql([]);
    expect(game.extension(greatPeopleBorn).entries()).to.eql([]);
    expect(game.extension(greatPeopleBorn).count(player)).to.equal(0);
    expect(game.extension(greatPersonProgress).entries()).to.eql([]);
  });

  it('should keep a kind of a kind kept apart apart, and count a kind of a group member in the group', async (): Promise<void> => {
    const { game, player } = await setUp((game) =>
      game.rules.register(...civ4Style(game), ...civ5Style(game))
    );

    game.extension(greatPersonKinds).register(SeniorGeneral, GreatInventor);

    const born = game.extension(greatPeopleBorn).forPlayer(player);

    born.add('SeniorGeneral');
    born.add('GreatInventor');

    const [civ4Rule] = civ4Threshold(game),
      [civ5Rule] = civ5Style(game).filter(
        (rule): rule is ReturnType<typeof civ4Threshold>[number] =>
          rule.id().includes('threshold')
      );

    // The Senior General is apart from the count, the Great Inventor in it.
    expect(civ4Rule.process(player, GreatScientist)).to.equal(200);
    expect(civ4Rule.validate(player, SeniorGeneral)).to.equal(false);
    // The Great Inventor counts towards the Scientist's group, and a Great Inventor's threshold is that group's.
    expect(civ5Rule.process(player, GreatMerchant)).to.equal(200);
    expect(civ5Rule.process(player, GreatInventor)).to.equal(200);
    expect(civ5Rule.process(player, GreatArtist)).to.equal(100);
  });
});

describe('saving', (): void => {
  const PLUGINS = { '@civ-clone/core-great-person': 'test' };

  it("should save each city's progress and each player's count, and load them", async (): Promise<void> => {
    const { city, game, player, turn } = await setUp(civ4);

    game.engine.registerPlugins(PLUGINS);
    registerClasses(game);
    game.classes.register(Plains);

    for (let i = 0; i < 12; i++) {
      turn();
    }

    const file = save(game, { name: 'test', createdAt: 0 }),
      loaded = gameForLoad(game);

    expect(file.registries['core-great-person:progress']).to.have.length(1);
    expect(file.registries['core-great-person:born']).to.have.length(1);

    hydrate(file, loaded);

    const [progress] = loaded.extension(greatPersonProgress).entries(),
      [born] = loaded.extension(greatPeopleBorn).entries();

    expect(progress).to.be.instanceOf(GreatPersonProgress);
    expect(progress.points()).to.eql(
      game.extension(greatPersonProgress).getByCity(city)!.points()
    );
    expect(progress.banked()).to.eql({ GreatMerchant: 4, GreatScientist: 6 });
    expect(progress.city().name()).to.equal('City');
    expect(
      loaded.extension(greatPersonProgress).getByCity(progress.city())
    ).to.equal(progress);
    expect(born).to.be.instanceOf(GreatPeopleBorn);
    expect(born.count()).to.equal(
      game.extension(greatPeopleBorn).forPlayer(player).count()
    );
    expect(loaded.extension(greatPeopleBorn).forPlayer(born.player())).to.equal(
      born
    );
  });

  it("should know, once a game saved part way through a turn's start is loaded, which cities banked that turn", async (): Promise<void> => {
    const { city, game, turn } = await setUp(civ4);

    game.engine.registerPlugins(PLUGINS);
    registerClasses(game);
    game.classes.register(Plains);
    turn();

    const file = save(game, { name: 'test', createdAt: 0 }),
      loaded = gameForLoad(game);

    hydrate(file, loaded);

    const [progress] = loaded.extension(greatPersonProgress).entries();

    expect(progress.bankedTurn()).to.equal(game.turn.value());
    expect(bankedIn(progress.city(), game.turn.value(), loaded)).to.equal(true);
    expect(bankedIn(progress.city(), game.turn.value() + 1, loaded)).to.equal(
      false
    );
    expect(bankedIn(city, game.turn.value(), game)).to.equal(true);
  });
});
