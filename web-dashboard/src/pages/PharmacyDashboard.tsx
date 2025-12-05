import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const mockVerificationData = [
    { date: '2024-01-01', verifications: 45, authentic: 42, suspicious: 3 },
    { date: '2024-01-02', verifications: 52, authentic: 50, suspicious: 2 },
    { date: '2024-01-03', verifications: 38, authentic: 36, suspicious: 2 },
    { date: '2024-01-04', verifications: 61, authentic: 58, suspicious: 3 },
    { date: '2024-01-05', verifications: 55, authentic: 53, suspicious: 2 },
];

function Overview() {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Verifications" value="1,234" change="+12%" />
                <StatCard title="Authentic Products" value="1,189" change="+10%" />
                <StatCard title="Suspicious Items" value="45" change="+5%" />
                <StatCard title="Inventory Items" value="856" change="+8%" />
            </div>

            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Trends</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={mockVerificationData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="verifications" stroke="#3b82f6" />
                        <Line type="monotone" dataKey="authentic" stroke="#10b981" />
                        <Line type="monotone" dataKey="suspicious" stroke="#f59e0b" />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Alerts</h3>
                <div className="space-y-3">
                    <AlertItem
                        type="warning"
                        message="Suspicious product detected: Batch #AB123456"
                        time="2 hours ago"
                    />
                    <AlertItem
                        type="info"
                        message="New recall issued for Product XYZ"
                        time="5 hours ago"
                    />
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, change }: { title: string; value: string; change: string }) {
    return (
        <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-green-600 mt-2">{change} from last month</p>
        </div>
    );
}

function AlertItem({ type, message, time }: { type: string; message: string; time: string }) {
    const bgColor = type === 'warning' ? 'bg-yellow-50' : 'bg-blue-50';
    const textColor = type === 'warning' ? 'text-yellow-800' : 'text-blue-800';

    return (
        <div className={`${bgColor} p-4 rounded-lg`}>
            <p className={`${textColor} font-medium`}>{message}</p>
            <p className="text-sm text-gray-600 mt-1">{time}</p>
        </div>
    );
}

export default function PharmacyDashboard() {
    return (
        <DashboardLayout role="pharmacy">
            <Routes>
                <Route path="/" element={<Overview />} />
                <Route path="/verify" element={<div>Verify Product Page</div>} />
                <Route path="/inventory" element={<div>Inventory Page</div>} />
                <Route path="/alerts" element={<div>Alerts Page</div>} />
            </Routes>
        </DashboardLayout>
    );
}
