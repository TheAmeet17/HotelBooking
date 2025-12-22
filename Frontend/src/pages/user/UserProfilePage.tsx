import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { apiService } from '@/services/api';
import { User, Mail, Phone, Calendar, Save, Loader, AlertCircle, CheckCircle, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils';

export const UserProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    createdAt: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const user = await apiService.getUserProfile();
      setFormData({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role,
        createdAt: user.createdAt
      });
    } catch (err: any) {
      console.error('Error fetching profile:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const updatedUser = await apiService.updateUserProfile({
        name: formData.name,
        phone: formData.phone
      });
      
      // Update auth context
      updateUser(updatedUser);
      
      setSuccess(t('profile.saved_success') || 'Profile updated successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setError(err.response?.data?.message || err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400 animate-pulse">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 animate-slide-up">
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">{t('profile.title') || 'My Profile'}</h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">Manage your personal information</p>
        </div>

        <div className="rounded-2xl shadow-xl overflow-hidden animate-slide-up animate-delay-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {/* Header / Banner */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-400 h-40 relative group">
            <div className="absolute inset-0 bg-black/10 transition-opacity group-hover:bg-black/20" />
            <div className="absolute -bottom-16 left-8 flex items-end">
              <div className="w-32 h-32 bg-white dark:bg-slate-900 rounded-full p-1.5 shadow-2xl">
                <div className="w-full h-full bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-500 text-4xl font-bold bg-gradient-to-br from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-900">
                  {formData.name.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-20 pb-8 px-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-xl flex items-start animate-shake">
                <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 dark:text-red-400">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-900/30 rounded-xl flex items-center animate-slide-in-right">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mr-3 flex-shrink-0" />
                <p className="text-green-800 dark:text-green-400 font-medium">{success}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Name */}
                <div className="space-y-2">
                   <Input
                      label="Full Name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      leftIcon={<User className="h-4 w-4" />}
                      className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                    />
                </div>

                {/* Email - Read Only */}
                <div className="space-y-2">
                   <Input
                      label="Email Address"
                      type="email"
                      value={formData.email}
                      disabled
                      leftIcon={<Mail className="h-4 w-4" />}
                      className="bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-70 cursor-not-allowed"
                      helperText="Email cannot be changed"
                    />
                </div>

                {/* Phone */}
                <div className="space-y-2">
                    <Input
                      label="Phone Number"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Add phone number"
                      leftIcon={<Phone className="h-4 w-4" />}
                      className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                    />
                </div>

                {/* Role - Read Only */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Account Type
                  </label>
                  <div className="relative">
                    <div className="w-full pl-4 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                      <div className="flex items-center">
                        <Shield className="h-4 w-4 mr-3 text-slate-400" />
                        <span className="capitalize">{formData.role}</span>
                      </div>
                      <span className={cn(
                        "text-xs px-2.5 py-0.5 rounded-full font-medium border",
                        formData.role === 'customer' ? 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800' :
                        formData.role === 'owner' ? 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800' :
                        'bg-slate-100 text-slate-800 border-slate-200'
                      )}>
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Member Since */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                  <Calendar className="w-4 h-4 mr-2 text-primary-500" />
                  Member since {new Date(formData.createdAt).toLocaleDateString()}
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  disabled={saving}
                  className="rounded-full px-8 shadow-lg shadow-primary-500/20"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? 'Saving...' : (t('profile.save') || 'Save Changes')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
