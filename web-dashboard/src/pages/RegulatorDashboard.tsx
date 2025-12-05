import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const complianceData = [
    { month: 'Jan', compliant: 95, nonCompliant: 5 },
    { month: 'Feb', compliant: 97, nonCompliant: 3 },
    { month: 'Mar', compliant: 94, nonCompliant: 6 },
    { month: 'Apr', compliant: 98, nonCompliant: 2 },
    { month: 'May', compliant: 96, nonCompliant: 4 },
];

const reportData = [
    { type: 'Counterfeit', count: 12 },
    { type: 'Suspicious', count: 28 },
    { type: 'Packaging', count: 15 },
    { type: 'Expired', count: 8 },
];

function Overview() {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Reports" value="1,456" change="+8%" />
                <StatCard title="Active Recalls" value="3" change="-25%" />
                <StatCard title="Compliance Rate" value="96.2%" change="+2%" />
                <StatCard title="Registered Partners" value="342" change="+12%" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Trends</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={complianceData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="compliant" stroke="#10b981" />
                            <Line type="monotone" dataKey="nonCompliant" stroke="#ef4444" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Categories</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={reportData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="type" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="count" fill="#3b82f6" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Recalls</h3>
                <div className="space-y-4">
                    <RecallItem
                        product="Medication ABC 100mg"
                        batchId="BT-2024-045"
                        reason="Packaging defect"
                        date="2024-01-15"
                        severity="Medium"
                    />
                    <RecallItem
                        product="Syrup XYZ 50ml"
                        batchId="BT-2024-032"
                        reason="Contamination risk"
                        date="2024-01-10"
                        severity="High"
                    />
                    <RecallItem
                        product="Tablet DEF 250mg"
                        batchId="BT-2024-028"
                        reason="Labeling error"
                        date="2024-01-08"
                        severity="Low"
                    />
                </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Crowdsourced Reports</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Report ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            <ReportRow id="RPT-001" product="Aspirin 500mg" type="Suspicious" status="Under Review" date="2024-01-20" />
                            <ReportRow id="RPT-002" product="Ibuprofen 200mg" type="Counterfeit" status="Confirmed" date="2024-01-19" />
                            <ReportRow id="RPT-003" product="Paracetamol 500mg" type="Packaging" status="Resolved" date="2024-01-18" />
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, change }: { title: string; value: string; change: string }) {
    const isPositive = change.startsWith('+');
    const colorClass = title.includes('Recalls') ? (isPositive ? 'text-red-600' : 'text-green-600') : 'text-green-600';

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            <p className={`text-sm ${colorClass} mt-2`}>{change} from last month</p>
        </div>
    );
}

function RecallItem({ product, batchId, reason, date, severity }: any) {
    const severityColors = {
        High: 'bg-red-100 text-red-800',
        Medium: 'bg-yellow-100 text-yellow-800',
        Low: 'bg-blue-100 text-blue-800',
    };

    return (
        <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-start">
                <div>
                    <h4 className="font-semibold text-gray-900">{product}</h4>
                    <p className="text-sm text-gray-600 mt-1">Batch: {batchId}</p>
                    <p className="text-sm text-gray-600">Reason: {reason}</p>
                </div>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${severityColors[severity as keyof typeof severityColors]}`}>
                    {severity}
                </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">Issued: {date}</p>
        </div>
    );
}

function ReportRow({ id, product, type, status, date }: any) {
    const statusColors: any = {
        'Under Review': 'bg-yellow-100 text-yellow-800',
        'Confirmed': 'bg-red-100 text-red-800',
        'Resolved': 'bg-green-100 text-green-800',
    };

    return (
        <tr>
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{id}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{product}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{type}</td>
            <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[status]}`}>
                    {status}
                </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{date}</td>
        </tr>
    );
}

export default function RegulatorDashboard() {
    return (
        <DashboardLayout role="regulator">
            <Routes>
                <Route path="/" element={<Overview />} />
                <Route path="/reports" element={<div>Reports Management Page</div>} />
                <Route path="/recalls" element={<div>Recalls Management Page</div>} />
                <Route path="/analytics" element={<div>Analytics Page</div>} />
                <Route path="/partners" element={<div>Partners Management Page</div>} />
            </Routes>
        </DashboardLayout>
    );
}
