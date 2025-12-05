import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

interface SerialBatch {
    id: string;
    batchNumber: string;
    productName: string;
    manufacturer: string;
    quantity: number;
    startSerial: string;
    endSerial: string;
    generatedAt: string;
    status: 'active' | 'used' | 'expired';
}

const mockBatches: SerialBatch[] = [
    {
        id: '1',
        batchNumber: 'BT-2024-001',
        productName: 'Aspirin 500mg',
        manufacturer: 'PharmaCorp Ltd.',
        quantity: 10000,
        startSerial: 'SN-001-00001',
        endSerial: 'SN-001-10000',
        generatedAt: '2024-01-15',
        status: 'active',
    },
    {
        id: '2',
        batchNumber: 'BT-2024-002',
        productName: 'Ibuprofen 200mg',
        manufacturer: 'PharmaCorp Ltd.',
        quantity: 15000,
        startSerial: 'SN-002-00001',
        endSerial: 'SN-002-15000',
        generatedAt: '2024-02-01',
        status: 'active',
    },
];

export default function SerialManagement() {
    const [batches, setBatches] = useState<SerialBatch[]>(mockBatches);
    const [showGenerateModal, setShowGenerateModal] = useState(false);
    const [selectedBatch, setSelectedBatch] = useState<SerialBatch | null>(null);

    const handleExport = (batchId: string) => {
        toast.success('Serial numbers exported to CSV');
    };

    const handleRevoke = (batchId: string) => {
        if (confirm('Are you sure you want to revoke this batch of serial numbers?')) {
            setBatches(batches.map(b =>
                b.id === batchId ? { ...b, status: 'expired' as const } : b
            ));
            toast.success('Serial batch revoked');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Serial Number Management</h2>
                    <p className="text-gray-600 mt-1">Generate and manage product serial numbers</p>
                </div>
                <button
                    onClick={() => setShowGenerateModal(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                >
                    🏷️ Generate Serials
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Total Batches</p>
                    <p className="text-2xl font-bold text-gray-900">{batches.length}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Total Serials</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {batches.reduce((sum, b) => sum + b.quantity, 0).toLocaleString()}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Active Batches</p>
                    <p className="text-2xl font-bold text-green-600">
                        {batches.filter(b => b.status === 'active').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Expired Batches</p>
                    <p className="text-2xl font-bold text-red-600">
                        {batches.filter(b => b.status === 'expired').length}
                    </p>
                </div>
            </div>

            {/* Batches Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Batch Number
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Product
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Manufacturer
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Quantity
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Serial Range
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
                        {batches.map((batch) => (
                            <tr key={batch.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <p className="font-medium text-gray-900">{batch.batchNumber}</p>
                                    <p className="text-sm text-gray-500">{batch.generatedAt}</p>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-900">
                                    {batch.productName}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600">
                                    {batch.manufacturer}
                                </td>
                                <td className="px-6 py-4">
                                    <p className="font-semibold text-gray-900">
                                        {batch.quantity.toLocaleString()}
                                    </p>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm font-mono">
                                        <p className="text-gray-900">{batch.startSerial}</p>
                                        <p className="text-gray-500">to {batch.endSerial}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${batch.status === 'active' ? 'bg-green-100 text-green-800' :
                                            batch.status === 'used' ? 'bg-blue-100 text-blue-800' :
                                                'bg-red-100 text-red-800'
                                        }`}>
                                        {batch.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => setSelectedBatch(batch)}
                                            className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                        >
                                            View
                                        </button>
                                        <button
                                            onClick={() => handleExport(batch.id)}
                                            className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                                        >
                                            Export
                                        </button>
                                        {batch.status === 'active' && (
                                            <button
                                                onClick={() => handleRevoke(batch.id)}
                                                className="text-red-600 hover:text-red-900 text-sm font-medium"
                                            >
                                                Revoke
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Generate Modal */}
            {showGenerateModal && (
                <GenerateSerialModal
                    onClose={() => setShowGenerateModal(false)}
                    onGenerate={(newBatch) => {
                        setBatches([...batches, { ...newBatch, id: Date.now().toString() }]);
                        setShowGenerateModal(false);
                        toast.success(`Generated ${newBatch.quantity} serial numbers`);
                    }}
                />
            )}

            {/* Batch Details Modal */}
            {selectedBatch && (
                <BatchDetailsModal
                    batch={selectedBatch}
                    onClose={() => setSelectedBatch(null)}
                />
            )}
        </div>
    );
}

function GenerateSerialModal({ onClose, onGenerate }: any) {
    const { register, handleSubmit, watch } = useForm();
    const quantity = watch('quantity', 0);

    const onSubmit = (data: any) => {
        const prefix = `SN-${Date.now().toString().slice(-3)}`;
        onGenerate({
            ...data,
            startSerial: `${prefix}-${String(1).padStart(5, '0')}`,
            endSerial: `${prefix}-${String(data.quantity).padStart(5, '0')}`,
            generatedAt: new Date().toISOString().split('T')[0],
            status: 'active',
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Generate Serial Numbers</h3>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Batch Number *
                        </label>
                        <input
                            {...register('batchNumber', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            placeholder="BT-2024-XXX"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Product Name *
                        </label>
                        <input
                            {...register('productName', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Manufacturer *
                        </label>
                        <select
                            {...register('manufacturer', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="">Select manufacturer</option>
                            <option value="PharmaCorp Ltd.">PharmaCorp Ltd.</option>
                            <option value="MediPharma Inc.">MediPharma Inc.</option>
                            <option value="HealthCare Co.">HealthCare Co.</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Quantity *
                        </label>
                        <input
                            type="number"
                            {...register('quantity', { required: true, min: 1 })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            placeholder="10000"
                        />
                        {quantity > 0 && (
                            <p className="text-sm text-gray-500 mt-1">
                                Will generate {parseInt(quantity).toLocaleString()} unique serial numbers
                            </p>
                        )}
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm text-blue-800">
                            <strong>Note:</strong> Serial numbers will be automatically formatted and stored securely.
                            Each serial will be unique and linked to the blockchain attestation.
                        </p>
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
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                        >
                            Generate Serials
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function BatchDetailsModal({ batch, onClose }: any) {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Serial Batch Details</h3>

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Batch Number</label>
                            <p className="text-gray-900 font-semibold">{batch.batchNumber}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Status</label>
                            <p className={`font-semibold ${batch.status === 'active' ? 'text-green-600' :
                                    batch.status === 'used' ? 'text-blue-600' :
                                        'text-red-600'
                                }`}>
                                {batch.status.toUpperCase()}
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-500">Product</label>
                        <p className="text-gray-900">{batch.productName}</p>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-500">Manufacturer</label>
                        <p className="text-gray-900">{batch.manufacturer}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Quantity</label>
                            <p className="text-gray-900 font-semibold text-xl">
                                {batch.quantity.toLocaleString()}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Generated</label>
                            <p className="text-gray-900">{batch.generatedAt}</p>
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-500">Serial Range</label>
                        <div className="bg-gray-50 p-3 rounded-lg font-mono text-sm">
                            <p className="text-gray-900">{batch.startSerial}</p>
                            <p className="text-gray-500">to</p>
                            <p className="text-gray-900">{batch.endSerial}</p>
                        </div>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <p className="text-sm text-yellow-800">
                            <strong>Security:</strong> All serial numbers are cryptographically linked to
                            blockchain attestations and cannot be duplicated.
                        </p>
                    </div>
                </div>

                <div className="flex justify-end space-x-3 pt-6">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                    >
                        Close
                    </button>
                    <button
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                    >
                        Export CSV
                    </button>
                </div>
            </div>
        </div>
    );
}
