import CourseOverview from '../../../features/home/CourseOverview';
import { dataStructureCourse } from '../../../data/courses';

export default function DataStructureHome() {
  return <CourseOverview course={dataStructureCourse} />;
}
