// @ts-check

import { dataStructureCourse } from '../../../data/courses.js';
import { createCourseFactory } from '../createCourseFactory.js';
import {
  DS_ITEM_FACTORIES,
  DS_TOPIC_ITEM_MAP,
  DS_TYPE_ALIASES,
} from './itemFactories.js';

/**
 * @typedef {import('../createCourseFactory.js').CourseFactory} CourseFactory
 */

/**
 * Creates the Data Structure course Abstract Factory.
 *
 * All eight course topics resolve through this factory. Arrays, stacks, queues,
 * linked lists, and hashing expose engine-backed items; sorting, searching, and
 * graphs resolve as informational topics until their own factories land.
 *
 * @returns {CourseFactory}
 */
export function createDataStructureCourseFactory() {
  return createCourseFactory({
    id: dataStructureCourse.id,
    topics: dataStructureCourse.topics,
    itemFactories: DS_ITEM_FACTORIES,
    aliases: DS_TYPE_ALIASES,
    topicItemMap: DS_TOPIC_ITEM_MAP,
    defaultItemId: 'array',
  });
}

/**
 * Shared stateless factory instance for UI entry points.
 */
export const dataStructureCourseFactory = createDataStructureCourseFactory();
