// app/pages/ProfilePage.tsx
import { useState, useEffect } from 'react';
import { User as UserIcon, Save, Camera, AlertCircle, CheckCircle2 } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Input }  from '../components/ui/input';
import { Footer } from '../components/Footer';
import { apiClient, getAssetUrl } from '../utils/apiClient';
import { useAuth } from '../hooks/useAuth';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  
  const [editForm, setEditForm] = useState({
    full_name: '',
    phone_number: '',
    profile_picture: ''
  });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Sync edit form with global user state
  useEffect(() => {
    if (user) {
      setEditForm({
        full_name: user.full_name || '',
        phone_number: user.phone_number || '',
        profile_picture: user.profile_picture || ''
      });
    }
  }, [user]);

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 5000);
  };

  const handleStartEdit = () => {
    setIsEditing(true);
    setStatus(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedFile(null);
    if (user) {
      setEditForm({
        full_name: user.full_name,
        phone_number: user.phone_number || '',
        profile_picture: user.profile_picture || ''
      });
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showStatus('error', 'Image size must be less than 2MB');
      return;
    }

    setSelectedFile(file);
    
    // Preview local image
    const reader = new FileReader();
    reader.onloadend = () => {
      setEditForm(prev => ({ ...prev, profile_picture: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!editForm.full_name.trim() || !editForm.phone_number.trim()) {
      showStatus('error', 'Full Name and Phone Number are required');
      return;
    }

    setSaving(true);
    
    try {
      // Use FormData for production-grade binary upload
      const formData = new FormData();
      formData.append('full_name', editForm.full_name);
      formData.append('phone_number', editForm.phone_number);
      if (selectedFile) {
        formData.append('profile_picture', selectedFile);
      }

      const response = await apiClient<{ profile_picture?: string }>('/profile', {
        method: 'PUT',
        body: formData,
      });

      if (response.success) {
        // Update global state - triggers reactivity across app
        updateUser({
          full_name: editForm.full_name,
          phone_number: editForm.phone_number,
          profile_picture: response.profile_picture || editForm.profile_picture
        });
        
        showStatus('success', 'Profile updated successfully!');
        setIsEditing(false);
        setSelectedFile(null);
      } else {
        showStatus('error', response.message || 'Failed to update profile');
      }
    } catch (err) {
      showStatus('error', 'An unexpected error occurred. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null; // Or a loading skeleton

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 py-8 md:py-12">
        
        {/* Status Messages */}
        {status && (
          <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
            status.type === 'success' 
              ? 'bg-teal-50 text-teal-700 border-teal-100' 
              : 'bg-red-50 text-red-700 border-red-100'
          }`}>
            {status.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="text-sm font-semibold">{status.message}</span>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8 md:p-12">
            
            {/* Profile Header */}
            <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
              <div className="relative group">
                <div className="w-32 h-32 bg-gradient-to-br from-teal-50 to-blue-50 rounded-full flex items-center justify-center text-4xl shadow-inner overflow-hidden border-4 border-white shadow-xl">
                  {editForm.profile_picture ? (
                    <img 
                      src={getAssetUrl(editForm.profile_picture)} 
                      alt="Profile" 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <UserIcon className="w-12 h-12 text-teal-200" />
                  )}
                </div>
                {isEditing && (
                  <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-all duration-300 backdrop-blur-sm">
                    <div className="text-center">
                      <Camera className="w-6 h-6 mx-auto mb-1" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Change</span>
                    </div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleImageSelect}
                    />
                  </label>
                )}
              </div>

              <div className="text-center md:text-left flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tight">{user.full_name}</h2>
                    <p className="text-gray-500 font-medium">{user.email}</p>
                  </div>
                  {!isEditing && (
                    <Button 
                      onClick={handleStartEdit} 
                      variant="outline" 
                      className="rounded-2xl px-6 py-6 border-2 hover:bg-teal-50 hover:border-teal-200 transition-all font-bold"
                    >
                      <UserIcon className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                  )}
                </div>
                <div className="mt-4 inline-flex items-center px-4 py-1.5 bg-teal-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-teal-100">
                  Verified Resident
                </div>
              </div>
            </div>

            {/* Form Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                {isEditing ? (
                  <Input
                    value={editForm.full_name}
                    onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                    placeholder="Enter your full name"
                    className="h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium"
                  />
                ) : (
                  <div className="h-14 flex items-center px-5 bg-gray-50/50 rounded-2xl border border-transparent text-gray-900 font-bold">
                    {user.full_name}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Email Address (Locked)</label>
                <div className="h-14 flex items-center px-5 bg-gray-100/50 rounded-2xl border border-transparent text-gray-400 font-medium italic cursor-not-allowed">
                  {user.email}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                {isEditing ? (
                  <Input
                    value={editForm.phone_number}
                    onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })}
                    placeholder="Enter your phone number"
                    className="h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium"
                  />
                ) : (
                  <div className="h-14 flex items-center px-5 bg-gray-50/50 rounded-2xl border border-transparent text-gray-900 font-bold">
                    {user.phone_number || 'Not set'}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Flat/House Number (Locked)</label>
                <div className="h-14 flex items-center px-5 bg-gray-100/50 rounded-2xl border border-transparent text-gray-400 font-medium italic cursor-not-allowed">
                  {user.flat_number || 'Not set'}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="mt-16 flex items-center justify-end gap-4 animate-in fade-in zoom-in-95 duration-300">
                <Button 
                  variant="ghost"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="px-8 py-7 rounded-2xl font-bold text-gray-500 hover:text-red-500 hover:bg-red-50 transition-all"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSave} 
                  disabled={saving}
                  className="px-10 py-7 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl shadow-xl shadow-teal-100 hover:shadow-teal-200 transition-all font-black flex items-center gap-3"
                >
                  {saving ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Verified Resident', desc: 'Securely linked to society records.' },
            { title: 'Smart Delivery', desc: 'Flat number used for precise tracking.' },
            { title: 'Account Security', desc: 'Encrypted and protected user data.' }
          ].map((item, i) => (
            <div key={i} className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="font-black text-gray-900 mb-2 tracking-tight">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
