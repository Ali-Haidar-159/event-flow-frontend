import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { SignUpPage } from './pages/SignUpPage';
import { StudentAuthPortal } from './pages/StudentAuthPortal';
import { AdminDashboard } from './pages/AdminDashboard';
import { SuperAdminPortal } from './pages/SuperAdminPortal';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { ClubDetailsPage } from './pages/ClubDetailsPage';
import { AttendanceCheckInPage } from './pages/AttendanceCheckInPage';

export const App: React.FC = () => {
  return (
    <Routes>
      {/* 1. Northern University Bangladesh Home Page with Campus Image & Details */}
      <Route path="/" element={<HomePage />} />

      {/* 2. Student & Member Portal (Logged-in Student Dashboard) */}
      <Route path="/portal" element={<StudentAuthPortal />} />

      {/* 3. Full-page Student Sign In (New page, modal na) */}
      <Route path="/signin" element={<StudentAuthPortal defaultTab="signin" />} />
      <Route path="/login" element={<StudentAuthPortal defaultTab="signin" />} />

      {/* 4. Full-page Dedicated Student Sign Up */}
      <Route path="/signup" element={<SignUpPage />} />

      {/* 5. Dedicated Event Details Page */}
      <Route path="/events/:eventId" element={<EventDetailsPage />} />

      {/* 5b. Dedicated Club Details & Events Page */}
      <Route path="/clubs/:clubId" element={<ClubDetailsPage />} />

      {/* 6. QR Code Attendance Check-in */}
      <Route path="/check-in" element={<AttendanceCheckInPage />} />

      {/* 7. Club Moderator / Admin Dashboard (role === 'ADMIN') */}
      <Route path="/admin" element={<AdminDashboard />} />

      {/* 8. Super Admin Portal (Registrar Governance) */}
      <Route path="/super-admin" element={<SuperAdminPortal />} />

      {/* Fallback route: Redirect to Home Page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
