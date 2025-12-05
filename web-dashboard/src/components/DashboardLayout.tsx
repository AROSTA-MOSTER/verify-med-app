import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

interface DashboardLayoutProps {
    children: ReactNode;
    role: 'pharmacy' | 'manufacturer' | 'regulator';
}

const navigationConfig = {
    pharmacy: [
        { name: 'Overview', path: '/pharmacy' },
        { name: 'Verify Product', path: '/pharmacy/verify' },
        { name: 'Inventory', path: '/pharmacy/inventory' },
        { name: 'Alerts', path: '/pharmacy/alerts' },
    ],
    manufacturer: [
        { name: 'Overview', path: '/manufacturer' },
        { name: 'Batches', path: '/manufacturer/batches' },
        { name: 'Attestations', path: '/manufacturer/attestations' },
        { name: 'Supply Chain', path: '/manufacturer/supply-chain' },
    ],
    regulator: [
        { name: 'Overview', path: '/regulator' },
        { name: 'Reports', path: '/regulator/reports' },
        { name: 'Recalls', path: '/regulator/recalls' },
        { name: 'Analytics', path: '/regulator/analytics' },
        { name: 'Partners', path: '/regulator/partners' },
    ],
};

export default function DashboardLayout({ children, role }: DashboardLayoutProps) {
    const location = useLocation();
    const { user, logout } = useAuthStore();
    const navigation = navigationConfig[role];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Navigation */}
            <nav className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex">
                            <div className="flex-shrink-0 flex items-center">
                                <h1 className="text-2xl font-bold text-blue-600">PharmaVerify</h1>
                            </div>
                            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                                {navigation.map((item) => {
                                    const isActive = location.pathname === item.path;
                                    return (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${isActive
                                                    ? 'border-blue-500 text-gray-900'
                                                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                                }`}
                                        >
                                            {item.name}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="text-sm">
                                <p className="font-medium text-gray-900">{user?.name}</p>
                                <p className="text-gray-500 capitalize">{role}</p>
                            </div>
                            <button
                                onClick={logout}
                                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    {children}
                </div>
            </main>
        </div>
    );
}
