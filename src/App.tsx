import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LandingPage } from './components/landing/LandingPage';
import { DEFAULT_CONTENT } from './data/defaultContent';
import { LandingData } from './types/content';

const CycleCalculatorPage = lazy(() =>
  import('./components/calculator/CycleCalculatorPage').then((mod) => ({
    default: mod.CycleCalculatorPage,
  }))
);

const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((mod) => ({
    default: mod.AdminDashboard,
  }))
);

function RouteLoadingFallback({ tone = 'blush' }: { tone?: 'blush' | 'slate' }) {
  return (
    <div
      className={`min-h-screen flex items-center justify-center ${
        tone === 'slate' ? 'bg-[#F8FAFC] text-[#475569]' : 'bg-[#FFF1F5] text-[#5E364D]'
      }`}
    >
      <p className="text-sm font-medium">Loading...</p>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState<LandingData>(DEFAULT_CONTENT);

  useEffect(() => {
    let active = true;
    import('./data/contentService')
      .then(({ fetchLandingData }) => fetchLandingData())
      .then((loaded) => {
        if (active && loaded.source === 'supabase') {
          setData(loaded);
        }
      })
      .catch(() => {
        // Retain DEFAULT_CONTENT cleanly when remote fetch fails or is unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage data={data} />} />
        <Route
          path="/cycle-phase-calculator"
          element={
            <Suspense fallback={<RouteLoadingFallback tone="blush" />}>
              <CycleCalculatorPage data={data} />
            </Suspense>
          }
        />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<RouteLoadingFallback tone="slate" />}>
              <AdminDashboard data={data} onDataChange={setData} />
            </Suspense>
          }
        />
        <Route path="*" element={<LandingPage data={data} />} />
      </Routes>
    </BrowserRouter>
  );
}
