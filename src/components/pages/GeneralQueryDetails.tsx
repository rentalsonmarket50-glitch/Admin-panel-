import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, User, Phone, Mail, MessageSquare, 
  Calendar, Clock, CheckCircle, XCircle, AlertCircle, Tag
} from 'lucide-react';
import { generalQueriesKvApi } from '../../utils/kvClient';
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { toast } from 'sonner';

export function GeneralQueryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState<any>(null);

  useEffect(() => {
    loadQuery();
  }, [id]);

  const loadQuery = async () => {
    setLoading(true);
    try {
      const data = await generalQueriesKvApi.getById(parseInt(id || '0'));
      if (data) {
        setQuery(data);
      } else {
        toast.error('Query not found');
        navigate('/general-queries');
      }
    } catch (error) {
      console.error('Error loading query:', error);
      toast.error('Failed to load query details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await generalQueriesKvApi.updateStatus(parseInt(id!), newStatus);
      toast.success(`Status updated to ${newStatus}`);
      loadQuery();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader type="card" />
      </div>
    );
  }

  if (!query) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Query not found</p>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Resolved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'In Progress':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'Rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-green-100 text-green-800';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getQueryTypeColor = (type: string) => {
    switch (type) {
      case 'General Inquiry':
        return 'bg-blue-100 text-blue-800';
      case 'Complaint':
        return 'bg-red-100 text-red-800';
      case 'Feedback':
        return 'bg-green-100 text-green-800';
      case 'Support':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/general-queries')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1>General Query Details</h1>
            <p className="text-sm text-gray-500 mt-1">Query ID: #{query.id}</p>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          {getStatusIcon(query.status)}
          <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(query.status)}`}>
            {query.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Query Type */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Tag className="w-5 h-5 text-blue-600" />
              <h2>Query Type</h2>
            </div>
            <span className={`inline-flex px-3 py-1 rounded-full text-sm ${getQueryTypeColor(query.queryType)}`}>
              {query.queryType}
            </span>
          </div>

          {/* Personal Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-blue-600" />
              Personal Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">First Name</label>
                <p className="text-gray-900 mt-1">{query.firstName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Last Name</label>
                <p className="text-gray-900 mt-1">{query.lastName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Phone Number</label>
                <div className="flex items-center gap-2 mt-1">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <a href={`tel:${query.phone}`} className="text-blue-600 hover:underline">
                    {query.phone}
                  </a>
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-500">Email Address</label>
                <div className="flex items-center gap-2 mt-1">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <a href={`mailto:${query.email}`} className="text-blue-600 hover:underline">
                    {query.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Query Subject */}
          {query.subject && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                Subject
              </h2>
              <p className="text-gray-900">{query.subject}</p>
            </div>
          )}

          {/* Query Message */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              Message
            </h2>
            <p className="text-gray-900 whitespace-pre-wrap">{query.message}</p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <a
                href={`tel:${query.phone}`}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 w-full justify-center"
              >
                <Phone className="w-4 h-4" />
                Call Customer
              </a>
              <a
                href={`mailto:${query.email}`}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 w-full justify-center"
              >
                <Mail className="w-4 h-4" />
                Send Email
              </a>
            </div>
          </div>

          {/* Status Management */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4">Update Status</h3>
            <div className="space-y-2">
              {['Pending', 'In Progress', 'Resolved', 'Rejected'].map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={query.status === status}
                  className={`w-full px-4 py-2 rounded-lg text-sm transition-colors ${
                    query.status === status
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4">Timeline</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Created At</p>
                  <p className="text-gray-900">
                    {new Date(query.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-gray-400 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Last Updated</p>
                  <p className="text-gray-900">
                    {new Date(query.updatedAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Query Information */}
          <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
            <h3 className="text-sm text-blue-900 mb-2">Query Information</h3>
            <div className="space-y-2 text-sm text-blue-800">
              <div className="flex justify-between">
                <span>Query ID:</span>
                <span>#{query.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Type:</span>
                <span>{query.queryType}</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span>{query.status}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
