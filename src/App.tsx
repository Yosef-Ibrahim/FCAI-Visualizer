import { Suspense, lazy } from 'react';
import type { ComponentType } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { Analytics } from '@vercel/analytics/react';
import { Skeleton } from './components/ui/skeleton';
import Layout from './shared/layout/Layout';
import { LocaleProvider } from './i18n/LocaleProvider';
import { ROUTES } from './app/routes';

const ROUTE_COMPONENTS = new Map(
  ROUTES
    .filter((route): route is typeof route & { load: NonNullable<typeof route.load> } => Boolean(route.load))
    .map((route) => [route.id, lazy(route.load as () => Promise<{ default: ComponentType<Record<string, unknown>> }>)]),
);

function RouteFallback() {
  return (
    <main className="mx-auto w-[min(100%,1480px)] min-h-full p-[clamp(20px,3vw,40px)] max-[640px]:px-4 space-y-6" aria-busy="true">
      <div aria-hidden="true" className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-2/5 max-w-96" />
        <Skeleton className="h-4 w-3/5 max-w-2xl" />
      </div>

      <div aria-hidden="true" className="flex flex-wrap gap-3">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-28" />
        <Skeleton className="h-10 w-36" />
      </div>

      <div
        aria-hidden="true"
        className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <Skeleton className="min-h-[24rem] w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    </main>
  );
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
