import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from '@/components/Toast';
import { Header, Footer } from '@/components/Layout';
import { useConfig } from '@/lib/useConfig';
import HomePage from '@/pages/HomePage';
import RegisterPage from '@/pages/RegisterPage';
import LookupPage from '@/pages/LookupPage';
import RosterPage from '@/pages/RosterPage';
import AdminPage from '@/pages/AdminPage';

function Shell() {
  const { config } = useConfig();

  return (
    <div className="min-h-screen flex flex-col">
      <Header tournamentName={config?.name ?? ''} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dang-ky" element={<RegisterPage />} />
          <Route path="/tra-cuu" element={<LookupPage />} />
          <Route path="/danh-sach" element={<RosterPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer
        contactName={config?.contact_name ?? 'Ban Tổ chức'}
        contactEmail={config?.contact_email ?? ''}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </ToastProvider>
  );
}
