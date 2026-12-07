export interface CourseTopic {
  /** Stable topic identifier. */
  id: string;
  /** Display title. */
  title: string;
  /** Optional course route. */
  route?: string;
  /** Optional topic description. */
  description?: string;
}

export interface CourseItem {
  /** Resolved item identifier. */
  id: string;
  /** Structural family (for example `stack`). */
  family: string;
  /** Display title. */
  title: string;
  /** Whether a legacy visualizer engine is available. */
  hasEngine: boolean;
  /** Builds a new engine instance. */
  createEngine: (topic?: CourseTopic | null) => unknown;
  /** Builds the item's command bus. */
  createCommandBus: () => unknown;
}

export interface CourseItemFactory {
  /** Structural family. */
  family: string;
  /** Display title. */
  title: string;
  /** Builds a new engine instance. */
  createEngine: () => unknown;
  /** Builds the item's command bus. */
  createCommandBus?: () => unknown;
}

export interface CourseFactoryConfig {
  /** Course identifier. */
  id: string;
  /** Course topics in display order. */
  topics: readonly CourseTopic[];
  /** Engine-backed item factories. */
  itemFactories: Record<string, CourseItemFactory>;
  /** Legacy identifier aliases. */
  aliases?: Record<string, string>;
  /** Topic id to item factory key. */
  topicItemMap?: Record<string, string>;
  /** Fallback item factory key. */
  defaultItemId?: string;
}

export interface CourseFactory {
  /** Course identifier. */
  id: string;
  /** Returns topic metadata copies. */
  listItems: () => CourseTopic[];
  /** Resolves any supported identifier. */
  hasItem: (rawId: string) => boolean;
  /** Creates an item descriptor. */
  createItem: (rawId: string) => CourseItem;
  /** Resolves aliases and topics. */
  resolveItemId: (rawId: string) => string;
}

/**
 * Builds a function-only Abstract Factory for a course.
 *
 * The factory owns identifier resolution only. Each item factory owns its
 * concrete engine construction, so a course can mix engine-backed and purely
 * informational topics without leaking a switch statement into the UI layer.
 */
export function createCourseFactory(config: CourseFactoryConfig): CourseFactory {
  const { id, topics, itemFactories, aliases = {}, topicItemMap = {}, defaultItemId } = config;
  const topicById = new Map<string, CourseTopic>(topics.map((topic) => [topic.id, topic]));
  const fallbackId = defaultItemId && itemFactories[defaultItemId]
    ? defaultItemId
    : Object.keys(itemFactories)[0] ?? '';

  /**
   * Resolves a raw identifier to a factory key or a topic identifier.
   */
  function resolve(rawId: string): { factoryKey: string | null; topic: CourseTopic | null } {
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

    listItems(): CourseTopic[] {
      return topics.map((topic) => ({ ...topic }));
    },

    hasItem(rawId: string): boolean {
      const aliased = aliases[rawId] ?? rawId;
      return Boolean(itemFactories[aliased] || topicById.has(aliased));
    },

    resolveItemId(rawId: string): string {
      const { factoryKey, topic } = resolve(rawId);
      return topic?.id ?? factoryKey ?? rawId;
    },

    createItem(rawId: string): CourseItem {
      const { factoryKey, topic } = resolve(rawId);
      const factory = factoryKey ? itemFactories[factoryKey] : null;

      if (!factory || !factoryKey) {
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
