import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CycleCalculatorPage } from './components/calculator/CycleCalculatorPage';
import { LandingPage } from './components/landing/LandingPage';
import { fetchLandingData } from './data/contentService';
import { DEFAULT_CONTENT } from './data/defaultContent';
import { LandingData } from './types/content';

export default function App() {
  const [data, setData] = useState<LandingData>(DEFAULT_CONTENT);

  useEffect(() => {
    let active = true;
    fetchLandingData().then((loaded) => {
      if (active) {
        setData(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage data={data} />} />
        <Route path="/cycle-phase-calculator" element={<CycleCalculatorPage data={data} />} />
        <Route path="/admin" element={<AdminDashboard data={data} onDataChange={setData} />} />
        <Route path="*" element={<LandingPage data={data} />} />
      </Routes>
    </BrowserRouter>
  );
}
