import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, MapPin, Share2, Heart, Phone, Mail, MessageCircle, 
  Home, Maximize, Calendar, Compass, Building2, Check, X as XIcon,
  Car, Bike, Shield, Wifi, Dumbbell, Droplets, Trees, Users,
  ChevronLeft, ChevronRight, ExternalLink
} from 'lucide-react';
import { propertiesApi } from '../../utils/propertiesApi'; // Changed from mockApi to real API
import { SkeletonLoader } from '../ui/SkeletonLoader';

export function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [property, setProperty] = useState<any>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showAllPhotos, setShowAllPhotos] = useState(false);

  useEffect(() => {
    loadProperty();
  }, [id]);

  const loadProperty = async () => {
    setLoading(true);
    try {
      const data = await propertiesApi.getById(parseInt(id || '0'));
      setProperty(data);
    } catch (error) {
      console.error('Error loading property:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? property.images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => 
      prev === property.images.length - 1 ? 0 : prev + 1
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader type="card" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl text-gray-600">Property not found</h2>
        <Link to="/properties" className="text-blue-600 hover:underline mt-4 inline-block">
          Back to listings
        </Link>
      </div>
    );
  }

  const allImages = [property.mainImage, ...(property.otherImages || [])].filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Listings
      </button>

      {/* Image Gallery */}
      <div className="bg-white rounded-lg overflow-hidden">
        {allImages.length > 0 ? (
          <div className="relative">
            <div className="aspect-[16/9] md:aspect-[21/9] bg-gray-100">
              <img
                src={allImages[currentImageIndex]}
                alt={property.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Image Navigation */}
            {allImages.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>

                {/* Image Counter */}
                <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/70 text-white rounded-full text-sm">
                  {currentImageIndex + 1} / {allImages.length}
                </div>

                {/* Show All Photos Button */}
                <button
                  onClick={() => setShowAllPhotos(!showAllPhotos)}
                  className="absolute bottom-4 left-4 px-4 py-2 bg-white hover:bg-gray-50 rounded-lg text-sm shadow-lg"
                >
                  Show all {allImages.length} photos
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="aspect-[16/9] bg-gray-200 flex items-center justify-center">
            <Home className="w-24 h-24 text-gray-400" />
          </div>
        )}

        {/* Thumbnail Gallery */}
        {showAllPhotos && allImages.length > 1 && (
          <div className="grid grid-cols-4 md:grid-cols-6 gap-2 p-4 border-t">
            {allImages.map((image, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`aspect-square rounded-lg overflow-hidden border-2 ${
                  currentImageIndex === index ? 'border-blue-500' : 'border-transparent'
                }`}
              >
                <img
                  src={image}
                  alt={`${property.title} ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Property Header */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {property.propertyType}
                  </span>
                  <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                    For {property.postingType}
                  </span>
                  {property.reraApproved && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      RERA Approved
                    </span>
                  )}
                </div>
                <h1 className="text-3xl mb-2">{property.title}</h1>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-5 h-5" />
                  <span>{property.locality}, {property.city} - {property.pincode}</span>
                </div>
                {property.societyName && (
                  <p className="text-gray-600 mt-1">{property.societyName}</p>
                )}
              </div>

              <div className="flex gap-2">
                <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Share2 className="w-5 h-5" />
                </button>
                <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Heart className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Price */}
            <div className="border-t pt-4">
              <div className="text-3xl text-blue-600">
                {property.price}
                {property.postingType === 'Rent' && <span className="text-xl">/month</span>}
              </div>
              {property.maintenanceCharges && (
                <p className="text-gray-600 mt-1">
                  Maintenance: ₹{property.maintenanceCharges}/month
                </p>
              )}
            </div>
          </div>

          {/* Basic Details */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h2 className="text-xl mb-4">Basic Details</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {property.bhkType && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">BHK Type</div>
                  <div className="flex items-center gap-2">
                    <Home className="w-5 h-5 text-gray-400" />
                    <span>{property.bhkType}</span>
                  </div>
                </div>
              )}
              {property.builtUpArea && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Built-up Area</div>
                  <div className="flex items-center gap-2">
                    <Maximize className="w-5 h-5 text-gray-400" />
                    <span>{property.builtUpArea} sq ft</span>
                  </div>
                </div>
              )}
              {property.carpetArea && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Carpet Area</div>
                  <div className="flex items-center gap-2">
                    <Maximize className="w-5 h-5 text-gray-400" />
                    <span>{property.carpetArea} sq ft</span>
                  </div>
                </div>
              )}
              {property.propertyAge && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Property Age</div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span>{property.propertyAge}</span>
                  </div>
                </div>
              )}
              {property.propertyStatus && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Status</div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-gray-400" />
                    <span>{property.propertyStatus}</span>
                  </div>
                </div>
              )}
              {property.totalFloors && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Total Floors</div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-gray-400" />
                    <span>{property.totalFloors}</span>
                  </div>
                </div>
              )}
              {property.yourFloor && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Your Floor</div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-gray-400" />
                    <span>Floor {property.yourFloor}</span>
                  </div>
                </div>
              )}
              {property.facingDirection && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Facing</div>
                  <div className="flex items-center gap-2">
                    <Compass className="w-5 h-5 text-gray-400" />
                    <span>{property.facingDirection}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {property.description && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>
          )}

          {/* Location Details */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h2 className="text-xl mb-4">Location Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500 mb-1">City</div>
                <div>{property.city}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">Locality / Sector</div>
                <div>{property.locality}</div>
              </div>
              {property.societyName && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Society Name</div>
                  <div>{property.societyName}</div>
                </div>
              )}
              {property.landmark && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Landmark</div>
                  <div>{property.landmark}</div>
                </div>
              )}
              {property.pincode && (
                <div>
                  <div className="text-sm text-gray-500 mb-1">Pincode</div>
                  <div>{property.pincode}</div>
                </div>
              )}
            </div>
            {property.mapLink && (
              <a
                href={property.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-4 text-blue-600 hover:underline"
              >
                View on Google Maps
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          {/* Furnishing */}
          {property.furnishingType && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">Furnishing Type</h2>
              <div className="mb-4">
                <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg">
                  {property.furnishingType}
                </span>
              </div>
              
              {property.furnishings && property.furnishings.length > 0 && (
                <>
                  <h3 className="text-lg mb-3">Furnishing Items Included:</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {property.furnishings.map((item: string) => (
                      <div key={item} className="flex items-center gap-2 text-gray-700">
                        <Check className="w-5 h-5 text-green-600" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">Society / Building Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.amenities.map((amenity: string) => (
                  <div key={amenity} className="flex items-center gap-3">
                    {getAmenityIcon(amenity)}
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Parking */}
          {(property.carParking || property.bikeParking) && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">Parking Details</h2>
              <div className="space-y-3">
                {property.carParking && (
                  <div className="flex items-center gap-3">
                    <Car className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="font-medium">Car Parking</div>
                      <div className="text-sm text-gray-600">{property.carParking}</div>
                    </div>
                  </div>
                )}
                {property.bikeParking && (
                  <div className="flex items-center gap-3">
                    <Bike className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="font-medium">Bike Parking</div>
                      <div className="text-sm text-gray-600">{property.bikeParking}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Additional Rooms */}
          {property.additionalRooms && property.additionalRooms.length > 0 && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">Additional Rooms</h2>
              <div className="flex flex-wrap gap-2">
                {property.additionalRooms.map((room: string) => (
                  <span key={room} className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg">
                    {room}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Legal Information */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h2 className="text-xl mb-4">Legal Information</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-gray-700">RERA Approved</span>
                <div className="flex items-center gap-2">
                  {property.reraApproved ? (
                    <>
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-gray-600">{property.reraNumber || 'Yes'}</span>
                    </>
                  ) : (
                    <XIcon className="w-5 h-5 text-red-600" />
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-gray-700">Registry Available</span>
                {property.registryAvailable ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : (
                  <XIcon className="w-5 h-5 text-red-600" />
                )}
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-gray-700">Loan Available</span>
                {property.loanAvailable ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : (
                  <XIcon className="w-5 h-5 text-red-600" />
                )}
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-700">Tax Paid</span>
                {property.taxPaid ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : (
                  <XIcon className="w-5 h-5 text-red-600" />
                )}
              </div>
            </div>
          </div>

          {/* Floor Plan */}
          {property.floorPlan && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">Floor Plan</h2>
              <img
                src={property.floorPlan}
                alt="Floor Plan"
                className="w-full rounded-lg border"
              />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 space-y-6">
            {/* Contact Card */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg mb-4">Contact Owner</h3>
              
              <div className="space-y-3 mb-4">
                {property.ownerName && (
                  <div>
                    <div className="text-sm text-gray-500">Name</div>
                    <div>{property.ownerName}</div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {property.ownerMobile && (
                  <a
                    href={`tel:${property.ownerMobile}`}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Phone className="w-5 h-5" />
                    Call Now
                  </a>
                )}
                {property.ownerWhatsapp && (
                  <a
                    href={`https://wa.me/${property.ownerWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <MessageCircle className="w-5 h-5" />
                    WhatsApp
                  </a>
                )}
                {property.ownerEmail && (
                  <a
                    href={`mailto:${property.ownerEmail}`}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <Mail className="w-5 h-5" />
                    Email
                  </a>
                )}
              </div>
            </div>

            {/* Map (Placeholder) */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg mb-4">Location on Map</h3>
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MapPin className="w-12 h-12 mx-auto mb-2" />
                  <p className="text-sm">Map View</p>
                  <p className="text-xs mt-1">{property.locality}, {property.city}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function to get amenity icons
function getAmenityIcon(amenity: string) {
  const iconMap: Record<string, any> = {
    'Lift': Building2,
    'Security Guard': Shield,
    'CCTV': Shield,
    'Power Backup': Shield,
    'Gym': Dumbbell,
    'Swimming Pool': Droplets,
    'Park': Trees,
    'Kids Play Area': Users,
    'Visitor Parking': Car,
    'Wifi': Wifi,
  };

  const Icon = iconMap[amenity] || Check;
  return <Icon className="w-5 h-5 text-blue-600" />;
}