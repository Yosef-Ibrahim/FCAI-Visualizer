import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import { LocaleProvider } from './i18n/LocaleProvider';
import { DS_ROUTES } from './features/data-structures/routes.js';
import { GRAPH_ROUTES } from './features/graphs/routes.js';
import { TREE_ROUTES } from './features/trees/routes.js';
import { SUFFIX_ROUTES } from './features/suffix/routes.js';
import { ALGORITHM_DESIGN_ROUTES } from './features/algorithm-design/routes.js';
import { COMPRESSION_ROUTES } from './features/compression/routes.js';

const DataStructureHome = lazy(() => import('./pages/courses/DataStructure/DataStructureHome'));
const DataStructuresPage = lazy(() => import('./features/data-structures/DataStructuresPage'));
const CourseSorting = lazy(() => import('./pages/courses/DataStructure/Sorting'));
const CourseSearching = lazy(() => import('./pages/courses/DataStructure/Searching'));
const HashingPage = lazy(() => import('./features/hashing/HashingPage'));

const AdvancedHome = lazy(() => import('./pages/courses/AdvancedDataStructure/AdvancedHome'));
const SuffixPage = lazy(() => import('./features/suffix/SuffixPage'));

const AlgorithmDesignHome = lazy(() => import('./pages/courses/AlgorithmDesign/AlgorithmDesignHome'));
const AlgorithmDesignPage = lazy(() => import('./features/algorithm-design/AlgorithmDesignPage'));

const OperatingSystemsHome = lazy(() => import('./pages/courses/OperatingSystems/OperatingSystemsHome'));
const CpuScheduling = lazy(() => import('./features/scheduling/SchedulingPage'));

const InformationTheoryHome = lazy(() => import('./pages/courses/InformationTheoryCompression/InformationTheoryHome'));
const CompressionPage = lazy(() => import('./features/compression/CompressionPage.jsx'));

const TreesPage = lazy(() => import('./features/trees/TreesPage'));
const Sorting = lazy(() => import('./pages/Sorting'));
const Searching = lazy(() => import('./pages/Searching'));
const GraphsPage = lazy(() => import('./features/graphs/GraphsPage'));
const PracticePage = lazy(() => import('./features/practice/PracticePage.jsx'));
const ComparePage = lazy(() => import('./features/compare/ComparePage.jsx'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteFallback() {
  return <div className="page" aria-busy="true" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <LocaleProvider>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />

              {/* Data Structure course */}
              <Route path="courses/data-structure" element={<DataStructureHome />} />
              {DS_ROUTES.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<DataStructuresPage fixedType={route.fixedType} />}
                />
              ))}
              <Route path="courses/data-structure/sorting" element={<CourseSorting />} />
              <Route path="courses/data-structure/sorting/:algo" element={<CourseSorting />} />
              <Route path="courses/data-structure/searching" element={<CourseSearching />} />
              <Route path="courses/data-structure/searching/:algo" element={<CourseSearching />} />
              {GRAPH_ROUTES.filter((route) => route.path.startsWith('courses/')).map((route) => (
                <Route key={route.path} path={route.path} element={<GraphsPage />} />
              ))}
              <Route path="courses/data-structure/hashing" element={<HashingPage />} />

              {/* Advanced Data Structure course */}
              <Route path="courses/advanced-data-structure" element={<AdvancedHome />} />
              {TREE_ROUTES.filter((route) => route.path.startsWith('courses/')).map((route) => (
                <Route key={route.path} path={route.path} element={<TreesPage fixedType={route.fixedType} />} />
              ))}
              {SUFFIX_ROUTES.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<SuffixPage structure={route.structure} />}
                />
              ))}

              {/* Algorithm Analysis & Design course */}
              <Route path="courses/algorithms" element={<AlgorithmDesignHome />} />
              {ALGORITHM_DESIGN_ROUTES.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<AlgorithmDesignPage family={route.family} />}
                />
              ))}

              {/* Operating Systems course */}
              <Route path="courses/operating-systems" element={<OperatingSystemsHome />} />
              <Route path="courses/operating-systems/cpu-scheduling" element={<CpuScheduling />} />
              <Route path="courses/operating-systems/cpu-scheduling/:algo" element={<CpuScheduling />} />

              {/* Information Theory & Data Compression course */}
              <Route path="courses/information-theory-compression" element={<InformationTheoryHome />} />
              {COMPRESSION_ROUTES.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<CompressionPage part={route.part} />}
                />
              ))}

              {/* Legacy top-level routes */}
              {TREE_ROUTES.filter((route) => !route.path.startsWith('courses/')).map((route) => (
                <Route key={route.path} path={route.path} element={<TreesPage />} />
              ))}
              <Route path="sorting" element={<Sorting />} />
              <Route path="sorting/:algo" element={<Sorting />} />
              <Route path="searching" element={<Searching />} />
              <Route path="searching/:algo" element={<Searching />} />
              {GRAPH_ROUTES.filter((route) => !route.path.startsWith('courses/')).map((route) => (
                <Route key={route.path} path={route.path} element={<GraphsPage />} />
              ))}

              {/* Learning tools */}
              <Route path="practice" element={<PracticePage />} />
              <Route path="compare" element={<ComparePage />} />

              {/* About & team */}
              <Route path="about" element={<About />} />
              <Route path="team" element={<About />} />

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </LocaleProvider>
      <Analytics />
    </BrowserRouter>
  );
}
