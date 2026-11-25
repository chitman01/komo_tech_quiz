import { useEffect, useState } from 'react';
import './App.css';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { getInitData, setCurrentUserId } from './api/client';
import { Layout } from './components/Layout';
import { ToastProvider } from './components/Toast';
import { DeferralFormPage } from './pages/DeferralFormPage';
import { EquipmentPage } from './pages/EquipmentPage';
import { RequestsPage } from './pages/RequestsPage';
import type { AppUser } from './types';

export default function App() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [userId, setUserId] = useState(1);
  const [initLoading, setInitLoading] = useState(true);

  useEffect(() => {
    getInitData()
      .then((data) => {
        setUsers(data.user);
        if (data.user.length > 0) {
          setUserId(data.user[0].id);
          setCurrentUserId(data.user[0].id);
        }
      })
      .finally(() => setInitLoading(false));
  }, []);

  const currentUser = users.find((u) => u.id === userId) ?? null;

  function handleUserChange(id: number) {
    setCurrentUserId(id);
    setUserId(id);
  }

  if (initLoading) {
    return <div className="app-loading">กำลังโหลด...</div>;
  }

  return (
    <ToastProvider>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout users={users} userId={userId} onUserChange={handleUserChange} />}>
          <Route index element={<EquipmentPage key={userId} />} />
          <Route path="request/new" element={<DeferralFormPage />} />
          <Route path="requests" element={<RequestsPage key={userId} currentUser={currentUser} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ToastProvider>
  );
}
