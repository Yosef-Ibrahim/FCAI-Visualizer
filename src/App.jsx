import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Layout from './shared/layout/Layout';
import { LocaleProvider } from './i18n/LocaleProvider';
import { ROUTES } from './app/routes.js';

const ROUTE_COMPONENTS = new Map(
  ROUTES
    .filter((route) => route.load)
    .map((route) => [route.id, lazy(route.load)]),
);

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
              {ROUTES.map((route) => {
                const Component = ROUTE_COMPONENTS.get(route.id);
                if (!Component) return null;
                if (route.index) {
                  return <Route key={route.id} index element={<Component />} />;
                }
                const path = route.path === '*' ? '*' : route.path.replace(/^\//, '');
                return (
                  <Route
                    key={route.id}
                    path={path}
                    element={<Component {...route.props} />}
                  />
                );
              })}
            </Route>
          </Routes>
        </Suspense>
      </LocaleProvider>
      <Analytics />
    </BrowserRouter>
  );
}
