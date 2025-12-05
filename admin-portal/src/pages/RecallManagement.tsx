import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

interface Recall {
    id: string;
    batchNumber: string;
    productName: string;
    manufacturer: string;
    reason: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    status: 'active' | 'resolved' | 'cancelled';
    affectedQuantity: number;
    issuedBy: string;
    issuedAt: string;
    resolvedAt?: string;
    instructions: string;
    blockchainTxHash?: string;
}

const mockRecalls: Recall[] = [
    {
        id: '1',
        batchNumber: 'BT-2024-045',
        productName: 'Medication ABC 100mg',
        manufacturer: 'PharmaCorp Ltd.',
        reason: 'Packaging defect detected',
        severity: 'medium',
        status: 'active',
        affectedQuantity: 5000,
        issuedBy: 'Admin User',
        issuedAt: '2024-01-15',
        instructions: 'Return all units to manufacturer. Do not dispense.',
        blockchainTxHash: '0xabc123...',
    },
    {
        id: '2',
        batchNumber: 'BT-2024-032',
        productName: 'Syrup XYZ 50ml',
        manufacturer: 'MediPharma Inc.',
        reason: 'Contamination risk',
        severity: 'high',
        status: 'active',
        affectedQuantity: 8000,
        issuedBy: 'Admin User',
        issuedAt: '2024-01-10',
        instructions: 'Immediate recall. Quarantine all units. Contact manufacturer.',
        blockchainTxHash: '0xdef456...',
    },
    {
        id: '3',
        batchNumber: 'BT-2024-028',
        productName: 'Tablet DEF 250mg',
        manufacturer: 'HealthCare Co.',
        reason: 'Labeling error',
        severity: 'low',
        status: 'resolved',
        affectedQuantity: 2000,
        issuedBy: 'Admin User',
        issuedAt: '2024-01-08',
        resolvedAt: '2024-01-20',
        instructions: 'Relabel products with correct dosage information.',
    },
];

export default function RecallManagement() {
    const [recalls, setRecalls] = useState<Recall[]>(mockRecalls);
    const [showIssueModal, setShowIssueModal] = useState(false);
    const [selectedRecall, setSelectedRecall] = useState<Recall | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>('all');

    const filteredRecalls = filterStatus === 'all'
        ? recalls
        : recalls.filter(r => r.status === filterStatus);

    const handleResolve = (recallId: string) => {
        if (confirm('Mark this recall as resolved?')) {
            setRecalls(recalls.map(r =>
                r.id === recallId ? {
                    ...r,
                    status: 'resolved' as const,
                    resolvedAt: new Date().toISOString().split('T')[0]
                } : r
            ));
            toast.success('Recall marked as resolved');
        }
    };

    const handleCancel = (recallId: string) => {
        if (confirm('Cancel this recall? This action cannot be undone.')) {
            setRecalls(recalls.map(r =>
                r.id === recallId ? { ...r, status: 'cancelled' as const } : r
            ));
            toast.success('Recall cancelled');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Recall Management</h2>
                    <p className="text-gray-600 mt-1">Issue and manage product recalls</p>
                </div>
                <button
                    onClick={() => setShowIssueModal(true)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                >
                    📢 Issue Recall
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Total Recalls</p>
                    <p className="text-2xl font-bold text-gray-900">{recalls.length}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Active Recalls</p>
                    <p className="text-2xl font-bold text-red-600">
                        {recalls.filter(r => r.status === 'active').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Resolved</p>
                    <p className="text-2xl font-bold text-green-600">
                        {recalls.filter(r => r.status === 'resolved').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Affected Units</p>
                    <p className="text-2xl font-bold text-orange-600">
                        {recalls.filter(r => r.status === 'active')
                            .reduce((sum, r) => sum + r.affectedQuantity, 0)
                            .toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow">
                <div className="flex space-x-2">
                    {['all', 'active', 'resolved', 'cancelled'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-4 py-2 rounded-lg font-medium ${filterStatus === status
                                    ? 'bg-red-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Recalls Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Product
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Batch
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Reason
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Severity
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Affected
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredRecalls.map((recall) => (
                            <tr key={recall.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div>
                                        <p className="font-medium text-gray-900">{recall.productName}</p>
                                        <p className="text-sm text-gray-500">{recall.manufacturer}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm font-mono text-gray-900">
                                    {recall.batchNumber}
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-sm text-gray-900">{recall.reason}</p>
                                    <p className="text-xs text-gray-500 mt-1">{recall.issuedAt}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${recall.severity === 'critical' ? 'bg-red-100 text-red-800' :
                                            recall.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                                                recall.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-blue-100 text-blue-800'
                                        }`}>
                                        {recall.severity}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="font-semibold text-gray-900">
                                        {recall.affectedQuantity.toLocaleString()}
                                    </p>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${recall.status === 'active' ? 'bg-red-100 text-red-800' :
                                            recall.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                                'bg-gray-100 text-gray-800'
                                        }`}>
                                        {recall.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => setSelectedRecall(recall)}
                                            className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                        >
                                            View
                                        </button>
                                        {recall.status === 'active' && (
                                            <>
                                                <button
                                                    onClick={() => handleResolve(recall.id)}
                                                    className="text-green-600 hover:text-green-900 text-sm font-medium"
                                                >
                                                    Resolve
                                                </button>
                                                <button
                                                    onClick={() => handleCancel(recall.id)}
                                                    className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                                                >
                                                    Cancel
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Issue Recall Modal */}
            {showIssueModal && (
                <IssueRecallModal
                    onClose={() => setShowIssueModal(false)}
                    onIssue={(newRecall) => {
                        setRecalls([...recalls, {
                            ...newRecall,
                            id: Date.now().toString(),
                            issuedBy: 'Admin User',
                            issuedAt: new Date().toISOString().split('T')[0],
                            status: 'active',
                            blockchainTxHash: '0x' + Math.random().toString(36).substring(7),
                        }]);
                        setShowIssueModal(false);
                        toast.success('Recall issued and published to blockchain');
                    }}
                />
            )}

            {/* Recall Details Modal */}
            {selectedRecall && (
                <RecallDetailsModal
                    recall={selectedRecall}
                    onClose={() => setSelectedRecall(null)}
                />
            )}
        </div>
    );
}

function IssueRecallModal({ onClose, onIssue }: any) {
    const { register, handleSubmit } = useForm();

    const onSubmit = (data: any) => {
        onIssue(data);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Issue Product Recall</h3>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-red-800">
                        <strong>⚠️ Warning:</strong> Issuing a recall will immediately notify all stakeholders
                        and publish the recall to the blockchain. This action cannot be undone.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Batch Number *
                        </label>
                        <input
                            {...register('batchNumber', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                            placeholder="BT-2024-XXX"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Product Name *
                        </label>
                        <input
                            {...register('productName', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Manufacturer *
                        </label>
                        <select
                            {...register('manufacturer', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                        >
                            <option value="">Select manufacturer</option>
                            <option value="PharmaCorp Ltd.">PharmaCorp Ltd.</option>
                            <option value="MediPharma Inc.">MediPharma Inc.</option>
                            <option value="HealthCare Co.">HealthCare Co.</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Reason for Recall *
                        </label>
                        <textarea
                            {...register('reason', { required: true })}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                            placeholder="Describe the issue..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Severity *
                            </label>
                            <select
                                {...register('severity', { required: true })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                            >
                                <option value="">Select severity</option>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="critical">Critical</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Affected Quantity *
                            </label>
                            <input
                                type="number"
                                {...register('affectedQuantity', { required: true, min: 1 })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Instructions *
                        </label>
                        <textarea
                            {...register('instructions', { required: true })}
                            rows={4}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                            placeholder="Provide detailed instructions for handling the recall..."
                        />
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                            Issue Recall
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function RecallDetailsModal({ recall, onClose }: any) {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Recall Details</h3>

                <div className="space-y-4">
                    <div className={`p-4 rounded-lg border-2 ${recall.severity === 'critical' ? 'bg-red-50 border-red-200' :
                            recall.severity === 'high' ? 'bg-orange-50 border-orange-200' :
                                recall.severity === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                                    'bg-blue-50 border-blue-200'
                        }`}>
                        <p className="font-semibold text-lg">
                            {recall.severity.toUpperCase()} SEVERITY RECALL
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Batch Number</label>
                            <p className="text-gray-900 font-mono font-semibold">{recall.batchNumber}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Status</label>
                            <p className={`font-semibold ${recall.status === 'active' ? 'text-red-600' :
                                    recall.status === 'resolved' ? 'text-green-600' :
                                        'text-gray-600'
                                }`}>
                                {recall.status.toUpperCase()}
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-500">Product</label>
                        <p className="text-gray-900">{recall.productName}</p>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-500">Manufacturer</label>
                        <p className="text-gray-900">{recall.manufacturer}</p>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-500">Reason</label>
                        <p className="text-gray-900">{recall.reason}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Affected Quantity</label>
                            <p className="text-gray-900 font-semibold text-xl">
                                {recall.affectedQuantity.toLocaleString()} units
                            </p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Issued Date</label>
                            <p className="text-gray-900">{recall.issuedAt}</p>
                        </div>
                    </div>

                    {recall.resolvedAt && (
                        <div>
                            <label className="text-sm font-medium text-gray-500">Resolved Date</label>
                            <p className="text-gray-900">{recall.resolvedAt}</p>
                        </div>
                    )}

                    <div>
                        <label className="text-sm font-medium text-gray-500">Instructions</label>
                        <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{recall.instructions}</p>
                    </div>

                    {recall.blockchainTxHash && (
                        <div>
                            <label className="text-sm font-medium text-gray-500">Blockchain Transaction</label>
                            <p className="text-gray-900 font-mono text-sm bg-gray-50 p-3 rounded-lg">
                                {recall.blockchainTxHash}
                            </p>
                            <a
                                href={`https://cardanoscan.io/transaction/${recall.blockchainTxHash}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-600 hover:text-indigo-800 text-sm mt-1 inline-block"
                            >
                                View on Blockchain Explorer →
                            </a>
                        </div>
                    )}
                </div>

                <div className="flex justify-end pt-6">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
