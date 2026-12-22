import City from '@civ-clone/core-city/City';
import GreatPerson from '../GreatPerson';
import Rule from '@civ-clone/core-rule/Rule';
/** `greatPerson` was born in `city`, to its player: for notices, and for what computer players do with it. */
export declare class GreatPersonBorn extends Rule<
  [greatPerson: GreatPerson, city: City],
  void
> {}
export default GreatPersonBorn;
