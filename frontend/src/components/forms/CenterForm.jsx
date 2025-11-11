import React, { useState, useEffect } from 'react';
import { Country, State, City } from 'country-state-city';

const CenterForm = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    centerName: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    email: '',
    ...initialData,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  // Get India country code
  const indiaCountry = Country.getAllCountries().find(country => country.isoCode === 'IN');
  const [selectedState, setSelectedState] = useState(null);
  const [availableStates, setAvailableStates] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);

  // Initialize states on mount
  useEffect(() => {
    if (indiaCountry) {
      const states = State.getStatesOfCountry('IN');
      setAvailableStates(states);
      
      // If initial data has state, set it and load cities
      if (initialData?.state) {
        const stateObj = states.find(s => s.name === initialData.state);
        if (stateObj) {
          setSelectedState(stateObj.isoCode);
          const cities = City.getCitiesOfState('IN', stateObj.isoCode);
          setAvailableCities(cities);
        }
      }
    }
  }, [initialData, indiaCountry]);

  const handleStateChange = (e) => {
    const stateIsoCode = e.target.value;
    setSelectedState(stateIsoCode);
    
    if (stateIsoCode) {
      const stateObj = availableStates.find(s => s.isoCode === stateIsoCode);
      setFormData((prev) => ({ ...prev, state: stateObj?.name || '', city: '' }));
      const cities = City.getCitiesOfState('IN', stateIsoCode);
      setAvailableCities(cities);
    } else {
      setFormData((prev) => ({ ...prev, state: '', city: '' }));
      setAvailableCities([]);
    }
    
    if (errors.state) {
      setErrors((prev) => ({ ...prev, state: '' }));
    }
  };

  const handleCityChange = (e) => {
    const cityName = e.target.value;
    setFormData((prev) => ({ ...prev, city: cityName }));
    if (errors.city) {
      setErrors((prev) => ({ ...prev, city: '' }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.centerName.trim()) {
      newErrors.centerName = 'Center name is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (formData.phone && !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits';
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Center Name */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Center Name *
          </label>
          <input
            type="text"
            name="centerName"
            value={formData.centerName}
            onChange={handleChange}
            className={`input ${errors.centerName ? 'border-red-500' : ''}`}
            placeholder="Enter center name"
          />
          {errors.centerName && (
            <p className="text-red-500 text-sm mt-1">{errors.centerName}</p>
          )}
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Address
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows="2"
            className="input"
            placeholder="Enter full address"
          />
        </div>

        {/* State */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            State *
          </label>
          <select
            name="state"
            value={selectedState || ''}
            onChange={handleStateChange}
            className={`input ${errors.state ? 'border-red-500' : ''}`}
          >
            <option value="">Select a state</option>
            {availableStates.map((state) => (
              <option key={state.isoCode} value={state.isoCode}>
                {state.name}
              </option>
            ))}
          </select>
          {errors.state && (
            <p className="text-red-500 text-sm mt-1">{errors.state}</p>
          )}
        </div>

        {/* City */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            City *
          </label>
          <select
            name="city"
            value={formData.city}
            onChange={handleCityChange}
            className={`input ${errors.city ? 'border-red-500' : ''}`}
            disabled={!selectedState}
          >
            <option value="">Select a city</option>
            {availableCities.map((city) => (
              <option key={city.name} value={city.name}>
                {city.name}
              </option>
            ))}
          </select>
          {errors.city && (
            <p className="text-red-500 text-sm mt-1">{errors.city}</p>
          )}
        </div>

        {/* Pincode */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Pincode
          </label>
          <input
            type="text"
            name="pincode"
            value={formData.pincode}
            onChange={handleChange}
            className="input"
            placeholder="Enter pincode"
            maxLength="6"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className={`input ${errors.phone ? 'border-red-500' : ''}`}
            placeholder="Enter phone number"
            maxLength="10"
          />
          {errors.phone && (
            <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
          )}
        </div>

        {/* Email */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`input ${errors.email ? 'border-red-500' : ''}`}
            placeholder="Enter email address"
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}
        </div>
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
        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
        >
          {loading ? 'Saving...' : initialData ? 'Update Center' : 'Create Center'}
        </button>
      </div>
    </form>
  );
};

export default CenterForm;