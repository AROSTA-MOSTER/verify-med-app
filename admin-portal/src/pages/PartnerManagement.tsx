import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

interface Partner {
    id: string;
    name: string;
    type: 'manufacturer' | 'pharmacy' | 'regulator';
    licenseNumber: string;
    email: string;
    phone: string;
    address: string;
    walletAddress?: string;
    isVerified: boolean;
    createdAt: string;
}

const mockPartners: Partner[] = [
    {
        id: '1',
        name: 'PharmaCorp Ltd.',
        type: 'manufacturer',
        licenseNumber: 'MFG-2024-001',
        email: 'contact@pharmacorp.com',
        phone: '+1-555-0123',
        address: '123 Medical Ave, City, Country',
        walletAddress: 'addr1qxy...abc123',
        isVerified: true,
        createdAt: '2024-01-15',
    },
    {
        id: '2',
        name: 'HealthPlus Pharmacy',
        type: 'pharmacy',
        licenseNumber: 'PHM-2024-045',
        email: 'info@healthplus.com',
        phone: '+1-555-0456',
        address: '456 Wellness St, City, Country',
        isVerified: true,
        createdAt: '2024-02-20',
    },
    {
        id: '3',
        name: 'National Drug Authority',
        type: 'regulator',
        licenseNumber: 'REG-GOV-001',
        email: 'contact@drugauth.gov',
        phone: '+1-555-0789',
        address: '789 Government Blvd, Capital, Country',
        isVerified: true,
        createdAt: '2024-01-01',
    },
];

export default function PartnerManagement() {
    const [partners, setPartners] = useState<Partner[]>(mockPartners);
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
    const [filterType, setFilterType] = useState<string>('all');

    const filteredPartners = filterType === 'all'
        ? partners
        : partners.filter(p => p.type === filterType);

    const handleVerify = (partnerId: string) => {
        setPartners(partners.map(p =>
            p.id === partnerId ? { ...p, isVerified: !p.isVerified } : p
        ));
        toast.success('Partner verification status updated');
    };

    const handleDelete = (partnerId: string) => {
        if (confirm('Are you sure you want to delete this partner?')) {
            setPartners(partners.filter(p => p.id !== partnerId));
            toast.success('Partner deleted successfully');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Partner Management</h2>
                    <p className="text-gray-600 mt-1">Manage manufacturers, pharmacies, and regulators</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                >
                    ➕ Add Partner
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Total Partners</p>
                    <p className="text-2xl font-bold text-gray-900">{partners.length}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Manufacturers</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {partners.filter(p => p.type === 'manufacturer').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Pharmacies</p>
                    <p className="text-2xl font-bold text-green-600">
                        {partners.filter(p => p.type === 'pharmacy').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600">Regulators</p>
                    <p className="text-2xl font-bold text-purple-600">
                        {partners.filter(p => p.type === 'regulator').length}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow">
                <div className="flex space-x-2">
                    {['all', 'manufacturer', 'pharmacy', 'regulator'].map((type) => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type)}
                            className={`px-4 py-2 rounded-lg font-medium ${filterType === type
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Partners Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Organization
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Type
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                License
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Contact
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
                        {filteredPartners.map((partner) => (
                            <tr key={partner.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div>
                                        <p className="font-medium text-gray-900">{partner.name}</p>
                                        <p className="text-sm text-gray-500">{partner.email}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${partner.type === 'manufacturer' ? 'bg-blue-100 text-blue-800' :
                                            partner.type === 'pharmacy' ? 'bg-green-100 text-green-800' :
                                                'bg-purple-100 text-purple-800'
                                        }`}>
                                        {partner.type}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600">
                                    {partner.licenseNumber}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm">
                                        <p className="text-gray-900">{partner.phone}</p>
                                        <p className="text-gray-500">{partner.address}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    {partner.isVerified ? (
                                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                            ✓ Verified
                                        </span>
                                    ) : (
                                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                            Pending
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => setSelectedPartner(partner)}
                                            className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                        >
                                            View
                                        </button>
                                        <button
                                            onClick={() => handleVerify(partner.id)}
                                            className="text-green-600 hover:text-green-900 text-sm font-medium"
                                        >
                                            {partner.isVerified ? 'Unverify' : 'Verify'}
                                        </button>
                                        <button
                                            onClick={() => handleDelete(partner.id)}
                                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Partner Modal */}
            {showAddModal && (
                <AddPartnerModal
                    onClose={() => setShowAddModal(false)}
                    onAdd={(newPartner) => {
                        setPartners([...partners, { ...newPartner, id: Date.now().toString() }]);
                        setShowAddModal(false);
                        toast.success('Partner added successfully');
                    }}
                />
            )}

            {/* Partner Details Modal */}
            {selectedPartner && (
                <PartnerDetailsModal
                    partner={selectedPartner}
                    onClose={() => setSelectedPartner(null)}
                />
            )}
        </div>
    );
}

function AddPartnerModal({ onClose, onAdd }: any) {
    const { register, handleSubmit, formState: { errors } } = useForm();

    const onSubmit = (data: any) => {
        onAdd({
            ...data,
            isVerified: false,
            createdAt: new Date().toISOString().split('T')[0],
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Partner</h3>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Organization Name *
                        </label>
                        <input
                            {...register('name', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Type *
                        </label>
                        <select
                            {...register('type', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="">Select type</option>
                            <option value="manufacturer">Manufacturer</option>
                            <option value="pharmacy">Pharmacy</option>
                            <option value="regulator">Regulator</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            License Number *
                        </label>
                        <input
                            {...register('licenseNumber', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email *
                            </label>
                            <input
                                type="email"
                                {...register('email', { required: true })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone *
                            </label>
                            <input
                                {...register('phone', { required: true })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Address *
                        </label>
                        <textarea
                            {...register('address', { required: true })}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Cardano Wallet Address (Optional)
                        </label>
                        <input
                            {...register('walletAddress')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            placeholder="addr1..."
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
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                        >
                            Add Partner
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function PartnerDetailsModal({ partner, onClose }: any) {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Partner Details</h3>

                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-gray-500">Organization Name</label>
                        <p className="text-gray-900">{partner.name}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Type</label>
                            <p className="text-gray-900 capitalize">{partner.type}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">License Number</label>
                            <p className="text-gray-900">{partner.licenseNumber}</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Email</label>
                            <p className="text-gray-900">{partner.email}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Phone</label>
                            <p className="text-gray-900">{partner.phone}</p>
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-500">Address</label>
                        <p className="text-gray-900">{partner.address}</p>
                    </div>
                    {partner.walletAddress && (
                        <div>
                            <label className="text-sm font-medium text-gray-500">Wallet Address</label>
                            <p className="text-gray-900 font-mono text-sm">{partner.walletAddress}</p>
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Status</label>
                            <p className={partner.isVerified ? 'text-green-600' : 'text-yellow-600'}>
                                {partner.isVerified ? '✓ Verified' : 'Pending Verification'}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Registered</label>
                            <p className="text-gray-900">{partner.createdAt}</p>
                        </div>
                    </div>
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
