// @ts-check

/**
 * @typedef {Object} CourseTopic
 * @property {string} id Stable topic identifier.
 * @property {string} title Display title.
 * @property {string} [route] Optional course route.
 * @property {string} [description] Optional topic description.
 */

/**
 * @typedef {Object} CourseItem
 * @property {string} id Resolved item identifier.
 * @property {string} family Structural family (for example `stack`).
 * @property {string} title Display title.
 * @property {boolean} hasEngine Whether a legacy visualizer engine is available.
 * @property {(topic?: CourseTopic | null) => unknown} createEngine Builds a new engine instance.
 * @property {() => unknown} createCommandBus Builds the item's command bus.
 */

/**
 * @typedef {Object} CourseItemFactory
 * @property {string} family Structural family.
 * @property {string} title Display title.
 * @property {() => unknown} createEngine Builds a new engine instance.
 * @property {() => unknown} [createCommandBus] Builds the item's command bus.
 */

/**
 * @typedef {Object} CourseFactoryConfig
 * @property {string} id Course identifier.
 * @property {readonly CourseTopic[]} topics Course topics in display order.
 * @property {Record<string, CourseItemFactory>} itemFactories Engine-backed item factories.
 * @property {Record<string, string>} [aliases] Legacy identifier aliases.
 * @property {Record<string, string>} [topicItemMap] Topic id to item factory key.
 * @property {string} [defaultItemId] Fallback item factory key.
 */

/**
 * @typedef {Object} CourseFactory
 * @property {string} id Course identifier.
 * @property {() => CourseTopic[]} listItems Returns topic metadata copies.
 * @property {(rawId: string) => boolean} hasItem Resolves any supported identifier.
 * @property {(rawId: string) => CourseItem} createItem Creates an item descriptor.
 * @property {(rawId: string) => string} resolveItemId Resolves aliases and topics.
 */

/**
 * Builds a function-only Abstract Factory for a course.
 *
 * The factory owns identifier resolution only. Each item factory owns its
 * concrete engine construction, so a course can mix engine-backed and purely
 * informational topics without leaking a switch statement into the UI layer.
 *
 * @param {CourseFactoryConfig} config
 * @returns {CourseFactory}
 */
export function createCourseFactory(config) {
  const { id, topics, itemFactories, aliases = {}, topicItemMap = {}, defaultItemId } = config;
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  const fallbackId = defaultItemId && itemFactories[defaultItemId]
    ? defaultItemId
    : Object.keys(itemFactories)[0] ?? '';

  /**
   * Resolves a raw identifier to a factory key or a topic identifier.
   *
   * @param {string} rawId
   * @returns {{ factoryKey: string | null, topic: CourseTopic | null }}
   */
  function resolve(rawId) {
    const aliased = aliases[rawId] ?? rawId;
    if (itemFactories[aliased]) {
      return { factoryKey: aliased, topic: null };
    }
    const mappedFactoryKey = topicItemMap[aliased];
    if (mappedFactoryKey && itemFactories[mappedFactoryKey]) {
      return { factoryKey: mappedFactoryKey, topic: topicById.get(aliased) ?? null };
    }
    if (topicById.has(aliased)) {
      return { factoryKey: null, topic: topicById.get(aliased) ?? null };
    }
    return {
      factoryKey: fallbackId || null,
      topic: null,
    };
  }

  return Object.freeze({
    id,

    listItems() {
      return topics.map((topic) => ({ ...topic }));
    },

    hasItem(rawId) {
      const aliased = aliases[rawId] ?? rawId;
      return Boolean(itemFactories[aliased] || topicById.has(aliased));
    },

    resolveItemId(rawId) {
      const { factoryKey, topic } = resolve(rawId);
      return topic?.id ?? factoryKey ?? rawId;
    },

    createItem(rawId) {
      const { factoryKey, topic } = resolve(rawId);
      const factory = factoryKey ? itemFactories[factoryKey] : null;

      if (!factory) {
        const title = topic?.title ?? rawId;
        return Object.freeze({
          id: topic?.id ?? rawId,
          family: 'topic',
          title,
          hasEngine: false,
          createEngine: () => null,
          createCommandBus: () => null,
        });
      }

      return Object.freeze({
        id: topic?.id ?? factoryKey,
        family: factory.family,
        title: factory.title ?? topic?.title ?? factoryKey,
        hasEngine: true,
        createEngine: () => factory.createEngine(),
        createCommandBus: () => (factory.createCommandBus ? factory.createCommandBus() : null),
      });
    },
  });
}
