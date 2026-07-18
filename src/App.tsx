import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppShell } from './components/layout/AppShell';
import { Login } from './pages/Login';
import { RedefinirSenha } from './pages/RedefinirSenha';
import { Dashboard } from './pages/Dashboard';
import { Compras } from './pages/Compras';
import { Fotos } from './pages/Fotos';
import { Etapas } from './pages/Etapas';
import { Config } from './pages/Config';

function AppRoutes() {
  const { session, loading, passwordRecovery } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-brand-700">
        <span className="text-white">Carregando…</span>
      </div>
    );
  }

  if (passwordRecovery) {
    return <RedefinirSenha />;
  }

  if (!session) {
    return <Login />;
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/compras" element={<Compras />} />
        <Route path="/fotos" element={<Fotos />} />
        <Route path="/etapas" element={<Etapas />} />
        <Route path="/config" element={<Config />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
