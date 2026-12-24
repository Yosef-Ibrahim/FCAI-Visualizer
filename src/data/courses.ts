import {
  Binary,
  Compass,
  Cpu,
  Database,
  FileArchive,
  GitBranch,
  Grid3x3,
  HardDrive,
  Hash,
  Image,
  Layers3,
  ListOrdered,
  Network,
  Search,
  Table2,
  Workflow,
  Zap,
} from 'lucide-react';
import { osProcessTopics } from '../features/os-processes/topics';
import { computerOrganizationTopics } from '../features/computer-organization/topics';

// Catalog content only. Route paths, nav labels and icons live in the route
// tables (`src/app/routes.js`); `topicRoute()` joins the two by course/topic id.
export const dataStructureCourse = {
  id: 'data-structure',
  heroArt: 'data-structures',
  title: 'Data Structure',
  eyebrow: 'Core course',
  description: 'Build a strong foundation in the structures and algorithms that power modern software. Explore each concept through an interactive visualizer.',
  icon: Layers3,
  color: 'blue',
  lessonCount: 8,
  topics: [
    {
      id: 'arrays',
      title: 'Arrays',
      description: 'Understand indexed storage, access, updates, and common array operations.',
      icon: Binary,
      tags: ['Indexing', 'Insertion', 'Deletion'],
    },
    {
      id: 'stacks',
      title: 'Stacks',
      description: 'Explore last-in, first-out behavior with push, pop, and peek operations.',
      icon: Layers3,
      tags: ['LIFO', 'Push', 'Pop'],
    },
    {
      id: 'queues',
      title: 'Queues',
      description: 'See how first-in, first-out structures manage data and scheduling.',
      icon: Workflow,
      tags: ['FIFO', 'Enqueue', 'Dequeue'],
    },
    {
      id: 'linked-lists',
      title: 'Linked Lists',
      description: 'Follow node connections in singly, doubly, circular, and ordered lists.',
      icon: GitBranch,
      tags: ['Nodes', 'Pointers', 'Variants'],
    },
    {
      id: 'sorting',
      title: 'Sorting Algorithms',
      description: 'Compare how sorting strategies order data, one operation at a time.',
      icon: ListOrdered,
      tags: ['8 algorithms', 'Step controls', 'Code'],
    },
    {
      id: 'searching',
      title: 'Searching Algorithms',
      description: 'Trace linear, binary, and jump search to find values efficiently.',
      icon: Search,
      tags: ['3 algorithms', 'Sorted data', 'Complexity'],
    },
    {
      id: 'graphs',
      title: 'Graphs',
      description: 'Model connected data and explore traversals and shortest paths.',
      icon: Network,
      tags: ['BFS', 'DFS', 'Dijkstra'],
    },
    {
      id: 'hashing',
      title: 'Hashing',
      description: 'Map keys into buckets and trace chaining, probing, tombstones, and rehashing.',
      icon: Hash,
      tags: ['Chaining', 'Open addressing', 'Rehashing'],
    },
  ],
};

export const advancedDataStructureCourse = {
  id: 'advanced-data-structure',
  heroArt: 'advanced-structures',
  title: 'Advanced Data Structure',
  eyebrow: 'Advanced course',
  description: 'Study hierarchical and prefix-based structures that keep data organized as collections grow.',
  icon: GitBranch,
  color: 'gold',
  lessonCount: 14,
  topics: [
    {
      id: 'trees',
      title: 'Binary Search Trees',
      description: 'Insert, find, and remove values while exploring tree traversals.',
      icon: GitBranch,
      tags: ['BST', 'Traversals', 'Search'],
    },
    {
      id: 'avl-tree',
      title: 'AVL Tree',
      description: 'See how self-balancing rotations preserve logarithmic tree height.',
      icon: GitBranch,
      tags: ['Self-balancing', 'Rotations', 'Height'],
    },
    {
      id: 'red-black-tree',
      title: 'Red-Black Tree',
      description: 'Explore node coloring, insertion fix-ups, and balanced search paths.',
      icon: GitBranch,
      tags: ['Color rules', 'Rotations', 'Balancing'],
    },
    {
      id: 'b-tree',
      title: 'B-Tree',
      description: 'Explore multi-key nodes, promoted split keys, predecessor deletion, borrowing, and merging.',
      icon: GitBranch,
      tags: ['Order 3', 'Split & promote', 'Delete & rebalance'],
    },
    {
      id: 'trie',
      title: 'Trie',
      description: 'Insert words and watch shared prefixes grow into a searchable character tree.',
      icon: GitBranch,
      tags: ['Prefix tree', 'Word insertion', 'O(L) lookup'],
    },
    {
      id: 'segment-tree',
      title: 'Segment Tree',
      description: 'Build a tree over an array and trace range queries, point updates, and lazy range updates.',
      icon: GitBranch,
      tags: ['Range query', 'Lazy propagation', 'Point & range updates'],
    },
    {
      id: 'interval-tree',
      title: 'Interval Tree',
      description: 'Store ranges and trace overlap queries through augmented max endpoints.',
      icon: GitBranch,
      tags: ['Range search', 'Max endpoint', 'AVL / red-black / BST'],
    },
    {
      id: 'suffix-trie',
      title: 'Suffix Trie',
      description: 'Index every suffix of a string to trace fast substring matching and occurrences.',
      icon: GitBranch,
      tags: ['All suffixes', 'Substring search', 'O(n²) nodes'],
    },
    {
      id: 'suffix-tree',
      title: 'Suffix Tree',
      description: 'Compress unary chains into labeled edges to shrink suffix storage to linear node count.',
      icon: GitBranch,
      tags: ['Path compression', 'Edge labels', 'O(n) nodes'],
    },
    {
      id: 'suffix-array',
      title: 'Suffix Array',
      description: 'Sort suffix offsets lexicographically, compute LCP with Kasai, and binary-search patterns.',
      icon: Table2,
      tags: ['Sorted suffixes', 'Kasai LCP', 'Binary search'],
    },
    {
      id: 'range-tree',
      title: 'Range Tree',
      description: 'Split a 2D query rectangle into canonical x-nodes, then binary-search the y-sorted list at every one.',
      icon: GitBranch,
      tags: ['2D range queries', 'Canonical nodes', 'y-lists'],
    },
    {
      id: 'kd-tree',
      title: 'Kd Tree',
      description: 'Store points in the leaves behind alternating x/y separators and prune whole subtrees with each query rectangle.',
      icon: Network,
      tags: ['2D tree', 'Splitting lines', 'Pruning'],
    },
    {
      id: 'disjoint-sets',
      title: 'Disjoint Sets',
      description: 'Union and find on parent trees, with the weight rule keeping every tree height logarithmic.',
      icon: Workflow,
      tags: ['Union-find', 'Weight rule', 'find / union'],
    },
    {
      id: 'bloom-filter',
      title: 'Bloom Filter',
      description: 'Set k bits per inserted item and answer membership as absent or maybe present, never a false negative.',
      icon: Hash,
      tags: ['Bits & hashes', 'False positives', 'Membership'],
    },
  ],
};

export const algorithmDesignCourse = {
  id: 'algorithms',
  heroArt: 'algorithms',
  title: 'Algorithm Analysis & Design',
  eyebrow: 'Algorithms course',
  description: 'Master core problem-solving paradigms by stepping through dynamic programming recurrences and greedy decision rules.',
  icon: Compass,
  color: 'emerald',
  lessonCount: 2,
  topics: [
    {
      id: 'dynamic-programming',
      title: 'Dynamic Programming',
      description: 'Fill 1D and 2D recurrence tables, inspect subproblem dependencies, and trace optimal solutions.',
      icon: Grid3x3,
      tags: ['0/1 Knapsack', 'LCS', 'Coin Change'],
    },
    {
      id: 'greedy',
      title: 'Greedy Algorithms',
      description: 'Apply locally optimal choices to intervals, fractional knapsack, and coin change counterexamples.',
      icon: Zap,
      tags: ['Activity selection', 'Fractional knapsack', 'Counterexamples'],
    },
  ],
};

export const operatingSystemsCourse = {
  id: 'operating-systems',
  heroArt: 'operating-systems',
  title: 'Operating Systems',
  eyebrow: 'Systems course',
  description: 'Explore how an operating system schedules processes and how those processes communicate, share resources, and get stuck.',
  icon: Cpu,
  color: 'coral',
  lessonCount: 1 + osProcessTopics.length,
  topics: [
    {
      id: 'cpu-scheduling',
      title: 'CPU Scheduling',
      description: 'Trace FCFS, SJF, SRTF, Priority, Round Robin, MLQ, and MLFQ with Gantt charts, metrics, and 5-language code tracing.',
      icon: Cpu,
      tags: ['7 schedulers', 'Gantt & queues', 'Code tracing'],
    },
    ...osProcessTopics.map((topic) => ({ ...topic, tags: [...topic.tags] })),
  ],
};

export const informationTheoryCourse = {
  id: 'information-theory-compression',
  heroArt: 'compression',
  title: 'Information Theory & Data Compression',
  eyebrow: 'Compression course',
  description: 'Explore lossless and lossy compression through interactive algorithm visualizations, from exact recovery to quantized signal and image reconstruction.',
  icon: FileArchive,
  color: 'violet',
  lessonCount: 2,
  topics: [
    {
      id: 'lossless-compression',
      title: 'Lossless Compression',
      description: 'Compress data without losing information, then reconstruct the original input exactly.',
      icon: FileArchive,
      tags: ['Exact recovery', 'LZ77', 'Interactive'],
    },
    {
      id: 'lossy-compression',
      title: 'Lossy Compression',
      description: 'Explore predictive coding and DCT quantization through interactive, step-by-step signal and image examples.',
      icon: Image,
      tags: ['DPCM', 'Linear prediction', 'DCT + quantization'],
    },
  ],
};

export const fileManagementCourse = {
  id: 'file-management',
  heroArt: 'file-management',
  title: 'File Management & Processing',
  eyebrow: 'Storage course',
  description: 'Trace physical byte serialization, inline AVAIL LIST space reclamation, primary and secondary inverted-list indexing, and late vs. early binding on one unified canvas.',
  icon: HardDrive,
  color: 'teal',
  lessonCount: 1,
  topics: [
    {
      id: 'workbench',
      title: 'Unified File Workbench',
      description: 'Inspect entry-sequenced data slots, inline * AVAIL tombstones, physical byte tape, primary index binary search, and linked secondary inverted lists together.',
      icon: Database,
      tags: ['Byte tape', '* AVAIL LIST', 'Primary & Secondary'],
    },
  ],
};

export const computerOrganizationCourse = {
  id: 'computer-organization',
  heroArt: 'computer-organization',
  title: 'Computer Organization',
  eyebrow: 'Architecture course',
  description: 'Walk one MIPS instruction across the single-cycle datapath, then pipeline the whole program: control signals, stage occupancy, forwarding, stalls, and the speedup the hazards leave.',
  icon: Cpu,
  color: 'teal',
  lessonCount: computerOrganizationTopics.length,
  topics: computerOrganizationTopics.map((topic) => ({
    id: topic.id,
    title: topic.title,
    description: topic.description,
    icon: topic.icon,
    tags: [...topic.tags],
  })),
};

/** Course catalog in display order (home + sidebar derive from this array). */
export const COURSES = Object.freeze([
  dataStructureCourse,
  advancedDataStructureCourse,
  algorithmDesignCourse,
  operatingSystemsCourse,
  informationTheoryCourse,
  fileManagementCourse,
  computerOrganizationCourse,
]);

export type Course = (typeof COURSES)[number];
export type CourseTopic = Course['topics'][number];
