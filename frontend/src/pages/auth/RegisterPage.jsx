import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FaSeedling, FaStore, FaUser, FaEnvelope, FaLock, FaPhone,
  FaMapMarkerAlt, FaEye, FaEyeSlash, FaArrowLeft, FaCheck,
} from 'react-icons/fa';

import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Other',
];

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep]   = useState(1); // 1 = role select, 2 = form
  const [role, setRole]   = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);
  const [errors, setErrors]             = useState({});

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '',
    address: '', city: '', state: '', pincode: '',
    farmSize: '', farmType: '',
    shopName: '', shopType: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const selectRole = (selectedRole) => {
    setRole(selectedRole);
    setStep(2);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name || formData.name.length < 2) newErrors.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(formData.email))       newErrors.email = 'Valid email is required';
    if (!formData.password || formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (!/^[6-9]\d{9}$/.test(formData.phone))          newErrors.phone = 'Valid 10-digit phone number required';
    if (!formData.state)                               newErrors.state = 'State is required';
    if (!formData.address)                             newErrors.address = 'Address is required';

    if (role === 'retailer' && !formData.shopName) newErrors.shopName = 'Shop name is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = { ...formData, role };
      const data = await authService.register(payload);
      login(data.user, data.token);
      toast.success(`Account created! Welcome to AgriConnect, ${data.user.name} 🌾`);

      const dashboardMap = { farmer: '/farmer/dashboard', retailer: '/retailer/dashboard' };
      navigate(dashboardMap[data.user.role] || '/', { replace: true });
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // ── STEP 1 — Role Selection ──────────────────────────────
  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-earth-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-6 text-sm font-medium transition-colors">
            <FaArrowLeft /> Back to Home
          </Link>

          <div className="text-center mb-10">
            <div className="bg-primary-600 text-white p-3 rounded-2xl inline-flex mb-4">
              <FaSeedling className="text-2xl" />
            </div>
            <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">Join AgriConnect</h1>
            <p className="text-gray-500">Choose how you want to use the platform</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {/* Farmer Card */}
            <button onClick={() => selectRole('farmer')} className="card-hover text-left group">
              <div className="bg-primary-100 text-primary-600 w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <FaSeedling className="text-2xl" />
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900 mb-2">I'm a Farmer</h3>
              <p className="text-gray-500 text-sm mb-4">List your crops, set your own prices, and sell directly to retailers.</p>
              <div className="flex items-center gap-2 text-primary-600 font-semibold text-sm">
                Get Started <FaCheck className="text-xs" />
              </div>
            </button>

            {/* Retailer Card */}
            <button onClick={() => selectRole('retailer')} className="card-hover text-left group">
              <div className="bg-earth-100 text-earth-600 w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <FaStore className="text-2xl" />
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900 mb-2">I'm a Retailer</h3>
              <p className="text-gray-500 text-sm mb-4">Browse fresh crops directly from farmers at fair, transparent prices.</p>
              <div className="flex items-center gap-2 text-earth-600 font-semibold text-sm">
                Get Started <FaCheck className="text-xs" />
              </div>
            </button>
          </div>

          <p className="text-center text-gray-500 text-sm mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:underline">Login</Link>
          </p>
        </div>
      </div>
    );
  }

  // ── STEP 2 — Registration Form ───────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-earth-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <button onClick={() => setStep(1)} className="inline-flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-6 text-sm font-medium transition-colors">
          <FaArrowLeft /> Change Role
        </button>

        <div className="card">
          <div className="flex flex-col items-center mb-6">
            <div className={`p-3 rounded-2xl mb-3 ${role === 'farmer' ? 'bg-primary-600' : 'bg-earth-600'} text-white`}>
              {role === 'farmer' ? <FaSeedling className="text-2xl" /> : <FaStore className="text-2xl" />}
            </div>
            <h1 className="font-display text-2xl font-bold text-gray-900">
              Register as {role === 'farmer' ? 'Farmer' : 'Retailer'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">Fill in your details to get started</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="input-label">Full Name</label>
              <div className="relative">
                <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input name="name" value={formData.name} onChange={handleChange}
                  placeholder="Rajesh Kumar" className="input-field pl-11" />
              </div>
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="input-label">Email Address</label>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" name="email" value={formData.email} onChange={handleChange}
                  placeholder="you@example.com" className="input-field pl-11" />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="input-label">Password</label>
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange}
                  placeholder="At least 6 characters" className="input-field pl-11 pr-11" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="input-label">Phone Number</label>
              <div className="relative">
                <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input name="phone" value={formData.phone} onChange={handleChange}
                  placeholder="9876543210" maxLength={10} className="input-field pl-11" />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            {/* Address */}
            <div>
              <label className="input-label">Address</label>
              <div className="relative">
                <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input name="address" value={formData.address} onChange={handleChange}
                  placeholder="Village / Street, Area" className="input-field pl-11" />
              </div>
              {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
            </div>

            {/* City + State */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">City</label>
                <input name="city" value={formData.city} onChange={handleChange}
                  placeholder="City" className="input-field" />
              </div>
              <div>
                <label className="input-label">State</label>
                <select name="state" value={formData.state} onChange={handleChange} className="input-field">
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
              </div>
            </div>

            {/* Pincode */}
            <div>
              <label className="input-label">Pincode</label>
              <input name="pincode" value={formData.pincode} onChange={handleChange}
                placeholder="395007" maxLength={6} className="input-field" />
            </div>

            {/* Farmer-specific fields */}
            {role === 'farmer' && (
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="input-label mt-3">Farm Size (acres)</label>
                  <input type="number" name="farmSize" value={formData.farmSize} onChange={handleChange}
                    placeholder="5" className="input-field" />
                </div>
                <div>
                  <label className="input-label mt-3">Farm Type</label>
                  <select name="farmType" value={formData.farmType} onChange={handleChange} className="input-field">
                    <option value="">Select Type</option>
                    <option value="organic">Organic</option>
                    <option value="conventional">Conventional</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
              </div>
            )}

            {/* Retailer-specific fields */}
            {role === 'retailer' && (
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="input-label mt-3">Shop Name</label>
                  <input name="shopName" value={formData.shopName} onChange={handleChange}
                    placeholder="Kumar General Store" className="input-field" />
                  {errors.shopName && <p className="text-red-500 text-xs mt-1">{errors.shopName}</p>}
                </div>
                <div>
                  <label className="input-label mt-3">Shop Type</label>
                  <select name="shopType" value={formData.shopType} onChange={handleChange} className="input-field">
                    <option value="">Select Type</option>
                    <option value="grocery">Grocery</option>
                    <option value="supermarket">Supermarket</option>
                    <option value="wholesale">Wholesale</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            )}

            <button type="submit" disabled={loading}
              className={`w-full py-3 mt-2 rounded-xl font-semibold text-white transition-all active:scale-95 disabled:opacity-60
                ${role === 'farmer' ? 'bg-primary-600 hover:bg-primary-700' : 'bg-earth-500 hover:bg-earth-600'}`}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
