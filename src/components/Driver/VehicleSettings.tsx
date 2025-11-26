import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Car, Plus, Trash2, CheckCircle, Image as ImageIcon, Star, Upload } from 'lucide-react';

interface Vehicle {
  id: string;
  driver_id: string;
  vehicle_type: string;
  make: string;
  model: string;
  year: number | null;
  plate: string | null;
  image_url: string | null;
  is_primary: boolean;
  created_at: string;
}

const carTypeOptions = [
  { value: 'standard', label: 'Standard – 3 people, 4 luggage' },
  { value: 'executive', label: 'Executive – 3 people, 3 luggage' },
  { value: 'van', label: 'Van – 7 people, 8 luggage' },
  { value: 'premium', label: 'Premium – 2 people, 2 luggage' }
];

const VehicleSettings: React.FC = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [formData, setFormData] = useState({
    vehicleType: '',
    make: '',
    model: '',
    year: '',
    plate: '',
    isPrimary: false
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      fetchVehicles();
    }
  }, [user]);

  const fetchVehicles = async () => {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('driver_id', user?.id)
        .order('is_primary', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVehicles(data || []);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setMessage({ type: 'error', text: 'Please select a valid image file' });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Image size must be less than 5MB' });
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('vehicle-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('vehicle-images')
        .getPublicUrl(fileName);

      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      let imageUrl = null;
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      if (formData.isPrimary) {
        await supabase
          .from('vehicles')
          .update({ is_primary: false })
          .eq('driver_id', user?.id);
      }

      const { error } = await supabase
        .from('vehicles')
        .insert([{
          driver_id: user?.id,
          vehicle_type: formData.vehicleType,
          make: formData.make,
          model: formData.model,
          year: formData.year ? parseInt(formData.year) : null,
          plate: formData.plate || null,
          image_url: imageUrl,
          is_primary: formData.isPrimary || vehicles.length === 0
        }]);

      if (error) throw error;

      setMessage({ type: 'success', text: 'Vehicle added successfully!' });
      setShowAddModal(false);
      setFormData({
        vehicleType: '',
        make: '',
        model: '',
        year: '',
        plate: '',
        isPrimary: false
      });
      setImageFile(null);
      setImagePreview(null);
      fetchVehicles();
    } catch (error: any) {
      console.error('Error adding vehicle:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to add vehicle' });
    } finally {
      setSaving(false);
    }
  };

  const deleteVehicle = async (vehicleId: string) => {
    if (!confirm('Are you sure you want to delete this vehicle?')) return;

    try {
      const { error } = await supabase
        .from('vehicles')
        .delete()
        .eq('id', vehicleId);

      if (error) throw error;

      setMessage({ type: 'success', text: 'Vehicle deleted successfully!' });
      fetchVehicles();
    } catch (error: any) {
      console.error('Error deleting vehicle:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to delete vehicle' });
    }
  };

  const setPrimaryVehicle = async (vehicleId: string) => {
    try {
      // Unset all primary vehicles
      await supabase
        .from('vehicles')
        .update({ is_primary: false })
        .eq('driver_id', user?.id);

      // Set the selected vehicle as primary
      const { error } = await supabase
        .from('vehicles')
        .update({ is_primary: true })
        .eq('id', vehicleId);

      if (error) throw error;

      setMessage({ type: 'success', text: 'Primary vehicle updated!' });
      fetchVehicles();
    } catch (error: any) {
      console.error('Error setting primary vehicle:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to set primary vehicle' });
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading your vehicles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6 rounded-t-2xl">
        <h2 className="text-2xl font-bold text-white">Vehicle Settings</h2>
        <p className="text-blue-100">Manage your vehicles and upload images</p>
      </div>

      <div className="p-8">
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
            'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">
            {vehicles.length === 0 ? 'No vehicles added yet' : `${vehicles.length} vehicle${vehicles.length > 1 ? 's' : ''}`}
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>Add Vehicle</span>
          </button>
        </div>

        {vehicles.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
            <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Vehicles Yet</h3>
            <p className="text-gray-600 mb-4">Add your first vehicle to start submitting offers</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200"
            >
              Add Your First Vehicle
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className={`border rounded-lg p-6 ${
                  vehicle.is_primary ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                }`}
              >
                {vehicle.is_primary && (
                  <div className="flex items-center space-x-2 text-blue-600 font-medium mb-3">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm">Primary Vehicle</span>
                  </div>
                )}

                {vehicle.image_url && (
                  <img
                    src={vehicle.image_url}
                    alt={`${vehicle.make} ${vehicle.model}`}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}

                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {vehicle.make} {vehicle.model}
                </h3>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <p><strong>Type:</strong> {carTypeOptions.find(opt => opt.value === vehicle.vehicle_type)?.label}</p>
                  {vehicle.year && <p><strong>Year:</strong> {vehicle.year}</p>}
                  {vehicle.plate && <p><strong>Plate:</strong> {vehicle.plate}</p>}
                </div>

                <div className="flex space-x-2">
                  {!vehicle.is_primary && (
                    <button
                      onClick={() => setPrimaryVehicle(vehicle.id)}
                      className="flex-1 flex items-center justify-center space-x-1 bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors duration-200"
                    >
                      <Star className="w-4 h-4" />
                      <span>Set as Primary</span>
                    </button>
                  )}
                  <button
                    onClick={() => deleteVehicle(vehicle.id)}
                    className="flex items-center justify-center space-x-1 bg-red-100 text-red-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Vehicle Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 rounded-t-2xl">
              <h3 className="text-xl font-bold text-white">Add New Vehicle</h3>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Vehicle Type *
                </label>
                <select
                  value={formData.vehicleType}
                  onChange={(e) => setFormData(prev => ({ ...prev, vehicleType: e.target.value }))}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select vehicle type</option>
                  {carTypeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Make *
                  </label>
                  <input
                    type="text"
                    value={formData.make}
                    onChange={(e) => setFormData(prev => ({ ...prev, make: e.target.value }))}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Mercedes-Benz"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Model *
                  </label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., E-Class"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Year
                  </label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData(prev => ({ ...prev, year: e.target.value }))}
                    min="2000"
                    max={new Date().getFullYear() + 1}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="2020"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    License Plate
                  </label>
                  <input
                    type="text"
                    value={formData.plate}
                    onChange={(e) => setFormData(prev => ({ ...prev, plate: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="ABC-123"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Vehicle Image
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 transition-colors duration-200 flex items-center justify-center space-x-2 text-gray-600 hover:text-blue-600"
                >
                  <Upload className="w-5 h-5" />
                  <span>{imageFile ? 'Change Image' : 'Upload Image'}</span>
                </button>
                <p className="text-sm text-gray-500 mt-1">
                  Supported formats: JPG, PNG, WebP, GIF (Max 5MB)
                </p>
                {imagePreview && (
                  <div className="mt-3 relative">
                    <img
                      src={imagePreview}
                      alt="Vehicle preview"
                      className="w-full h-48 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPrimary"
                  checked={formData.isPrimary}
                  onChange={(e) => setFormData(prev => ({ ...prev, isPrimary: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="isPrimary" className="text-sm text-gray-700">
                  Set as primary vehicle (used by default for offers)
                </label>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setFormData({
                      vehicleType: '',
                      make: '',
                      model: '',
                      year: '',
                      plate: '',
                      isPrimary: false
                    });
                    setImageFile(null);
                    setImagePreview(null);
                  }}
                  className="flex-1 py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {uploading ? 'Uploading Image...' : saving ? 'Adding...' : 'Add Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleSettings;
