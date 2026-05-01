// app/pages/ProfilePage.tsx
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { User, Save, ArrowLeft, Camera } from 'lucide-react';


import { Button } from '../components/ui/button';
import { Input }  from '../components/ui/input';
import { Footer } from '../components/Footer';


async function api(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  const res   = await fetch(`http://localhost:5000/api/resident${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...((options.headers as object) || {}),
    },
  });
  
  try {
    return await res.json();
  } catch (err) {
    console.error('API Error:', err);
    return { success: false, message: 'Server returned an invalid response (e.g., Payload Too Large).' };
  }
}

export function ProfilePage() {
  const navigate = useNavigate();
  const [profile,   setProfile]   = useState({ full_name: '', email: '', flat_number: '', profile_picture: '' });
  const [editForm,  setEditForm]  = useState({ full_name: '', flat_number: '', profile_picture: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [message,   setMessage]   = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const data = await api('/profile');
    if (data.success) {
      setProfile(data.profile);
      setEditForm({ 
        full_name: data.profile.full_name, 
        flat_number: data.profile.flat_number,
        profile_picture: data.profile.profile_picture || ''
      });
    }
    setLoading(false);
  }

  function showMsg(msg: string) {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  }

  function handleStartEdit() {
    setEditForm({ 
      full_name: profile.full_name, 
      flat_number: profile.flat_number,
      profile_picture: profile.profile_picture || ''
    });
    setIsEditing(true);
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        showMsg('Image size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm({ ...editForm, profile_picture: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  }

  function handleCancelEdit() {
    setIsEditing(false);
    setMessage('');
  }

  async function handleSave() {
    if (!editForm.full_name || !editForm.flat_number) {
      showMsg('Please fill all required fields');
      return;
    }

    setSaving(true);
    const data = await api('/profile', {
      method: 'PUT',
      body:   JSON.stringify(editForm),
    });
    
    if (data.success) {
      setProfile({ ...profile, ...editForm });
      showMsg('Profile updated successfully!');
      setIsEditing(false);
      
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      user.full_name = editForm.full_name;
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      showMsg(data.message || 'Failed to update profile');
    }
    setSaving(false);
  }



  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">


      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 py-8 md:py-12">
        {message && (
          <div className={`mb-6 p-4 rounded-lg text-sm font-medium ${
            message.includes('success') ? 'bg-teal-50 text-teal-700 border border-teal-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
              <div className="relative group">
                <div className="w-24 h-24 bg-gradient-to-br from-teal-100 to-blue-100 rounded-full flex items-center justify-center text-4xl shadow-inner overflow-hidden border-4 border-white shadow-sm">
                  {(isEditing ? editForm.profile_picture : profile.profile_picture) ? (
                    <img 
                      src={isEditing ? editForm.profile_picture : profile.profile_picture} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>👤</span>
                  )}
                </div>
                {isEditing && (
                  <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                    <Camera className="w-6 h-6" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleImageUpload}
                    />
                  </label>
                )}
              </div>
              <div className="text-center md:text-left flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{profile.full_name}</h2>
                    <p className="text-gray-500">{profile.email}</p>
                  </div>
                  {!isEditing && (
                    <Button onClick={handleStartEdit} variant="outline" className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Edit Profile
                    </Button>
                  )}
                </div>
                <div className="mt-2 inline-flex items-center px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-semibold">
                  Resident Member
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Full Name</label>
                {isEditing ? (
                  <Input
                    value={editForm.full_name}
                    onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                    placeholder="Enter your full name"
                    className="bg-gray-50 border-gray-200 focus:bg-white"
                  />
                ) : (
                  <p className="p-3 bg-gray-50 border border-transparent rounded-lg text-gray-900">{profile.full_name}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Email Address (Locked)</label>
                <p className="p-3 bg-gray-100 border border-transparent rounded-lg text-gray-500 cursor-not-allowed">{profile.email}</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Flat/House Number</label>
                {isEditing ? (
                  <Input
                    value={editForm.flat_number}
                    onChange={(e) => setEditForm({ ...editForm, flat_number: e.target.value })}
                    placeholder="e.g. Block A, Flat 402"
                    className="bg-gray-50 border-gray-200 focus:bg-white"
                  />
                ) : (
                  <p className="p-3 bg-gray-50 border border-transparent rounded-lg text-gray-900">{profile.flat_number}</p>
                )}
              </div>
            </div>

            {isEditing && (
              <div className="mt-12 flex items-center justify-end gap-3">
                <Button 
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="px-6"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSave} 
                  disabled={saving}
                  className="px-8 bg-teal-500 hover:bg-teal-600 text-white rounded-xl shadow-lg shadow-teal-100 transition-all flex items-center gap-2"
                >
                  {saving ? 'Saving...' : (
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


        {/* Info Section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-2">Verified Resident</h3>
            <p className="text-sm text-gray-500">Your profile is linked to your housing society records for secure ordering.</p>
          </div>
          <div className="p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-2">Delivery Address</h3>
            <p className="text-sm text-gray-500">Your flat number is used by vendors to deliver your items directly to your doorstep.</p>
          </div>
          <div className="p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-2">Account Security</h3>
            <p className="text-sm text-gray-500">Regularly update your information to ensure seamless communication with local vendors.</p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
