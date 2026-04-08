import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { LandingPage } from "@/pages/LandingPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { ScenarioPage } from "@/pages/ScenarioPage";
import { ResultsPage } from "@/pages/ResultsPage";

function LoadingFallback() {
  return (
    <div
      className="flex items-center justify-center h-screen"
      style={{ background: "#0A0F1C" }}
    >
      <div
        className="text-indigo-400 text-sm animate-pulse"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        Loading IncidentIQ...
      </div>
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/scenario/:id" element={<ScenarioPage />} />
        <Route path="/results/:id" element={<ResultsPage />} />
      </Routes>
    </Suspense>
  );
}

export default App;
