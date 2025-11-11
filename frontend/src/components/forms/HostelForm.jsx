import React, { useState } from 'react';

const HostelForm = ({ initialData, centers, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Boys',
    capacity: '',
    occupancy: 0,
    address: '',
    center: '',
    additionalDetails: {
      amenities: [],
      contactPerson: '',
      contactPhone: '',
    },
    ...initialData,
    center: initialData?.center?._id || '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const amenitiesList = ['WiFi', 'AC', 'Laundry', 'Gym', 'Security', 'Parking', 'Canteen', 'Library'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('additionalDetails.')) {
      const key = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        additionalDetails: {
          ...prev.additionalDetails,
          [key]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleAmenityToggle = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      additionalDetails: {
        ...prev.additionalDetails,
        amenities: prev.additionalDetails.amenities.includes(amenity)
          ? prev.additionalDetails.amenities.filter((a) => a !== amenity)
          : [...prev.additionalDetails.amenities, amenity],
      },
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Hostel name is required';
    if (!formData.center) newErrors.center = 'Please select a center';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.capacity || formData.capacity <= 0) newErrors.capacity = 'Capacity must be greater than 0';
    if (formData.occupancy < 0) newErrors.occupancy = 'Occupancy cannot be negative';
    if (formData.occupancy > formData.capacity)
      newErrors.occupancy = 'Occupancy cannot exceed capacity';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Hostel Name */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Hostel Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`input ${errors.name ? 'border-red-500' : ''}`}
            placeholder="Enter hostel name"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
          <select name="type" value={formData.type} onChange={handleChange} className="input">
            <option value="Boys">Boys</option>
            <option value="Girls">Girls</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Capacity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Capacity *</label>
          <input
            type="number"
            name="capacity"
            value={formData.capacity}
            onChange={handleChange}
            className={`input ${errors.capacity ? 'border-red-500' : ''}`}
            placeholder="Enter capacity"
            min="1"
          />
          {errors.capacity && <p className="text-red-500 text-sm mt-1">{errors.capacity}</p>}
        </div>

        {/* Occupancy */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current Occupancy</label>
          <input
            type="number"
            name="occupancy"
            value={formData.occupancy}
            onChange={handleChange}
            className={`input ${errors.occupancy ? 'border-red-500' : ''}`}
            placeholder="Enter occupancy"
            min="0"
          />
          {errors.occupancy && <p className="text-red-500 text-sm mt-1">{errors.occupancy}</p>}
        </div>

        {/* Center */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Center *</label>
          <select
            name="center"
            value={formData.center}
            onChange={handleChange}
            className={`input ${errors.center ? 'border-red-500' : ''}`}
          >
            <option value="">Select a center</option>
            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.centerName} - {center.city}
              </option>
            ))}
          </select>
          {errors.center && <p className="text-red-500 text-sm mt-1">{errors.center}</p>}
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows="2"
            className={`input ${errors.address ? 'border-red-500' : ''}`}
            placeholder="Enter hostel address"
          />
          {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
        </div>

        {/* Contact Person */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person</label>
          <input
            type="text"
            name="additionalDetails.contactPerson"
            value={formData.additionalDetails.contactPerson}
            onChange={handleChange}
            className="input"
            placeholder="Enter contact person name"
          />
        </div>

        {/* Contact Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label>
          <input
            type="tel"
            name="additionalDetails.contactPhone"
            value={formData.additionalDetails.contactPhone}
            onChange={handleChange}
            className="input"
            placeholder="Enter contact phone"
            maxLength="10"
          />
        </div>

        {/* Amenities */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {amenitiesList.map((amenity) => (
              <label key={amenity} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.additionalDetails.amenities.includes(amenity)}
                  onChange={() => handleAmenityToggle(amenity)}
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
                <span className="text-sm text-gray-700">{amenity}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button type="button" onClick={onCancel} className="btn-secondary" disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : initialData ? 'Update Hostel' : 'Create Hostel'}
        </button>
      </div>
    </form>
  );
};

export default HostelForm;
