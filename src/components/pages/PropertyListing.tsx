import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Download, Search, Filter, X } from 'lucide-react';
import { propertiesApi } from '../../utils/propertiesApi';
import { downloadCSV } from '../../utils/mockApi';
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { Pagination } from '../ui/Pagination';
import { DateRangePicker } from '../ui/DateRangePicker';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { toast } from 'sonner';

export function PropertyListing({ permissions }: any) {
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 20,
  });

  // Filters state
  const [filters, setFilters] = useState({
    search: '',
    propertyType: 'all',
    subType: 'all',
    city: 'all',
    status: 'all',
    postingType: 'all',
    startDate: '',
    endDate: '',
    page: 1,
    limit: 20,
  });

  const [showFilters, setShowFilters] = useState(false);
  
  // Confirmation dialog state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  
  // Status change confirmation state
  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [statusChangeData, setStatusChangeData] = useState<{ id: number; currentStatus: string } | null>(null);

  // Property types and their subtypes
  const propertyTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'Flat/Apartment', label: 'Flat/Apartment' },
    { value: 'Independent House/Villa', label: 'Independent House/Villa' },
    { value: 'Builder Floor', label: 'Builder Floor' },
    { value: 'Plot/Land', label: 'Plot/Land' },
    { value: 'Commercial', label: 'Commercial' },
  ];

  // BHK subtypes (shown when property type is Flat/Apartment or Builder Floor)
  const bhkTypes = [
    { value: 'all', label: 'All BHK' },
    { value: '1 BHK', label: '1 BHK' },
    { value: '2 BHK', label: '2 BHK' },
    { value: '3 BHK', label: '3 BHK' },
    { value: '4 BHK', label: '4 BHK' },
    { value: '5+ BHK', label: '5+ BHK' },
  ];

  // Cities
  const cities = [
    { value: 'all', label: 'All Locations' },
    { value: 'Mohali', label: 'Mohali' },
    { value: 'Chandigarh', label: 'Chandigarh' },
    { value: 'Panchkula', label: 'Panchkula' },
    { value: 'Zirakpur', label: 'Zirakpur' },
  ];

  useEffect(() => {
    loadProperties();
  }, [filters]);

  const loadProperties = async () => {
    setLoading(true);
    try {
      const result = await propertiesApi.getAll(filters);
      setProperties(result.data);
      setPagination(result.pagination);
    } catch (error) {
      console.error('Error loading properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1, // Reset to page 1 when filters change
    }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      propertyType: 'all',
      subType: 'all',
      city: 'all',
      status: 'all',
      postingType: 'all',
      startDate: '',
      endDate: '',
      page: 1,
      limit: 20,
    });
  };

  const hasActiveFilters = () => {
    return filters.search !== '' || 
           filters.propertyType !== 'all' || 
           filters.subType !== 'all' || 
           filters.city !== 'all' || 
           filters.status !== 'all' || 
           filters.postingType !== 'all' || 
           filters.startDate !== '' || 
           filters.endDate !== '';
  };

  const handleDelete = async (id: number) => {
    try {
      await propertiesApi.delete(id);
      loadProperties();
      toast.success('Property deleted successfully!');
    } catch (error) {
      console.error('Error deleting property:', error);
      toast.error('Failed to delete property.');
    }
  };

  const handleStatusToggle = async (id: number, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'published' ? 'unpublished' : 'published';
      await propertiesApi.updateStatus(id, newStatus);
      loadProperties();
      toast.success(`Property status changed to ${newStatus} successfully!`);
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update property status.');
    }
  };

  const handleDownload = () => {
    downloadCSV(properties, 'properties');
  };

  if (loading && filters.page === 1) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-gray-900">Property Listings</h1>
            <p className="text-gray-500 mt-1">Loading your properties...</p>
          </div>
        </div>
        <SkeletonLoader type="table" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-gray-900">Property Listings</h1>
          <p className="text-gray-500 mt-1">
            Total {pagination.totalItems} properties found
          </p>
        </div>
        {permissions.addProperty && (
          <Link
            to="/properties/add"
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-600 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:scale-105 transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            Add Property
          </Link>
        )}
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        {/* Search Bar */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, location, or description..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-5 py-3 border-2 rounded-xl font-medium transition-all duration-200 ${
              showFilters || hasActiveFilters()
                ? 'bg-indigo-50 border-indigo-500 text-indigo-600 shadow-md shadow-indigo-500/20'
                : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300 text-gray-700'
            }`}
          >
            <Filter className="w-5 h-5" />
            Filters
            {hasActiveFilters() && (
              <span className="px-2.5 py-0.5 text-xs bg-indigo-600 text-white rounded-full font-semibold">
                Active
              </span>
            )}
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-5 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 text-gray-700 font-medium transition-all duration-200 hover:scale-105"
          >
            <Download className="w-5 h-5" />
            Export
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {/* Property Type */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">Property Type</label>
                <select
                  value={filters.propertyType}
                  onChange={(e) => handleFilterChange('propertyType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {propertyTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sub Type (BHK) - Only show for Flat/Apartment and Builder Floor */}
              {(filters.propertyType === 'Flat/Apartment' || 
                filters.propertyType === 'Builder Floor' || 
                filters.propertyType === 'all') && (
                <div>
                  <label className="block text-sm text-gray-700 mb-2">BHK Type</label>
                  <select
                    value={filters.subType}
                    onChange={(e) => handleFilterChange('subType', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {bhkTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* City/Location */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">Location</label>
                <select
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {cities.map((city) => (
                    <option key={city.value} value={city.value}>
                      {city.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Posting Type */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">Posting Type</label>
                <select
                  value={filters.postingType}
                  onChange={(e) => handleFilterChange('postingType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All</option>
                  <option value="Sell">For Sale</option>
                  <option value="Rent">For Rent</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="unpublished">Unpublished</option>
                </select>
              </div>

              {/* Date Range */}
              <div className="md:col-span-2">
                <DateRangePicker
                  label="Created Date Range"
                  placeholder="Select date range"
                  startDate={filters.startDate}
                  endDate={filters.endDate}
                  onStartDateChange={(date) => handleFilterChange('startDate', date)}
                  onEndDateChange={(date) => handleFilterChange('endDate', date)}
                  onClear={() => {
                    handleFilterChange('startDate', '');
                    handleFilterChange('endDate', '');
                  }}
                />
              </div>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters() && (
              <div className="mt-4">
                <button
                  onClick={handleClearFilters}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Property</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Price</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {properties.map((property, index) => (
                <tr 
                  key={property.id} 
                  className="hover:bg-indigo-50/50 transition-all duration-200 group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">{property.title}</div>
                      <div className="text-sm text-gray-500">{property.bhk}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{property.propertyType}</div>
                    <div className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full inline-block mt-1">{property.postingType}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-900">{property.price}</div>
                    <div className="text-xs text-gray-500">{property.area} sq.ft</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{property.locality}</div>
                    <div className="text-xs text-gray-500">{property.city}</div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        setStatusChangeData({ id: property.id, currentStatus: property.status });
                        setShowStatusConfirm(true);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 hover:scale-105 ${
                        property.status === 'published'
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md shadow-green-500/30'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {property.status === 'published' ? 'Published' : 'Unpublished'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {property.createdAt}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link 
                        to={`/properties/view/${property.id}`}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200 hover:scale-110"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      {permissions.editProperty && (
                        <Link
                          to={`/properties/edit/${property.id}`}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200 hover:scale-110"
                          title="Edit Property"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                      )}
                      {permissions.deleteProperty && (
                        <button
                          onClick={() => {
                            setDeleteId(property.id);
                            setShowDeleteConfirm(true);
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                          title="Delete Property"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="mt-4">
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          itemsPerPage={pagination.itemsPerPage}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Property"
        message="Are you sure you want to permanently delete this property? This action cannot be undone."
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
        title="Change Property Status"
        message={`Are you sure you want to change the status of this property to ${statusChangeData?.currentStatus === 'published' ? 'unpublished' : 'published'}?`}
        confirmText="Change Status"
        cancelText="Cancel"
        type="warning"
        onConfirm={() => {
          if (statusChangeData) {
            handleStatusToggle(statusChangeData.id, statusChangeData.currentStatus);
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