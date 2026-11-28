import { COURSE_HERO_VISUALS } from './courseHeroVisuals';

export default function CourseHeroVisual({ art }) {
  const Visual = COURSE_HERO_VISUALS[art];
  return Visual ? <Visual /> : null;
}
