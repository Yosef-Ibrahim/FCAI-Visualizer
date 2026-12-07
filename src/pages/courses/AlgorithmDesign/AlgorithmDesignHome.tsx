import CourseOverview from '../../../features/home/CourseOverview';
import { algorithmDesignCourse } from '../../../data/courses';

export default function AlgorithmDesignHome() {
  return <CourseOverview course={algorithmDesignCourse} />;
}
