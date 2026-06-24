import React, { useState } from 'react';
import { toast } from 'react-toastify';
import {
  FaEnvelope, FaPhone, FaMapMarkerAlt, FaLock,
  FaEdit, FaSave, FaTimes, FaStore,
} from 'react-icons/fa';

import DashboardLayout from '../../components/common/DashboardLayout';
import ChangePasswordModal from '../../components/common/ChangePasswordModal';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Other',
];

const InfoRow = ({ icon, label, value }) => (
  <div className="flex items-start gap-3">
    <span className="text-gray-400 mt-0.5">{icon}</span>
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-gray-900 font-medium">{value}</p>
    </div>
  </div>
);

const RetailerProfile = () => {
  const { user, login, token } = useAuth();
  const [editing, setEditing]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [pwdModalOpen, setPwdModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    pincode: user?.pincode || '',
    shopName: user?.shopName || '',
    shopType: user?.shopType || '',
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authService.updateProfile(formData);
      login({ ...user, ...data.user, id: user.id }, token);
      toast.success('Profile updated successfully! 🛒');
      setEditing(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '', phone: user?.phone || '', address: user?.address || '',
      city: user?.city || '', state: user?.state || '', pincode: user?.pincode || '',
      shopName: user?.shopName || '', shopType: user?.shopType || '',
    });
    setEditing(false);
  };

  return (
    <DashboardLayout>
      <div className="page-container max-w-3xl">
        <div className="mb-8">
          <h1 className="section-title">My Profile</h1>
          <p className="section-subtitle">Manage your personal and shop information</p>
        </div>

        <div className="card">
          {/* Avatar + name header */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
            <div className="w-16 h-16 rounded-full bg-earth-100 flex items-center justify-center text-earth-600 font-bold text-2xl">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-display font-bold text-xl text-gray-900">{user?.name}</p>
              <p className="text-sm text-gray-400 flex items-center gap-1">
                <FaStore className="text-earth-500" /> Retailer Account
              </p>
            </div>
            {!editing && (
              <button onClick={() => setEditing(true)} className="btn-secondary flex items-center gap-2 text-sm">
                <FaEdit /> Edit Profile
              </button>
            )}
          </div>

          {!editing ? (
            // ── View Mode ──────────────────────────────────
            <div className="space-y-4">
              <InfoRow icon={<FaEnvelope />} label="Email" value={user?.email} />
              <InfoRow icon={<FaPhone />} label="Phone" value={user?.phone || '—'} />
              <InfoRow icon={<FaMapMarkerAlt />} label="Address" value={
                [user?.address, user?.city, user?.state, user?.pincode].filter(Boolean).join(', ') || '—'
              } />
              <div className="grid grid-cols-2 gap-4 pt-2">
                <InfoRow icon={<FaStore />} label="Shop Name" value={user?.shopName || '—'} />
                <InfoRow icon={<FaStore />} label="Shop Type" value={user?.shopType || '—'} />
              </div>
            </div>
          ) : (
            // ── Edit Mode ──────────────────────────────────
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="input-label">Full Name</label>
                <input name="name" value={formData.name} onChange={handleChange} className="input-field" required />
              </div>

              <div>
                <label className="input-label">Phone Number</label>
                <input name="phone" value={formData.phone} onChange={handleChange} maxLength={10} className="input-field" />
              </div>

              <div>
                <label className="input-label">Address</label>
                <input name="address" value={formData.address} onChange={handleChange} className="input-field" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">City</label>
                  <input name="city" value={formData.city} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <label className="input-label">State</label>
                  <select name="state" value={formData.state} onChange={handleChange} className="input-field">
                    <option value="">Select State</option>
                    {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="input-label">Pincode</label>
                <input name="pincode" value={formData.pincode} onChange={handleChange} maxLength={6} className="input-field" />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="input-label mt-3">Shop Name</label>
                  <input name="shopName" value={formData.shopName} onChange={handleChange} className="input-field" />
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

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={handleCancel} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                  <FaTimes /> Cancel
                </button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <FaSave /> {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Security */}
        <div className="card mt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2"><FaLock className="text-gray-400" /> Password</h3>
              <p className="text-sm text-gray-400">Change your account password</p>
            </div>
            <button onClick={() => setPwdModalOpen(true)} className="btn-secondary text-sm">Change Password</button>
          </div>
        </div>
      </div>

      <ChangePasswordModal isOpen={pwdModalOpen} onClose={() => setPwdModalOpen(false)} />
    </DashboardLayout>
  );
};

export default RetailerProfile;
