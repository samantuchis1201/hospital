import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import LoginPage from '../pages/LoginPage';
import { fmtMXN } from '../services/api';

describe('Hospitales Valmont — Frontend Tests (RTL)', () => {
  test('fmtMXN formatea montos en pesos mexicanos correctamente', () => {
    expect(fmtMXN(1530)).toContain('1,530.00 MXN');
  });

  test('Navbar muestra marca Hospitales Valmont, promo 15% y botón Iniciar Sesión', () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </AuthProvider>
    );
    expect(screen.getByText(/Hospitales Valmont/i)).toBeInTheDocument();
    expect(screen.getByText(/15% de descuento automático/i)).toBeInTheDocument();
    expect(screen.getByText(/Iniciar Sesión/i)).toBeInTheDocument();
  });

  test('LoginPage ofrece acceso rápido a los 4 portales de roles', () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthProvider>
    );
    expect(screen.getByText(/Portal Paciente/i)).toBeInTheDocument();
    expect(screen.getByText(/Portal Doctor/i)).toBeInTheDocument();
    expect(screen.getByText(/Portal Admin/i)).toBeInTheDocument();
    expect(screen.getByText(/Portal Proveedor/i)).toBeInTheDocument();
  });
});
