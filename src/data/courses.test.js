import { describe, expect, it } from 'vitest';
import {
  advancedDataStructureCourse,
  algorithmDesignCourse,
  dataStructureCourse,
  informationTheoryCourse,
  operatingSystemsCourse,
} from './courses';
import { COURSE_HERO_VISUALS } from '../components/shared/courseHeroVisuals';

const courses = [
  dataStructureCourse,
  advancedDataStructureCourse,
  algorithmDesignCourse,
  operatingSystemsCourse,
  informationTheoryCourse,
];

describe('course hero visuals', () => {
  it('assigns a distinct visual to every course overview', () => {
    const artKeys = courses.map((course) => course.heroArt);

    expect(new Set(artKeys).size).toBe(courses.length);
    artKeys.forEach((key) => expect(COURSE_HERO_VISUALS).toHaveProperty(key));
  });
});
