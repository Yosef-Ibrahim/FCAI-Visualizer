import CourseOverview from '../../../features/home/CourseOverview';
import { operatingSystemsCourse } from '../../../data/courses';

export default function OperatingSystemsHome() {
  return <CourseOverview course={operatingSystemsCourse} />;
}
