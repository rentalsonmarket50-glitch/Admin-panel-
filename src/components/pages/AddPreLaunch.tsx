import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { preLaunchKvApi } from '../../utils/kvClient'; // Changed to KV API
import { ImageUploader, MultiImageUploader } from '../ui/ImageUploader';
import { Save, ArrowLeft, Upload } from 'lucide-react';
import { toast } from 'sonner';

export function AddPreLaunch() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    bhkTypes: '',
    area: '',
    price: '',
    location: '',
    status: 'Under Construction',
    rera: '',
    mainImage: '',
    secondaryImages: [] as string[],
    description: '',
    features: '',
  });

  useEffect(() => {
    if (id) {
      loadProperty();
    }
  }, [id]);

  const loadProperty = async () => {
    try {
      const data = await preLaunchKvApi.getById(parseInt(id!));
      if (data) {
        setFormData({
          title: data.title || '',
          subtitle: data.subtitle || '',
          bhkTypes: data.bhkTypes || '',
          area: data.area || '',
          price: data.price || '',
          location: data.location || '',
          status: data.status || 'Under Construction',
          rera: data.rera || '',
          mainImage: data.mainImage || '',
          secondaryImages: data.secondaryImages || [],
          description: data.description || '',
          features: data.features || '',
        });
      }
    } catch (error) {
      console.error('Error loading property:', error);
      toast.error('Failed to load property details');
    }
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (id) {
        await preLaunchKvApi.update(parseInt(id), formData);
        toast.success('Pre-launch property updated successfully!');
      } else {
        await preLaunchKvApi.create(formData);
        toast.success('Pre-launch property added successfully!');
      }
      navigate('/pre-launch');
    } catch (error) {
      console.error('Error saving pre-launch property:', error);
      toast.error('Failed to save property. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/pre-launch')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1>{id ? 'Edit' : 'Add'} Pre-Launch Property</h1>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          {loading ? 'Saving...' : 'Save Property'}
        </button>
      </div>

      {/* Property Details */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
        <h2>Property Details</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm text-gray-700 mb-2">Property Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="e.g., Noble Callista Flats"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm text-gray-700 mb-2">Property Subtitle *</label>
            <input
              type="text"
              name="subtitle"
              value={formData.subtitle}
              onChange={handleChange}
              required
              placeholder="e.g., Luxury Apartments"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">BHK Types *</label>
            <input
              type="text"
              name="bhkTypes"
              value={formData.bhkTypes}
              onChange={handleChange}
              required
              placeholder="e.g., 3+1, 4+1 & 5+1 BHK, Earth Villas, Sky Villas"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Area *</label>
            <input
              type="text"
              name="area"
              value={formData.area}
              onChange={handleChange}
              required
              placeholder="e.g., 2850/3500/5000 Sq. Ft.* Onwards"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Price *</label>
            <input
              type="text"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              placeholder="e.g., 2.85 Cr* Onwards"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Location *</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              placeholder="e.g., Near Airport"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Status *</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Under Construction">Under Construction</option>
              <option value="Under Development">Under Development</option>
              <option value="Pre-Launch">Pre-Launch</option>
              <option value="Nearing Possession">Nearing Possession</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">RERA Number</label>
            <input
              type="text"
              name="rera"
              value={formData.rera}
              onChange={handleChange}
              placeholder="e.g., PBRERA-SAS81-PR0748"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm text-gray-700 mb-2">Property Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Detailed description of the property..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm text-gray-700 mb-2">Features (One per line)</label>
            <textarea
              name="features"
              value={formData.features}
              onChange={handleChange}
              rows={4}
              placeholder="Swimming Pool&#10;Gym&#10;24/7 Security&#10;Power Backup"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Media Upload */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
        <h2>Media Upload</h2>
        
        <div className="space-y-6">
          <div>
            <ImageUploader
              value={formData.mainImage}
              onChange={(url) => setFormData((prev) => ({ ...prev, mainImage: url }))}
              label="Main Property Image"
              required
            />
          </div>

          <div>
            <MultiImageUploader
              value={formData.secondaryImages}
              onChange={(urls) => setFormData((prev) => ({ ...prev, secondaryImages: urls }))}
              label="Secondary Images"
              maxImages={10}
            />
            <p className="text-xs text-gray-500 mt-2">You can upload up to 10 images</p>
          </div>
        </div>
      </div>
    </form>
  );
}