import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Schedule from './pages/Schedule.jsx';
import Tasks from './pages/Tasks.jsx';
import Expenses from './pages/Expenses.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import useReminderNotifications from './hooks/useReminderNotifications.js';
import useFcmRegistration from './hooks/useFcmRegistration.js';
import { useAuth } from './context/AuthContext.jsx';
import { NAV_BY_KEY } from './navigation.js';

const PAGE_BY_KEY = {
  dashboard: Dashboard,
  schedule: Schedule,
  tasks: Tasks,
  expenses: Expenses
};

export default function App() {
  const { user } = useAuth();
  useReminderNotifications(!!user);
  useFcmRegistration();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {Object.entries(PAGE_BY_KEY).map(([key, Page]) => (
          <Route key={key} path={NAV_BY_KEY[key].path} element={<Page />} />
        ))}
      </Route>
      <Route path="*" element={<Navigate to={NAV_BY_KEY.dashboard.path} replace />} />
    </Routes>
  );
}
