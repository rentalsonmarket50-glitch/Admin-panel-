import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, MapPin, Share2, Heart, Download, 
  Home, Building2, Check, ChevronLeft, ChevronRight,
  Shield, FileText
} from 'lucide-react';
import { preLaunchKvApi } from '../../utils/kvClient'; // Changed to KV API
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { toast } from 'sonner';

export function PreLaunchDetails() {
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
      const data = await preLaunchKvApi.getById(parseInt(id || '0'));
      if (data) {
        setProperty(data);
      } else {
        toast.error('Property not found');
        navigate('/pre-launch');
      }
    } catch (error) {
      console.error('Error loading property:', error);
      toast.error('Failed to load property details');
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
  };

  if (!property) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl text-gray-600">Pre-Launch Property not found</h2>
        <Link to="/pre-launch" className="text-blue-600 hover:underline mt-4 inline-block">
          Back to Pre-Launch Listings
        </Link>
      </div>
    );
  }

  const allImages = [property.mainImage, ...(property.secondaryImages || [])].filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Pre-Launch Listings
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
                  <span className="px-3 py-1 bg-orange-100 text-orange-800 text-sm rounded-full">
                    Pre-Launch
                  </span>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {property.status}
                  </span>
                  {property.rera && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      RERA
                    </span>
                  )}
                </div>
                
                <h1 className="text-3xl mb-2">{property.title}</h1>
                
                {property.subtitle && (
                  <p className="text-lg text-gray-600 mb-3">{property.subtitle}</p>
                )}
                
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-5 h-5" />
                  <span>{property.location}</span>
                </div>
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

            {/* Price & Details */}
            <div className="border-t pt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-gray-500 mb-1">Price</div>
                  <div className="text-2xl text-blue-600">{property.price}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Configurations</div>
                  <div className="text-lg">{property.bhkTypes}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Area</div>
                  <div className="text-lg">{property.area}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {property.description && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">About Project</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>
          )}

          {/* Features */}
          {property.features && property.features.length > 0 && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">Features & Amenities</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {property.features.map((feature: string, index: number) => (
                  <div key={index} className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RERA Information */}
          {property.rera && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">Legal Information</h2>
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-700">RERA Registration</span>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-600" />
                  <span className="text-sm text-gray-600">{property.rera}</span>
                </div>
              </div>
            </div>
          )}

          {/* Videos */}
          {property.videos && property.videos.length > 0 && (
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl mb-4">Videos</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {property.videos.map((video: string, index: number) => (
                  <div key={index} className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                    <a
                      href={video}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      Watch Video {index + 1}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 space-y-6">
            {/* Download Brochure */}
            {property.brochure && (
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg mb-4">Download Brochure</h3>
                <a
                  href={property.brochure}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Download className="w-5 h-5" />
                  Download PDF
                </a>
              </div>
            )}

            {/* Contact Card */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg mb-4">Interested?</h3>
              <p className="text-sm text-gray-600 mb-4">
                Get in touch with us for more information and site visits.
              </p>
              
              <div className="space-y-2">
                <button className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">
                  <FileText className="w-5 h-5" />
                  Request Callback
                </button>
                <button className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <MapPin className="w-5 h-5" />
                  Schedule Site Visit
                </button>
              </div>
            </div>

            {/* Project Details */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg mb-4">Project Details</h3>
              <div className="space-y-3">
                <div>
                  <div className="text-sm text-gray-500">Status</div>
                  <div className="text-gray-900">{property.status}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Location</div>
                  <div className="text-gray-900">{property.location}</div>
                </div>
                {property.rera && (
                  <div>
                    <div className="text-sm text-gray-500">RERA</div>
                    <div className="text-gray-900">{property.rera}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}