export default function Dashboard() {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Admin Dashboard</h2>
                <p className="text-gray-600 mt-1">System overview and quick actions</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Partners"
                    value="342"
                    change="+12%"
                    icon="🏢"
                    color="blue"
                />
                <StatCard
                    title="Active Batches"
                    value="1,234"
                    change="+8%"
                    icon="📦"
                    color="green"
                />
                <StatCard
                    title="Active Recalls"
                    value="3"
                    change="-25%"
                    icon="⚠️"
                    color="red"
                />
                <StatCard
                    title="Serial Numbers"
                    value="45.2K"
                    change="+15%"
                    icon="🔢"
                    color="purple"
                />
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <ActionButton
                        icon="➕"
                        title="Add Partner"
                        description="Register new organization"
                        href="/partners"
                    />
                    <ActionButton
                        icon="🏷️"
                        title="Generate Serials"
                        description="Create batch serial numbers"
                        href="/serials"
                    />
                    <ActionButton
                        icon="📢"
                        title="Issue Recall"
                        description="Publish product recall"
                        href="/recalls"
                    />
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                    <ActivityItem
                        icon="🏢"
                        title="New partner registered"
                        description="PharmaCorp Ltd. - Manufacturer"
                        time="2 hours ago"
                    />
                    <ActivityItem
                        icon="📦"
                        title="Batch attestation created"
                        description="Batch BT-2024-001 verified on blockchain"
                        time="4 hours ago"
                    />
                    <ActivityItem
                        icon="⚠️"
                        title="Recall issued"
                        description="Product ABC recalled - packaging defect"
                        time="1 day ago"
                    />
                    <ActivityItem
                        icon="🔢"
                        title="Serial numbers generated"
                        description="10,000 serials for Batch BT-2024-002"
                        time="2 days ago"
                    />
                </div>
            </div>

            {/* System Health */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
                    <div className="space-y-3">
                        <HealthItem label="API Gateway" status="healthy" uptime="99.9%" />
                        <HealthItem label="Blockchain Relayer" status="healthy" uptime="99.8%" />
                        <HealthItem label="AI Service" status="healthy" uptime="99.7%" />
                        <HealthItem label="Database" status="healthy" uptime="100%" />
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Blockchain Stats</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Total Transactions</span>
                            <span className="font-semibold">1,234</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Pending Confirmations</span>
                            <span className="font-semibold">3</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Failed Transactions</span>
                            <span className="font-semibold">0</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Network</span>
                            <span className="font-semibold text-green-600">Cardano Mainnet</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, change, icon, color }: any) {
    const colorClasses = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-green-50 text-green-600',
        red: 'bg-red-50 text-red-600',
        purple: 'bg-purple-50 text-purple-600',
    };

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-lg ${colorClasses[color]} flex items-center justify-center text-2xl`}>
                    {icon}
                </div>
                <span className="text-sm text-green-600 font-medium">{change}</span>
            </div>
            <p className="text-sm text-gray-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
    );
}

function ActionButton({ icon, title, description, href }: any) {
    return (
        <a
            href={href}
            className="block p-4 border-2 border-gray-200 rounded-lg hover:border-indigo-500 hover:shadow-md transition-all"
        >
            <div className="text-3xl mb-2">{icon}</div>
            <h4 className="font-semibold text-gray-900 mb-1">{title}</h4>
            <p className="text-sm text-gray-600">{description}</p>
        </a>
    );
}

function ActivityItem({ icon, title, description, time }: any) {
    return (
        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl">{icon}</div>
            <div className="flex-1">
                <p className="font-medium text-gray-900">{title}</p>
                <p className="text-sm text-gray-600">{description}</p>
                <p className="text-xs text-gray-500 mt-1">{time}</p>
            </div>
        </div>
    );
}

function HealthItem({ label, status, uptime }: any) {
    return (
        <div className="flex items-center justify-between">
            <span className="text-gray-700">{label}</span>
            <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">{uptime}</span>
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            </div>
        </div>
    );
}
