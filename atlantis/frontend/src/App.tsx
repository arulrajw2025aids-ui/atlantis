import { Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import MapView from "./pages/MapView";
import SonarAnalysis from "./pages/SonarAnalysis";
import RiskCenter from "./pages/RiskCenter";
import CleanupPlanner from "./pages/CleanupPlanner";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="sonar" element={<SonarAnalysis />} />
        <Route path="map" element={<MapView />} />
        <Route path="risk" element={<RiskCenter />} />
        <Route path="cleanup" element={<CleanupPlanner />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
