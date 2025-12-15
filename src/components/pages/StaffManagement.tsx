import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Shield, User, Settings, Power, PowerOff, X } from 'lucide-react';
import { staffApi } from '../../utils/mockApi';
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useToast } from '../../hooks/useToast';
import { ToastContainer } from '../ui/Toast';

export function StaffManagement() {
  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [showPermissions, setShowPermissions] = useState<number | null>(null);
  
  const { toasts, removeToast, success, error } = useToast();
  
  // Confirmation dialogs
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'Staff',
    isActive: true,
    permissions: {
      viewDashboard: true,
      viewProperties: true,
      addProperty: false,
      editProperty: false,
      deleteProperty: false,
      viewQueries: true,
      viewBrokers: false,
      addBroker: false,
      viewStaff: false,
      viewPreLaunch: true,
    },
  });

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = async () => {
    setLoading(true);
    try {
      const result = await staffApi.getAll();
      setStaff(result.data);
    } catch (error) {
      console.error('Error loading staff:', error);
      error('Failed to load staff data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStaff) {
        await staffApi.update(editingStaff.id, formData);
        success('Staff member updated successfully');
      } else {
        await staffApi.create(formData);
        success('Staff member added successfully');
      }
      resetForm();
      loadStaff();
    } catch (error) {
      console.error('Error saving staff:', error);
      error('Failed to save staff member');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      password: '',
      role: 'Staff',
      isActive: true,
      permissions: {
        viewDashboard: true,
        viewProperties: true,
        addProperty: false,
        editProperty: false,
        deleteProperty: false,
        viewQueries: true,
        viewBrokers: false,
        addBroker: false,
        viewStaff: false,
        viewPreLaunch: true,
      },
    });
    setShowAddForm(false);
    setEditingStaff(null);
  };

  const handleEdit = (staffMember: any) => {
    setEditingStaff(staffMember);
    setFormData({
      name: staffMember.name,
      email: staffMember.email,
      phone: staffMember.phone || '',
      password: '',
      role: staffMember.role,
      isActive: staffMember.isActive,
      permissions: staffMember.permissions,
    });
    setShowAddForm(true);
  };

  const handleDelete = async () => {
    if (selectedStaff) {
      await staffApi.delete(selectedStaff.id);
      loadStaff();
      setShowDeleteConfirm(false);
      setSelectedStaff(null);
      success('Staff member deleted successfully');
    }
  };

  const handleToggleStatus = async () => {
    if (selectedStaff) {
      await staffApi.updateStatus(selectedStaff.id, !selectedStaff.isActive);
      loadStaff();
      setShowStatusConfirm(false);
      setSelectedStaff(null);
      success('Staff status updated successfully');
    }
  };

  const handlePermissionChange = (permission: string) => {
    setFormData((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permission]: !prev.permissions[permission as keyof typeof prev.permissions],
      },
    }));
  };

  const permissionsList = [
    { key: 'viewDashboard', label: 'View Dashboard' },
    { key: 'viewProperties', label: 'View Properties' },
    { key: 'addProperty', label: 'Add Property' },
    { key: 'editProperty', label: 'Edit Property' },
    { key: 'deleteProperty', label: 'Delete Property' },
    { key: 'viewQueries', label: 'View Queries' },
    { key: 'viewBrokers', label: 'View Brokers' },
    { key: 'addBroker', label: 'Add Broker' },
    { key: 'viewStaff', label: 'View Staff' },
    { key: 'viewPreLaunch', label: 'View Pre-Launch' },
  ];

  if (loading) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <h1>Staff Management</h1>
        <SkeletonLoader type="table" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-gray-900">Staff Management</h1>
          <p className="text-gray-500 mt-1">Manage team members and their permissions</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowAddForm(!showAddForm);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-600 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:scale-105 transition-all duration-200"
        >
          <Plus className="w-5 h-5" />
          Add Staff Member
        </button>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              {editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}
            </h2>
            <button
              onClick={resetForm}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password {!editingStaff && '*'}
                </label>
                <input
                  type="password"
                  required={!editingStaff}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder={editingStaff ? 'Leave empty to keep current' : ''}
                  className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Permissions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Permissions</label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {permissionsList.map((perm) => (
                  <label
                    key={perm.key}
                    className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={formData.permissions[perm.key as keyof typeof formData.permissions]}
                      onChange={() => handlePermissionChange(perm.key)}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-gray-700">{perm.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02]"
              >
                {editingStaff ? 'Update Staff Member' : 'Add Staff Member'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Staff Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Staff Member</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {staff.map((member, index) => (
                <tr 
                  key={member.id} 
                  className="hover:bg-indigo-50/50 transition-all duration-200 group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        member.role === 'Admin' 
                          ? 'bg-gradient-to-br from-indigo-500 to-purple-600' 
                          : 'bg-gradient-to-br from-blue-500 to-cyan-500'
                      } shadow-lg`}>
                        {member.role === 'Admin' ? (
                          <Shield className="w-5 h-5 text-white" />
                        ) : (
                          <User className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">
                          {member.name}
                        </div>
                        <div className="text-sm text-gray-500">{member.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                      member.role === 'Admin'
                        ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {member.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{member.phone || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        if (member.role !== 'Admin') {
                          setSelectedStaff(member);
                          setShowStatusConfirm(true);
                        }
                      }}
                      disabled={member.role === 'Admin'}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 ${
                        member.isActive
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md shadow-green-500/30'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      } ${member.role === 'Admin' ? 'cursor-not-allowed opacity-70' : 'hover:scale-105 cursor-pointer'}`}
                    >
                      {member.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowPermissions(showPermissions === member.id ? null : member.id)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200 hover:scale-110"
                        title="Manage Access"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                      {member.role !== 'Admin' && (
                        <>
                          <button
                            onClick={() => handleEdit(member)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200 hover:scale-110"
                            title="Edit Info"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedStaff(member);
                              setShowDeleteConfirm(true);
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {showPermissions !== null && (
                <tr>
                  <td colSpan={5} className="px-6 py-4 bg-indigo-50">
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-900">Access Permissions</h4>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        {permissionsList.map((perm) => {
                          const staffMember = staff.find(s => s.id === showPermissions);
                          const hasPermission = staffMember?.permissions[perm.key as keyof typeof staffMember.permissions];
                          return (
                            <div
                              key={perm.key}
                              className={`px-3 py-2 rounded-lg text-sm ${
                                hasPermission
                                  ? 'bg-green-100 text-green-700 font-medium'
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              {perm.label}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Staff Member"
        message={`Are you sure you want to delete ${selectedStaff?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        onConfirm={handleDelete}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setSelectedStaff(null);
        }}
      />

      <ConfirmDialog
        isOpen={showStatusConfirm}
        title="Change Staff Status"
        message={`Are you sure you want to ${selectedStaff?.isActive ? 'deactivate' : 'activate'} ${selectedStaff?.name}?`}
        confirmText="Change Status"
        cancelText="Cancel"
        type="warning"
        onConfirm={handleToggleStatus}
        onCancel={() => {
          setShowStatusConfirm(false);
          setSelectedStaff(null);
        }}
      />

      {/* Toast Container */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}