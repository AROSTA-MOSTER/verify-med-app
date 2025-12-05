import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const batchData = [
    { month: 'Jan', batches: 45, verified: 45 },
    { month: 'Feb', batches: 52, verified: 50 },
    { month: 'Mar', batches: 48, verified: 48 },
    { month: 'Apr', batches: 61, verified: 59 },
    { month: 'May', batches: 55, verified: 54 },
];

const distributionData = [
    { name: 'Active', value: 450 },
    { name: 'Distributed', value: 320 },
    { name: 'Recalled', value: 12 },
];

const COLORS = ['#10b981', '#3b82f6', '#ef4444'];

function Overview() {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Batches" value="782" change="+15%" />
                <StatCard title="Active Batches" value="450" change="+8%" />
                <StatCard title="Blockchain Attestations" value="782" change="+15%" />
                <StatCard title="Supply Chain Partners" value="124" change="+3%" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Batch Production</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={batchData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="batches" fill="#3b82f6" />
                            <Bar dataKey="verified" fill="#10b981" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Batch Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={distributionData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {distributionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Batches</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Batch ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Blockchain</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            <BatchRow id="BT-2024-001" product="Aspirin 500mg" quantity="10,000" status="Active" verified={true} />
                            <BatchRow id="BT-2024-002" product="Ibuprofen 200mg" quantity="15,000" status="Distributed" verified={true} />
                            <BatchRow id="BT-2024-003" product="Paracetamol 500mg" quantity="20,000" status="Active" verified={true} />
                        </tbody>
                    </table>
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

function BatchRow({ id, product, quantity, status, verified }: any) {
    return (
        <tr>
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{id}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{product}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{quantity}</td>
            <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    {status}
                </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm">
                {verified ? (
                    <span className="text-green-600">✓ Verified</span>
                ) : (
                    <span className="text-gray-400">Pending</span>
                )}
            </td>
        </tr>
    );
}

export default function ManufacturerDashboard() {
    return (
        <DashboardLayout role="manufacturer">
            <Routes>
                <Route path="/" element={<Overview />} />
                <Route path="/batches" element={<div>Batches Management Page</div>} />
                <Route path="/attestations" element={<div>Blockchain Attestations Page</div>} />
                <Route path="/supply-chain" element={<div>Supply Chain Page</div>} />
            </Routes>
        </DashboardLayout>
    );
}
