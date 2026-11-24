import { useState } from 'react';
import './App.css';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { setCurrentUserId } from './api/client';
import { Layout } from './components/Layout';
import { DeferralFormPage } from './pages/DeferralFormPage';
import { EquipmentPage } from './pages/EquipmentPage';
import { RequestsPage } from './pages/RequestsPage';
import type { AppUser } from './types';

const USERS: AppUser[] = [
  { id: 1, username: 'somchai.t',  fullName: 'Somchai Thongdee',   role: 'requester' },
  { id: 2, username: 'nattaya.p',  fullName: 'Nattaya Pornsawan',  role: 'requester' },
  { id: 3, username: 'wichai.k',   fullName: 'Wichai Kaewsri',     role: 'supervisor' },
  { id: 4, username: 'pensri.m',   fullName: 'Pensri Maneerat',    role: 'supervisor' },
  { id: 5, username: 'anan.s',     fullName: 'Anan Siriwat',       role: 'department_manager' },
];

export default function App() {
  const [userId, setUserId] = useState(1);
  const currentUser = USERS.find((u) => u.id === userId) ?? null;

  function handleUserChange(id: number) {
    setCurrentUserId(id);
    setUserId(id);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout userId={userId} onUserChange={handleUserChange} />}>
          <Route index element={<EquipmentPage />} />
          <Route path="request/new" element={<DeferralFormPage />} />
          <Route path="requests" element={<RequestsPage currentUser={currentUser} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
