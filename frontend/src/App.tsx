import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import QuestionBankPage from './pages/QuestionBankPage'
import QuestionFormPage from './pages/QuestionFormPage'
import ExamsPage from './pages/ExamsPage'
import ExamFormPage from './pages/ExamFormPage'
import TakeExamPage from './pages/TakeExamPage'
import AnalyticsPage from './pages/AnalyticsPage'
import ProfilePage from './pages/ProfilePage'
import TeamPage from './pages/TeamPage'
import AppLayout from './components/AppLayout'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token)
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Full-screen exam flow — no sidebar */}
      <Route
        path="/exams/:id/take"
        element={
          <RequireAuth>
            <TakeExamPage />
          </RequireAuth>
        }
      />

      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="questions" element={<QuestionBankPage />} />
        <Route path="questions/new" element={<QuestionFormPage />} />
        <Route path="questions/:id/edit" element={<QuestionFormPage />} />
        <Route path="exams" element={<ExamsPage />} />
        <Route path="exams/new" element={<ExamFormPage />} />
        <Route path="exams/:id/edit" element={<ExamFormPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="team" element={<TeamPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
