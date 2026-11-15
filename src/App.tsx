import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { StudentAuthPortal } from './pages/StudentAuthPortal';
import { AdminDashboard } from './pages/AdminDashboard';
import { SuperAdminPortal } from './pages/SuperAdminPortal';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { AttendanceCheckInPage } from './pages/AttendanceCheckInPage';

export const App: React.FC = () => {
  return (
    <Routes>
      {/* 1. Student / Member Login and Sign Up portal */}
      <Route path="/" element={<StudentAuthPortal />} />

      {/* 2. Dedicated Event Details Page */}
      <Route path="/events/:eventId" element={<EventDetailsPage />} />

      {/* 3. QR Code Attendance Check-in */}
      <Route path="/check-in" element={<AttendanceCheckInPage />} />

      {/* 4. Club Moderator / Admin Dashboard (role === 'ADMIN') */}
      <Route path="/admin" element={<AdminDashboard />} />

      {/* 5. Super Admin Portal (Login first, then Super Admin Dashboard) */}
      <Route path="/super-admin" element={<SuperAdminPortal />} />

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
