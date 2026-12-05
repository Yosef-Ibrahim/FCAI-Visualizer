import CourseOverview from '../../../features/home/CourseOverview';
import { informationTheoryCourse } from '../../../data/courses';

export default function InformationTheoryHome() {
  return <CourseOverview course={informationTheoryCourse} />;
}
