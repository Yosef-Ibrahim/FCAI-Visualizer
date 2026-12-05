import CourseOverview from '../../../features/home/CourseOverview';
import { advancedDataStructureCourse } from '../../../data/courses';

export default function AdvancedHome() {
  return <CourseOverview course={advancedDataStructureCourse} />;
}
