import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Download, Search } from 'lucide-react';
import { brokersKvApi } from '../../utils/kvClient'; // Changed to KV API
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { toast } from 'sonner';

// CSV Download Function
const downloadCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) {
    toast.error('No data to download');
    return;
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

export function BrokerListing() {
  const [loading, setLoading] = useState(true);
  const [brokers, setBrokers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Confirmation dialog state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    loadBrokers();
  }, [searchTerm]);

  const loadBrokers = async () => {
    setLoading(true);
    try {
      const result = await brokersKvApi.getAll({ search: searchTerm });
      setBrokers(result.data);
    } catch (error) {
      console.error('Error loading brokers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await brokersKvApi.delete(id);
      toast.success('Broker deleted successfully!');
      loadBrokers();
    } catch (error) {
      console.error('Error deleting broker:', error);
      toast.error('Failed to delete broker');
    }
  };

  const handleDownload = () => {
    downloadCSV(brokers, 'brokers');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1>Broker Listing</h1>
        <SkeletonLoader type="table" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1>Broker Listing</h1>
        <Link
          to="/brokers/add"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Add Broker
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search brokers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Download className="w-5 h-5" />
            Download CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Agency</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">City</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">RERA Number</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Team Size</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {brokers.map((broker) => (
                <tr key={broker.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-gray-900">{broker.fullName}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {broker.agencyName}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{broker.primaryMobile}</div>
                    <div className="text-xs text-gray-500">{broker.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {broker.city}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {broker.reraNumber || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {broker.teamSize} agents
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {broker.createdAt}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                        <Eye className="w-4 h-4" />
                      </button>
                      <Link
                        to={`/brokers/edit/${broker.id}`}
                        className="p-2 text-green-600 hover:bg-green-50 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => {
                          setDeleteId(broker.id);
                          setShowDeleteConfirm(true);
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Broker"
        message="Are you sure you want to permanently delete this broker? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        onConfirm={() => {
          if (deleteId !== null) {
            handleDelete(deleteId);
          }
          setShowDeleteConfirm(false);
          setDeleteId(null);
        }}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setDeleteId(null);
        }}
      />
    </div>
  );
}