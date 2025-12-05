import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import PharmacyDashboard from './pages/PharmacyDashboard';
import ManufacturerDashboard from './pages/ManufacturerDashboard';
import RegulatorDashboard from './pages/RegulatorDashboard';
import Login from './pages/Login';
import { useAuthStore } from './stores/authStore';

const queryClient = new QueryClient();

function App() {
    const { isAuthenticated, userRole } = useAuthStore();

    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Toaster position="top-right" />
                <Routes>
                    <Route path="/login" element={<Login />} />

                    {isAuthenticated ? (
                        <>
                            {userRole === 'pharmacy' && (
                                <Route path="/pharmacy/*" element={<PharmacyDashboard />} />
                            )}
                            {userRole === 'manufacturer' && (
                                <Route path="/manufacturer/*" element={<ManufacturerDashboard />} />
                            )}
                            {userRole === 'regulator' && (
                                <Route path="/regulator/*" element={<RegulatorDashboard />} />
                            )}
                            <Route
                                path="*"
                                element={
                                    <Navigate
                                        to={
                                            userRole === 'pharmacy' ? '/pharmacy' :
                                                userRole === 'manufacturer' ? '/manufacturer' :
                                                    '/regulator'
                                        }
                                        replace
                                    />
                                }
                            />
                        </>
                    ) : (
                        <Route path="*" element={<Navigate to="/login" replace />} />
                    )}
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

export default App;
