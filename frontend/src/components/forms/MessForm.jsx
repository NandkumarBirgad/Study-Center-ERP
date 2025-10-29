import React, { useState } from 'react';

const MessForm = ({ initialData, centers, hostels, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    messName: '',
    location: '',
    center: '',
    hostel: '',
    seatingCapacity: '',
    monthlyFee: '',
    breakfastTime: '08:00',
    lunchTime: '13:00',
    dinnerTime: '20:00',
    isActive: true,
    menuType: 'Vegetarian',
    contactPerson: '',
    contactPhone: '',
    ...initialData,
    center: initialData?.center?._id || '',
    hostel: initialData?.hostel?._id || '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.messName.trim()) {
      newErrors.messName = 'Mess name is required';
    }

    if (!formData.center) {
      newErrors.center = 'Please select a center';
    }

    if (!formData.seatingCapacity || formData.seatingCapacity <= 0) {
      newErrors.seatingCapacity = 'Seating capacity must be greater than 0';
    }

    if (!formData.monthlyFee || formData.monthlyFee < 0) {
      newErrors.monthlyFee = 'Monthly fee must be 0 or greater';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const filteredHostels = hostels.filter(
    (h) => !formData.center || h.center?._id === formData.center
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Basic Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mess Name *
            </label>
            <input
              type="text"
              name="messName"
              value={formData.messName}
              onChange={handleChange}
              className={`input ${errors.messName ? 'border-red-500' : ''}`}
              placeholder="Enter mess name"
            />
            {errors.messName && (
              <p className="text-red-500 text-sm mt-1">{errors.messName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Center *
            </label>
            <select
              name="center"
              value={formData.center}
              onChange={handleChange}
              className={`input ${errors.center ? 'border-red-500' : ''}`}
            >
              <option value="">Select a center</option>
              {centers.map((center) => (
                <option key={center._id} value={center._id}>
                  {center.centerName}
                </option>
              ))}
            </select>
            {errors.center && (
              <p className="text-red-500 text-sm mt-1">{errors.center}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hostel (Optional)
            </label>
            <select
              name="hostel"
              value={formData.hostel}
              onChange={handleChange}
              className="input"
              disabled={!formData.center}
            >
              <option value="">Select a hostel</option>
              {filteredHostels.map((hostel) => (
                <option key={hostel._id} value={hostel._id}>
                  {hostel.hostelName}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="input"
              placeholder="Enter location"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Seating Capacity *
            </label>
            <input
              type="number"
              name="seatingCapacity"
              value={formData.seatingCapacity}
              onChange={handleChange}
              className={`input ${errors.seatingCapacity ? 'border-red-500' : ''}`}
              placeholder="Enter seating capacity"
              min="1"
            />
            {errors.seatingCapacity && (
              <p className="text-red-500 text-sm mt-1">{errors.seatingCapacity}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Monthly Fee (₹) *
            </label>
            <input
              type="number"
              name="monthlyFee"
              value={formData.monthlyFee}
              onChange={handleChange}
              className={`input ${errors.monthlyFee ? 'border-red-500' : ''}`}
              placeholder="Enter monthly fee"
              min="0"
            />
            {errors.monthlyFee && (
              <p className="text-red-500 text-sm mt-1">{errors.monthlyFee}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Menu Type
            </label>
            <select
              name="menuType"
              value={formData.menuType}
              onChange={handleChange}
              className="input"
            >
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
              <option value="Both">Both</option>
            </select>
          </div>
        </div>
      </div>

      {/* Meal Timings */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Meal Timings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Breakfast Time
            </label>
            <input
              type="time"
              name="breakfastTime"
              value={formData.breakfastTime}
              onChange={handleChange}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lunch Time
            </label>
            <input
              type="time"
              name="lunchTime"
              value={formData.lunchTime}
              onChange={handleChange}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dinner Time
            </label>
            <input
              type="time"
              name="dinnerTime"
              value={formData.dinnerTime}
              onChange={handleChange}
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Contact Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contact Person
            </label>
            <input
              type="text"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={handleChange}
              className="input"
              placeholder="Enter contact person name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contact Phone
            </label>
            <input
              type="tel"
              name="contactPhone"
              value={formData.contactPhone}
              onChange={handleChange}
              className="input"
              placeholder="Enter contact phone"
              maxLength="10"
            />
          </div>
        </div>
      </div>

      {/* Status */}
      <div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
          />
          <span className="text-sm font-medium text-gray-700">
            Mess is currently active
          </span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={loading}
        >
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading
            ? 'Saving...'
            : initialData
            ? 'Update Mess'
            : 'Create Mess'}
        </button>
      </div>
    </form>
  );
};

export default MessForm;