import { Routes, Route, Navigate } from 'react-router-dom';
import { useAdminStore } from './store/adminStore';
import AdminLayout from './components/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import OnboardingPage from './pages/OnboardingPage';
import CustomersPage from './pages/CustomersPage';
import CompliancePage from './pages/CompliancePage';
import SARFilingPage from './pages/SARFilingPage';
import EscalationsPage from './pages/EscalationsPage';
import AuditLogPage from './pages/AuditLogPage';
import AlertQueuePage from './pages/AlertQueuePage';
import TxnMonitorPage from './pages/TxnMonitorPage';
import FraudCasesPage from './pages/FraudCasesPage';
import RiskReportsPage from './pages/RiskReportsPage';
import TxnQueuePage from './pages/TxnQueuePage';
import SupportQueuePage from './pages/SupportQueuePage';
import TopupStationPage from './pages/TopupStationPage';
import ReconciliationPage from './pages/ReconciliationPage';
import UserManagementPage from './pages/UserManagementPage';
import SystemConfigPage from './pages/SystemConfigPage';
import SystemHealthPage from './pages/SystemHealthPage';

function RequireAuth({ children }: { children: JSX.Element }) {
  const token = useAdminStore((state) => state.token);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="onboarding" element={<OnboardingPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="compliance" element={<CompliancePage />} />
        <Route path="sar" element={<SARFilingPage />} />
        <Route path="escalations" element={<EscalationsPage />} />
        <Route path="audit" element={<AuditLogPage />} />
        <Route path="alerts" element={<AlertQueuePage />} />
        <Route path="txn-monitor" element={<TxnMonitorPage />} />
        <Route path="fraud" element={<FraudCasesPage />} />
        <Route path="risk-reports" element={<RiskReportsPage />} />
        <Route path="txn-queue" element={<TxnQueuePage />} />
        <Route path="support" element={<SupportQueuePage />} />
        <Route path="topup" element={<TopupStationPage />} />
        <Route path="reconciliation" element={<ReconciliationPage />} />
        <Route path="user-management" element={<UserManagementPage />} />
        <Route path="system-config" element={<SystemConfigPage />} />
        <Route path="system-health" element={<SystemHealthPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
