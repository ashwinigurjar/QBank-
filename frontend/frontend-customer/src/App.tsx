import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute from './components/auth/PrivateRoute'
import KycGate from './components/auth/KycGate'
import AppShell from './components/layout/AppShell'
import AuthPage from './pages/AuthPage'
import OnboardingWizardPage from './pages/OnboardingWizardPage'
import AccountSwitcherPage from './pages/AccountSwitcherPage'
import KycStatusPage from './pages/KycStatusPage'
import DashboardPage from './pages/DashboardPage'
import ActivityPage from './pages/ActivityPage'
import PaymentsHubPage from './pages/PaymentsHubPage'
import PaySomeonePage from './pages/PaySomeonePage'
import ExchangePage from './pages/ExchangePage'
import RequestMoneyPage from './pages/RequestMoneyPage'
import PayeesPage from './pages/PayeesPage'
import CardsPage from './pages/CardsPage'
import StatementsPage from './pages/StatementsPage'
import InsightsPage from './pages/InsightsPage'
import ProfilePage from './pages/ProfilePage'
import TeamPage from './pages/TeamPage'

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* Public routes */}
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/onboarding" element={<OnboardingWizardPage />} />

        {/* Protected: account switcher (no KYC gate needed) */}
        <Route
          path="/select-account"
          element={
            <PrivateRoute>
              <AccountSwitcherPage />
            </PrivateRoute>
          }
        />

        {/* Protected: KYC status page */}
        <Route
          path="/kyc-status"
          element={
            <PrivateRoute>
              <KycStatusPage />
            </PrivateRoute>
          }
        />

        {/* Protected + KYC approved: main app */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <KycGate>
                <AppShell />
              </KycGate>
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="payments" element={<PaymentsHubPage />} />
          <Route path="payments/send" element={<PaySomeonePage />} />
          <Route path="exchange" element={<ExchangePage />} />
          <Route path="request" element={<RequestMoneyPage />} />
          <Route path="payees" element={<PayeesPage />} />
          <Route path="cards" element={<CardsPage />} />
          <Route path="statements" element={<StatementsPage />} />
          <Route path="insights" element={<InsightsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="team" element={<TeamPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
