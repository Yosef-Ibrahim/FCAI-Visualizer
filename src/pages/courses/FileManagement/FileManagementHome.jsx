import CourseOverview from '../../../features/home/CourseOverview';
import { fileManagementCourse } from '../../../data/courses';

export default function FileManagementHome() {
  return <CourseOverview course={fileManagementCourse} />;
}
