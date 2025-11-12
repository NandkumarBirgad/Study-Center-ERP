import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Country, State, City } from 'country-state-city';
import { GraduationCap, Phone, Calendar, ClipboardList, MapPin, Building2, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { centerAPI, studentAPI } from '../../api';

const StudentRegister = () => {
  const [centers, setCenters] = useState([]);
  const [availableStates, setAvailableStates] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [registrationResult, setRegistrationResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    studentName: '',
    dob: '',
    mobileNumber: '',
    aadharNumber: '',
    center: '',
    addressLine: '',
    addressType: 'HOME',
    state: '',
    city: '',
    guardianName: '',
    email: ''
  });

  useEffect(() => {
    fetchCenters();
    initializeStates();
  }, []);

  useEffect(() => {
    if (formData.state) {
      const stateObj = availableStates.find((state) => state.isoCode === formData.state);
      if (stateObj) {
        const cities = City.getCitiesOfState('IN', stateObj.isoCode);
        setAvailableCities(cities);
      }
    } else {
      setAvailableCities([]);
    }
  }, [formData.state, availableStates]);

  const initializeStates = () => {
    const india = Country.getAllCountries().find((country) => country.isoCode === 'IN');
    if (india) {
      const states = State.getStatesOfCountry('IN');
      setAvailableStates(states);
    }
  };

  const fetchCenters = async () => {
    try {
      const response = await centerAPI.getPublic();
      console.log(response

      )
      setCenters(response?.data?.data?.centers || []);
    } catch (error) {
      toast.error('Failed to load centers. Please try again later.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.studentName.trim()) {
      toast.error('Please enter your full name');
      return false;
    }

    if (!formData.dob) {
      toast.error('Please select your date of birth');
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(formData.mobileNumber)) {
      toast.error('Enter a valid 10-digit mobile number starting with 6-9');
      return false;
    }

    if (!/^\d{12}$/.test(formData.aadharNumber)) {
      toast.error('Enter a valid 12-digit Aadhaar number');
      return false;
    }

    if (!formData.center) {
      toast.error('Please select your center');
      return false;
    }

    if (!formData.addressLine.trim()) {
      toast.error('Please enter your address');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const payload = {
        studentName: formData.studentName.trim(),
        dob: formData.dob,
        mobileNumber: formData.mobileNumber,
        aadharNumber: formData.aadharNumber,
        center: formData.center,
        addresses: [
          {
            addressType: formData.addressType,
            addressLine: `${formData.addressLine.trim()}${formData.city ? `, ${formData.city}` : ''}${formData.state ? `, ${formData.state}` : ''}`
          }
        ],
        additionalDetails: {
          guardianName: formData.guardianName?.trim() || undefined,
          email: formData.email?.trim() || undefined,
          state: formData.state || undefined,
          city: formData.city || undefined
        }
      };

      const response = await studentAPI.register(payload);
      setRegistrationResult(response?.data?.data || null);
      toast.success('Registration successful! Your credentials have been generated.');

      setFormData((prev) => ({
        ...prev,
        studentName: '',
        dob: '',
        mobileNumber: '',
        aadharNumber: '',
        center: '',
        addressLine: '',
        state: '',
        city: '',
        guardianName: '',
        email: ''
      }));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-10 px-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-5">
          {/* Left Panel */}
          <div className="bg-gradient-to-b from-blue-600 to-blue-700 text-white p-8 lg:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-white/20 p-3 rounded-full">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <div>
                  <p className="text-sm uppercase tracking-wider text-white/80">EDU-PORTAL</p>
                  <h1 className="text-2xl font-bold">Student Registration</h1>
                </div>
              </div>

              <p className="text-white/90 leading-relaxed">
                Complete the form to generate your unique RSC and PRN numbers. You will use the RSC number and your date of birth to access the student portal.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 mt-1 text-blue-100" />
                  <p className="text-sm text-blue-50">
                    Select the center where you are seeking admission. Your allocation will be managed by the center administrators.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <ClipboardList className="w-5 h-5 mt-1 text-blue-100" />
                  <p className="text-sm text-blue-50">
                    Keep your Aadhaar and mobile number handy. These will be used to ensure one registration per student.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 rounded-xl bg-white/10 p-4">
              <p className="text-sm font-medium text-blue-50 mb-2">Already registered?</p>
              <Link
                to="/student-login"
                className="inline-flex items-center gap-2 bg-white text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold shadow-sm"
              >
                Go to Student Login
              </Link>
            </div>
          </div>

          {/* Right Panel - Form */}
          <div className="p-8 lg:col-span-3">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="studentName"
                      value={formData.studentName}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth *</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      name="mobileNumber"
                      value={formData.mobileNumber}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="10-digit mobile number"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Aadhaar Number *</label>
                  <input
                    type="text"
                    name="aadharNumber"
                    value={formData.aadharNumber}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="12-digit Aadhaar number"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Center *</label>
                  <select
                    name="center"
                    value={formData.center}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select your center</option>
                    {centers.map((center) => (
                      <option key={center._id} value={center._id}>
                        {center.centerName} — {center.city}, {center.state}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <textarea
                      name="addressLine"
                      value={formData.addressLine}
                      onChange={handleChange}
                      rows={3}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="House number, street, locality"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select state</option>
                    {availableStates.map((state) => (
                      <option key={state.isoCode} value={state.isoCode}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                  <select
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!formData.state}
                  >
                    <option value="">{formData.state ? 'Select city' : 'Select state first'}</option>
                    {availableCities.map((city) => (
                      <option key={city.name} value={city.name}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Guardian Name (optional)</label>
                  <input
                    type="text"
                    name="guardianName"
                    value={formData.guardianName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Parent / Guardian name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email (optional)</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-60"
              >
                {loading ? 'Submitting...' : 'Complete Registration'}
              </button>
            </form>

            {registrationResult && (
              <div className="mt-8 p-6 border border-blue-100 rounded-xl bg-blue-50">
                <h3 className="text-lg font-semibold text-blue-800 mb-3">Registration Successful!</h3>
                <p className="text-sm text-blue-700 mb-4">
                  Your credentials have been generated. Please save them for future reference.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-lg shadow-sm border border-blue-100">
                    <p className="text-xs uppercase tracking-wide text-blue-500 font-semibold mb-1">RSC Number</p>
                    <p className="text-xl font-bold text-gray-900">{registrationResult.credentials?.rscNumber}</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm border border-blue-100">
                    <p className="text-xs uppercase tracking-wide text-blue-500 font-semibold mb-1">PRN</p>
                    <p className="text-xl font-bold text-gray-900">{registrationResult.credentials?.prn}</p>
                  </div>
                </div>
                <p className="text-sm text-blue-700 mt-4">
                  Use your <strong>RSC number</strong> and <strong>date of birth</strong> to log in to the student portal.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentRegister;


