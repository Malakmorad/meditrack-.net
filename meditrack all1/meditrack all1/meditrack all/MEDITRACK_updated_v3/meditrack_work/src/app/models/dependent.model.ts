import { Gender } from './gender.type';

export interface Dependent {
  id: number;
  name: string;
  relation: string;   // e.g. 'Mother', 'Brother', 'Grandmother'
  age: number;
  gender: Gender;
}
