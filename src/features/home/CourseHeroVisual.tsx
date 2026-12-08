import { COURSE_HERO_VISUALS } from './courseHeroVisuals';

export interface CourseHeroVisualProps {
  art: string;
}

export default function CourseHeroVisual({ art }: CourseHeroVisualProps) {
  const Visual = COURSE_HERO_VISUALS[art as keyof typeof COURSE_HERO_VISUALS];
  return Visual ? <Visual /> : null;
}
