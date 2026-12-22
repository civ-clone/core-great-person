import City from '@civ-clone/core-city/City';
import GreatPerson from '../GreatPerson';
import Rule from '@civ-clone/core-rule/Rule';
/** Each kind's points in one progress of a city, in the order of the kinds' names. */
export type GreatPersonTallies = [kind: typeof GreatPerson, points: number][];
/**
 * Which kind of great person `city` has, once one of its progresses is full, from that progress's `tallies`. The first
 *  answer that is a kind counts; with none, the kind with the most points. Civilization IV's style draws one weighted
 *  by the tallies, Civilization V's has the progress's only kind (`civ4Kind`, `civ5Kind`).
 */
export declare class GreatPersonKind extends Rule<
  [city: City, tallies: GreatPersonTallies],
  typeof GreatPerson | null
> {}
export default GreatPersonKind;
