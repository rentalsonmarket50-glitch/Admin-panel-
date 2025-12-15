import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Download } from 'lucide-react';
import { preLaunchKvApi, downloadCSV } from '../../utils/kvClient'; // Changed to KV API
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { toast } from 'sonner';

export function PreLaunchListing() {
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<any[]>([]);
  
  // Confirmation dialog state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  
  // Status change confirmation state
  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [statusChangeData, setStatusChangeData] = useState<{ id: number; currentStatus: boolean } | null>(null);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    setLoading(true);
    try {
      const result = await preLaunchKvApi.getAll();
      setProperties(result.data || []);
    } catch (error) {
      console.error('Error loading pre-launch properties:', error);
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDelete = async (id: number) => {
    try {
      await preLaunchKvApi.delete(id);
      toast.success('Property deleted successfully!');
      loadProperties();
    } catch (error) {
      console.error('Error deleting property:', error);
      toast.error('Failed to delete property');
    }
  };
  
  const handlePublishToggle = async (id: number, currentStatus: boolean) => {
    try {
      await preLaunchKvApi.updateStatus(id, !currentStatus);
      toast.success(`Property ${!currentStatus ? 'published' : 'unpublished'} successfully!`);
      loadProperties();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const handleDownload = () => {
    downloadCSV(properties, 'pre-launch-properties');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1>Pre-Launch Properties</h1>
        <SkeletonLoader type="table" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1>Pre-Launch Properties</h1>
        <div className="flex gap-3">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Download className="w-5 h-5" />
            Download CSV
          </button>
          <Link
            to="/pre-launch/add"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-5 h-5" />
            Add Pre-Launch
          </Link>
        </div>
      </div>

      {/* Table View */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Property</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">BHK Types</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Area</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Published</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {properties.map((property) => (
                <tr key={property.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-gray-900">{property.title}</div>
                      <div className="text-sm text-gray-500">{property.subtitle}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {property.bhkTypes}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {property.area}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-gray-900">{property.price}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {property.location}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-800">
                      {property.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        setStatusChangeData({ id: property.id, currentStatus: property.isPublished || false });
                        setShowStatusConfirm(true);
                      }}
                      className={`px-2 py-1 text-xs rounded-full ${
                        property.isPublished
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {property.isPublished ? 'Published' : 'Unpublished'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/pre-launch/view/${property.id}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/pre-launch/edit/${property.id}`}
                        className="p-2 text-green-600 hover:bg-green-50 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => {
                          setDeleteId(property.id);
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
        title="Delete Pre-Launch Property"
        message="Are you sure you want to permanently delete this pre-launch property? This action cannot be undone."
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
      
      {/* Status Change Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showStatusConfirm}
        title="Change Publish Status"
        message="Are you sure you want to change the publish status of this pre-launch property?"
        confirmText="Change Status"
        cancelText="Cancel"
        type="warning"
        onConfirm={() => {
          if (statusChangeData !== null) {
            handlePublishToggle(statusChangeData.id, statusChangeData.currentStatus);
          }
          setShowStatusConfirm(false);
          setStatusChangeData(null);
        }}
        onCancel={() => {
          setShowStatusConfirm(false);
          setStatusChangeData(null);
        }}
      />
    </div>
  );
}