import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { propertiesApi } from '../../utils/propertiesApi';
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { ImageUploader, MultiImageUploader } from '../ui/ImageUploader';
import { Save, ArrowLeft, Upload } from 'lucide-react';
import { toast } from 'sonner';

export function AddProperty() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<any>({
    // Basic Details
    propertyCategory: '',
    propertyType: '',
    postingType: 'Sell',
    propertyTitle: '',
    description: '',
    bhkType: '',
    price: '',
    maintenanceCharges: '',
    builtUpArea: '',
    carpetArea: '',
    propertyAge: '',
    propertyStatus: 'Ready to Move',
    totalFloors: '',
    yourFloor: '',
    facingDirection: '',
    
    // Location
    city: '',
    locality: '',
    societyName: '',
    landmark: '',
    pincode: '',
    mapLink: '',
    
    // Furnishing
    furnishingType: 'Unfurnished',
    furnishings: [],
    
    // Amenities
    amenities: [],
    
    // Parking
    carParking: '',
    bikeParking: '',
    
    // Additional Rooms
    additionalRooms: [],
    
    // Legal
    reraApproved: false,
    registryAvailable: false,
    loanAvailable: false,
    taxPaid: false,
    
    // Images - NEW
    mainImage: '',
    otherImages: [] as string[],
    floorPlan: '',
    
    // Owner Details
    ownerName: '',
    ownerMobile: '',
    ownerWhatsapp: '',
    ownerEmail: '',
  });

  const [selectedType, setSelectedType] = useState('');

  useEffect(() => {
    if (id) {
      loadProperty();
    }
  }, [id]);

  const loadProperty = async () => {
    setLoading(true);
    try {
      const data = await propertiesApi.getById(Number(id));
      setFormData(data);
      setSelectedType(data.propertyType);
    } catch (error) {
      console.error('Error loading property:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    
    if (name === 'propertyType') {
      setSelectedType(value);
    }
  };

  const handleCheckboxGroup = (name: string, value: string) => {
    setFormData((prev: any) => {
      const current = prev[name] || [];
      const updated = current.includes(value)
        ? current.filter((item: string) => item !== value)
        : [...current, value];
      return { ...prev, [name]: updated };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (id) {
        await propertiesApi.update(Number(id), formData);
      } else {
        await propertiesApi.create(formData);
      }
      navigate('/properties');
      toast.success(id ? 'Property updated successfully!' : 'Property added successfully!');
    } catch (error) {
      console.error('Error saving property:', error);
      toast.error('Failed to save property. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && id) {
    return (
      <div className="space-y-6">
        <h1>{id ? 'Edit' : 'Add'} Property</h1>
        <SkeletonLoader type="form" />
      </div>
    );
  }

  const furnishingItems = {
    'Fully Furnished': ['Bed', 'Mattress', 'Sofa', 'Wardrobe', 'Fridge', 'TV', 'Washing Machine', 'Modular Kitchen', 'AC', 'Geyser', 'Wifi', 'Curtains', 'Dining Table', 'Microwave', 'RO', 'Chimney', 'Gas Stove'],
    'Semi Furnished': ['Wardrobe', 'Modular Kitchen', 'Lights', 'Fans', 'Geyser', 'Curtains', 'RO', 'AC'],
    'Unfurnished': ['Lights', 'Fans', 'Basic Fittings', 'Geyser'],
  };

  const amenitiesList = ['Lift', 'Security Guard', 'CCTV', 'Power Backup', 'Gym', 'Swimming Pool', 'Park', 'Kids Play Area', 'Club House', 'Community Hall', 'Fire Safety', 'Visitor Parking'];

  const additionalRoomsList = ['Study Room', 'Store Room', 'Servant Room', 'Pooja Room'];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1>{id ? 'Edit' : 'Add'} Property</h1>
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

      {/* Property Category */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
        <h2>1. Property Category</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm text-gray-700 mb-2">Property Type *</label>
            <select
              name="propertyType"
              value={formData.propertyType}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Type</option>
              <option value="Flat/Apartment">Flat/Apartment</option>
              <option value="Independent House/Villa">Independent House/Villa</option>
              <option value="Builder Floor">Builder Floor</option>
              <option value="Plot/Land">Plot/Land</option>
              <option value="Commercial">Commercial</option>
              <option value="Farmhouse">Farmhouse</option>
              <option value="Room">Room</option>
              <option value="PG">PG</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Posting Type *</label>
            <select
              name="postingType"
              value={formData.postingType}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Sell">Sell</option>
              <option value="Rent">Rent</option>
            </select>
          </div>
        </div>
      </div>

      {/* Basic Details */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
        <h2>2. Basic Details</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm text-gray-700 mb-2">Property Title *</label>
            <input
              type="text"
              name="propertyTitle"
              value={formData.propertyTitle}
              onChange={handleChange}
              required
              placeholder="e.g., Luxury 3BHK Apartment in Prime Location"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm text-gray-700 mb-2">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Describe your property..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {selectedType !== 'Plot/Land' && (
            <div>
              <label className="block text-sm text-gray-700 mb-2">BHK Type</label>
              <select
                name="bhkType"
                value={formData.bhkType}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select BHK</option>
                <option value="1 RK">1 RK</option>
                <option value="1 BHK">1 BHK</option>
                <option value="2 BHK">2 BHK</option>
                <option value="3 BHK">3 BHK</option>
                <option value="4 BHK">4 BHK</option>
                <option value="5+ BHK">5+ BHK</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-700 mb-2">Price *</label>
            <input
              type="text"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              placeholder="e.g., 85,00,000"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {selectedType !== 'Plot/Land' && (
            <>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Built-up Area (sq.ft) *</label>
                <input
                  type="text"
                  name="builtUpArea"
                  value={formData.builtUpArea}
                  onChange={handleChange}
                  required
                  placeholder="e.g., 1650"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Carpet Area (sq.ft)</label>
                <input
                  type="text"
                  name="carpetArea"
                  value={formData.carpetArea}
                  onChange={handleChange}
                  placeholder="e.g., 1450"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Property Age</label>
                <select
                  name="propertyAge"
                  value={formData.propertyAge}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Age</option>
                  <option value="0-1 years">0-1 years</option>
                  <option value="1-5 years">1-5 years</option>
                  <option value="5-10 years">5-10 years</option>
                  <option value="10+ years">10+ years</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Property Status</label>
                <select
                  name="propertyStatus"
                  value={formData.propertyStatus}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Ready to Move">Ready to Move</option>
                  <option value="Under Construction">Under Construction</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Total Floors</label>
                <input
                  type="text"
                  name="totalFloors"
                  value={formData.totalFloors}
                  onChange={handleChange}
                  placeholder="e.g., 15"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Your Floor</label>
                <input
                  type="text"
                  name="yourFloor"
                  value={formData.yourFloor}
                  onChange={handleChange}
                  placeholder="e.g., 7"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Facing Direction</label>
                <select
                  name="facingDirection"
                  value={formData.facingDirection}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Direction</option>
                  <option value="North">North</option>
                  <option value="South">South</option>
                  <option value="East">East</option>
                  <option value="West">West</option>
                  <option value="North-East">North-East</option>
                  <option value="North-West">North-West</option>
                  <option value="South-East">South-East</option>
                  <option value="South-West">South-West</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Maintenance Charges</label>
                <input
                  type="text"
                  name="maintenanceCharges"
                  value={formData.maintenanceCharges}
                  onChange={handleChange}
                  placeholder="e.g., 2500/month"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </>
          )}

          {selectedType === 'Plot/Land' && (
            <>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Plot Size *</label>
                <input
                  type="text"
                  name="plotSize"
                  value={formData.plotSize || ''}
                  onChange={handleChange}
                  required
                  placeholder="e.g., 150 sq yards"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Plot Type</label>
                <select
                  name="plotType"
                  value={formData.plotType || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Type</option>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Agricultural">Agricultural</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Location Details */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
        <h2>3. Location Details</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm text-gray-700 mb-2">City *</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
              placeholder="e.g., Mohali"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Locality / Sector *</label>
            <input
              type="text"
              name="locality"
              value={formData.locality}
              onChange={handleChange}
              required
              placeholder="e.g., Sector 76"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Society Name</label>
            <input
              type="text"
              name="societyName"
              value={formData.societyName}
              onChange={handleChange}
              placeholder="e.g., Green Valley Apartments"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Landmark</label>
            <input
              type="text"
              name="landmark"
              value={formData.landmark}
              onChange={handleChange}
              placeholder="e.g., Near Airport"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Pincode</label>
            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              placeholder="e.g., 160071"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Google Map Link</label>
            <input
              type="url"
              name="mapLink"
              value={formData.mapLink}
              onChange={handleChange}
              placeholder="https://maps.google.com/..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Furnishing (Only for non-plot properties) */}
      {selectedType !== 'Plot/Land' && (
        <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
          <h2>4. Furnishing Type</h2>
          
          <div>
            <label className="block text-sm text-gray-700 mb-2">Furnishing Type</label>
            <select
              name="furnishingType"
              value={formData.furnishingType}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Fully Furnished">Fully Furnished</option>
              <option value="Semi Furnished">Semi Furnished</option>
              <option value="Unfurnished">Unfurnished</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-3">Furnishing Items</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {furnishingItems[formData.furnishingType as keyof typeof furnishingItems]?.map((item) => (
                <label key={item} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.furnishings.includes(item)}
                    onChange={() => handleCheckboxGroup('furnishings', item)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Amenities */}
      {selectedType !== 'Plot/Land' && selectedType !== 'Room' && selectedType !== 'PG' && (
        <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
          <h2>5. Society / Building Amenities</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {amenitiesList.map((amenity) => (
              <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.amenities.includes(amenity)}
                  onChange={() => handleCheckboxGroup('amenities', amenity)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{amenity}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Parking */}
      {selectedType !== 'Plot/Land' && (
        <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
          <h2>6. Parking Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-gray-700 mb-2">Car Parking</label>
              <select
                name="carParking"
                value={formData.carParking}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select</option>
                <option value="None">None</option>
                <option value="1 Open">1 Open</option>
                <option value="1 Covered">1 Covered</option>
                <option value="2 Open">2 Open</option>
                <option value="2 Covered">2 Covered</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">Bike Parking</label>
              <select
                name="bikeParking"
                value={formData.bikeParking}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select</option>
                <option value="None">None</option>
                <option value="Available">Available</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Additional Rooms */}
      {selectedType !== 'Plot/Land' && selectedType !== 'Room' && selectedType !== 'PG' && (
        <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
          <h2>7. Additional Rooms</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {additionalRoomsList.map((room) => (
              <label key={room} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.additionalRooms.includes(room)}
                  onChange={() => handleCheckboxGroup('additionalRooms', room)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{room}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Legal Information */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
        <h2>8. Legal Information</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="reraApproved"
              checked={formData.reraApproved}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">RERA Approved</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="registryAvailable"
              checked={formData.registryAvailable}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Registry Available</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="loanAvailable"
              checked={formData.loanAvailable}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Loan Available</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="taxPaid"
              checked={formData.taxPaid}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Tax Paid</span>
          </label>
        </div>
      </div>

      {/* Images */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
        <h2>9. Upload Images</h2>
        
        <div className="space-y-6">
          <div>
            <ImageUploader
              value={formData.mainImage}
              onChange={(url) => setFormData((prev: any) => ({ ...prev, mainImage: url }))}
              label="Main Property Image"
              required
            />
          </div>

          <div>
            <MultiImageUploader
              value={formData.otherImages}
              onChange={(urls) => setFormData((prev: any) => ({ ...prev, otherImages: urls }))}
              label="Other Property Images"
              maxImages={10}
            />
          </div>

          <div>
            <ImageUploader
              value={formData.floorPlan}
              onChange={(url) => setFormData((prev: any) => ({ ...prev, floorPlan: url }))}
              label="Floor Plan (Optional)"
            />
          </div>
        </div>
      </div>

      {/* Owner Details */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-6">
        <h2>10. Owner / Broker Details</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm text-gray-700 mb-2">Name *</label>
            <input
              type="text"
              name="ownerName"
              value={formData.ownerName}
              onChange={handleChange}
              required
              placeholder="Owner/Broker Name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Mobile *</label>
            <input
              type="tel"
              name="ownerMobile"
              value={formData.ownerMobile}
              onChange={handleChange}
              required
              placeholder="+91 XXXXX XXXXX"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">WhatsApp</label>
            <input
              type="tel"
              name="ownerWhatsapp"
              value={formData.ownerWhatsapp}
              onChange={handleChange}
              placeholder="+91 XXXXX XXXXX"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Email</label>
            <input
              type="email"
              name="ownerEmail"
              value={formData.ownerEmail}
              onChange={handleChange}
              placeholder="email@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </form>
  );
}