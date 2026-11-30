import React, { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AIChatWidget from './components/AIChatWidget';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import HospitalsPage from './pages/HospitalsPage';
import SpecialtiesPage from './pages/SpecialtiesPage';
import BookingPage from './pages/BookingPage';
import LoginPage from './pages/LoginPage';
import PatientPortal from './pages/PatientPortal';
import DoctorPortal from './pages/DoctorPortal';
import AdminPortal from './pages/AdminPortal';
import SupplierPortal from './pages/SupplierPortal';

export default function App() {
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  const openAIWithPrompt = (text) => {
    setAiPrompt(text);
    setAiOpen(true);
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage onOpenAI={openAIWithPrompt} />} />
          <Route path="/hospitales" element={<HospitalsPage />} />
          <Route path="/especialidades" element={<SpecialtiesPage />} />
          <Route path="/agendar" element={<BookingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/portal/paciente"
            element={<ProtectedRoute roles={['paciente', 'admin']}><PatientPortal /></ProtectedRoute>}
          />
          <Route
            path="/portal/doctor"
            element={<ProtectedRoute roles={['doctor', 'admin']}><DoctorPortal /></ProtectedRoute>}
          />
          <Route
            path="/portal/admin"
            element={<ProtectedRoute roles={['admin']}><AdminPortal /></ProtectedRoute>}
          />
          <Route
            path="/portal/proveedor"
            element={<ProtectedRoute roles={['proveedor', 'admin']}><SupplierPortal /></ProtectedRoute>}
          />
        </Routes>
        <Footer />
        <AIChatWidget externalOpen={aiOpen} setExternalOpen={setAiOpen} initialPrompt={aiPrompt} />
      </BrowserRouter>
    </AuthProvider>
  );
}
