import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import Dashboard from './pages/Dashboard';
import PartnerManagement from './pages/PartnerManagement';
import SerialManagement from './pages/SerialManagement';
import RecallManagement from './pages/RecallManagement';
import SystemSettings from './pages/SystemSettings';
import Login from './pages/Login';
import Layout from './components/Layout';
import { useAuthStore } from './stores/authStore';

const queryClient = new QueryClient();

function App() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Toaster position="top-right" />
                <Routes>
                    <Route path="/login" element={<Login />} />

                    {isAuthenticated ? (
                        <Route path="/" element={<Layout />}>
                            <Route index element={<Dashboard />} />
                            <Route path="partners" element={<PartnerManagement />} />
                            <Route path="serials" element={<SerialManagement />} />
                            <Route path="recalls" element={<RecallManagement />} />
                            <Route path="settings" element={<SystemSettings />} />
                        </Route>
                    ) : (
                        <Route path="*" element={<Navigate to="/login" replace />} />
                    )}
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

export default App;
