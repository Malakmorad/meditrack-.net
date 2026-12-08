import { Gender } from './gender.type';

export interface Person {
    id: number;
    name: string;
    age: number;
    gender: Gender;
    image: string;
    location: string;
}
