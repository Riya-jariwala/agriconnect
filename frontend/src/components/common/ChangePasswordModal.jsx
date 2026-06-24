import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FaTimes, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import authService from '../../services/authService';

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPwd, setShowPwd]   = useState({ current: false, next: false, confirm: false });
  const [loading, setLoading]   = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await authService.changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });
      toast.success('Password changed successfully! 🔒');
      setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-display font-bold text-xl text-gray-900 flex items-center gap-2">
            <FaLock className="text-primary-600" /> Change Password
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FaTimes className="text-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="input-label">Current Password</label>
            <div className="relative">
              <input
                type={showPwd.current ? 'text' : 'password'}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                className="input-field pr-11"
                required
              />
              <button type="button" onClick={() => setShowPwd({ ...showPwd, current: !showPwd.current })}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                {showPwd.current ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div>
            <label className="input-label">New Password</label>
            <div className="relative">
              <input
                type={showPwd.next ? 'text' : 'password'}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="At least 6 characters"
                className="input-field pr-11"
                required
              />
              <button type="button" onClick={() => setShowPwd({ ...showPwd, next: !showPwd.next })}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                {showPwd.next ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div>
            <label className="input-label">Confirm New Password</label>
            <div className="relative">
              <input
                type={showPwd.confirm ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="input-field pr-11"
                required
              />
              <button type="button" onClick={() => setShowPwd({ ...showPwd, confirm: !showPwd.confirm })}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                {showPwd.confirm ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordModal;
