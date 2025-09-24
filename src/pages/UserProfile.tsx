import React, { useState, useEffect } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { api, endpoints } from '../utils/api';
import sweetAlert from '../utils/sweetAlert';
import { useAuthStore } from '../stores/authStore';
import type { User } from '../types';
import { motion } from 'framer-motion';
import { User as UserIcon, Eye, EyeOff } from 'lucide-react';

interface ProfileFormData {
  name: string;
  email: string;
}

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const UserProfile: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
  
  // Profile form state
  const [profileData, setProfileData] = useState<ProfileFormData>({
    name: '',
    email: '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  
  // Password form state
  const [passwordData, setPasswordData] = useState<PasswordFormData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Initialize profile data
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      sweetAlert.toast.error('Pengguna tidak ditemukan');
      return;
    }

    // Basic validation
    if (!profileData.name.trim()) {
      sweetAlert.toast.error('Nama wajib diisi');
      return;
    }

    if (!profileData.email.trim()) {
      sweetAlert.toast.error('Email wajib diisi');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profileData.email)) {
      sweetAlert.toast.error('Masukkan alamat email yang valid');
      return;
    }

    try {
      setProfileLoading(true);
      
      const response = await api.put<User>(endpoints.users.update(user.id), {
        name: profileData.name.trim(),
        email: profileData.email.trim(),
      });

      if (response.success && response.data) {
        updateUser(response.data);
        sweetAlert.toast.success('Profil berhasil diperbarui!');
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal memperbarui profil');
      console.error('Error updating profile:', error);
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      sweetAlert.toast.error('Pengguna tidak ditemukan');
      return;
    }

    // Password validation
    if (!passwordData.currentPassword) {
      sweetAlert.toast.error('Kata sandi saat ini wajib diisi');
      return;
    }

    if (!passwordData.newPassword) {
      sweetAlert.toast.error('Kata sandi baru wajib diisi');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      sweetAlert.toast.error('Kata sandi baru harus minimal 6 karakter');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      sweetAlert.toast.error('Kata sandi baru dan konfirmasi tidak cocok');
      return;
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      sweetAlert.toast.error('Kata sandi baru harus berbeda dari kata sandi saat ini');
      return;
    }

    try {
      setPasswordLoading(true);
      
      const response = await api.put(endpoints.users.changePassword(user.id), {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      if (response.success) {
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        sweetAlert.toast.success('Kata sandi berhasil diubah!');
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal mengubah kata sandi');
      console.error('Error changing password:', error);
    } finally {
      setPasswordLoading(false);
    }
  };

  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  if (!user) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-xl font-black uppercase text-brutalist-black mb-2">Pengguna Tidak Ditemukan</h2>
        <p className="font-bold">Silakan masuk untuk mengakses profil Anda.</p>
      </Card>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-4xl mx-auto space-y-6 md:space-y-8"
      >
        {/* Header */}
        <div className="text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col items-center md:items-start">
              <h1 className="text-3xl md:text-4xl font-black uppercase text-brutalist-black text-shadow-brutalist mb-2">
                👤 PROFIL PENGGUNA
              </h1>
              <div className="w-24 md:w-32 h-1 bg-gradient-to-r from-neon-cyan to-neon-purple"></div>
            </div>
            <div className="flex items-center justify-center md:justify-end space-x-3">
              <div className="w-14 h-14 md:w-16 md:h-16 border-4 border-brutalist-black bg-neon-pink p-2 shadow-brutalist">
                <UserIcon className="w-full h-full text-brutalist-black" strokeWidth={3} />
              </div>
            </div>
          </div>
        </div>

        {/* User Info Card */}
        <Card className="p-0 overflow-hidden shadow-brutalist">
          <div className="border-b-4 border-brutalist-black bg-gradient-to-r from-neon-blue to-neon-purple p-4 md:p-6">
            <h2 className="text-lg md:text-xl font-black uppercase text-brutalist-white text-shadow-brutalist">
              📋 INFORMASI AKUN
            </h2>
          </div>
          <div className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
              <div className="flex items-center justify-center md:justify-start">
                <div className="w-20 h-20 md:w-24 md:h-24 border-4 border-brutalist-black bg-neon-yellow flex items-center justify-center shadow-brutalist">
                  <span className="text-brutalist-black text-2xl md:text-3xl font-black">
                    {(user.name || user.username || 'U').charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="flex-1 space-y-3 text-center md:text-left">
                <h3 className="text-xl md:text-2xl font-black text-brutalist-black">
                  {user.name || user.username}
                </h3>
                <p className="font-bold text-gray-700 break-all">{user.email}</p>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <span className={`inline-block px-3 py-1 border-2 border-brutalist-black text-xs font-black uppercase shadow-brutalist ${
                    user.role === 'admin' 
                      ? 'bg-neon-pink text-brutalist-black'
                      : user.role === 'teacher'
                      ? 'bg-neon-blue text-brutalist-black'
                      : 'bg-neon-green text-brutalist-black'
                  }`}>
                    🎭 {user.role}
                  </span>
                  {user.status && (
                    <span className={`inline-block px-3 py-1 border-2 border-brutalist-black text-xs font-black uppercase shadow-brutalist ${
                      user.status === 'active' 
                        ? 'bg-neon-green text-brutalist-black'
                        : user.status === 'pending'
                        ? 'bg-neon-yellow text-brutalist-black'
                        : 'bg-neon-pink text-brutalist-black'
                    }`}>
                      ⭐ {user.status}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Tab Navigation */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-1 bg-brutalist-black p-2 sm:p-1 w-full sm:max-w-lg mx-auto">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-3 px-4 font-extrabold uppercase text-xs sm:text-sm transition-all border-2 border-transparent ${
              activeTab === 'profile'
                ? 'bg-neon-blue text-brutalist-black shadow-brutalist border-brutalist-black'
                : 'bg-brutalist-white text-brutalist-black hover:bg-neon-yellow hover:border-brutalist-black'
            }`}
          >
            📝 PROFILE INFO
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`flex-1 py-3 px-4 font-extrabold uppercase text-xs sm:text-sm transition-all border-2 border-transparent ${
              activeTab === 'password'
                ? 'bg-neon-pink text-brutalist-black shadow-brutalist border-brutalist-black'
                : 'bg-brutalist-white text-brutalist-black hover:bg-neon-yellow hover:border-brutalist-black'
            }`}
          >
            🔒 UBAH KATA SANDI
          </button>
        </div>

        {/* Profile Information Tab */}
        {activeTab === 'profile' && (
          <Card className="p-0 overflow-hidden shadow-brutalist">
            <div className="border-b-4 border-brutalist-black bg-gradient-to-r from-neon-green to-neon-cyan p-4 md:p-6">
              <h3 className="text-lg md:text-xl font-black uppercase text-brutalist-white text-shadow-brutalist">
                ✏️ PERBARUI INFORMASI PROFIL
              </h3>
            </div>
            <div className="p-4 md:p-6">
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-extrabold uppercase text-brutalist-black mb-2">
                      👤 FULL NAME
                    </label>
                    <Input
                      id="name"
                      type="text"
                      value={profileData.name}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Masukkan nama lengkap Anda"
                      required
                      className="text-base md:text-lg"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-extrabold uppercase text-brutalist-black mb-2">
                      📧 EMAIL ADDRESS
                    </label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="Masukkan alamat email Anda"
                      required
                      className="text-base md:text-lg"
                    />
                  </div>
                </div>

                {/* Helper Text */}
                <div className="bg-neon-cyan bg-opacity-10 p-4 border-l-4 border-neon-cyan">
                  <div className="flex items-start">
                    <div className="text-neon-cyan mr-2">💡</div>
                    <div>
                      <div className="text-sm font-bold text-neon-cyan uppercase">Pro Tip</div>
                      <div className="text-xs font-medium text-gray-700 mt-1">
                        Pastikan email Anda benar - ini digunakan untuk notifikasi penting dan pemulihan kata sandi
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button
                    type="submit"
                    disabled={profileLoading}
                    className="flex-1 sm:flex-none sm:min-w-40 py-3"
                    size="lg"
                  >
                    {profileLoading ? 'MEMPERBARUI...' : '💾 PERBARUI PROFIL'}
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        )}

        {/* Change Password Tab */}
        {activeTab === 'password' && (
          <Card className="p-0 overflow-hidden shadow-brutalist">
            <div className="border-b-4 border-brutalist-black bg-gradient-to-r from-neon-yellow to-neon-pink p-4 md:p-6">
              <h3 className="text-lg md:text-xl font-black uppercase text-brutalist-black text-shadow-brutalist">
                🔐 UBAH KATA SANDI
              </h3>
            </div>
            <div className="p-4 md:p-6">
              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="currentPassword" className="block text-sm font-extrabold uppercase text-brutalist-black mb-2">
                      🔑 KATA SANDI SAAT INI
                    </label>
                    <div className="relative">
                      <Input
                        id="currentPassword"
                        type={showPasswords.current ? 'text' : 'password'}
                        value={passwordData.currentPassword}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                        placeholder="Masukkan kata sandi saat ini"
                        required
                        className="text-base md:text-lg pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('current')}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 border-2 border-brutalist-black bg-brutalist-white p-2 hover:bg-neon-yellow transition-all shadow-brutalist"
                      >
                        {showPasswords.current ? (
                          <EyeOff className="w-4 h-4 text-brutalist-black" strokeWidth={3} />
                        ) : (
                          <Eye className="w-4 h-4 text-brutalist-black" strokeWidth={3} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-extrabold uppercase text-brutalist-black mb-2">
                      🆕 KATA SANDI BARU
                    </label>
                    <div className="relative">
                      <Input
                        id="newPassword"
                        type={showPasswords.new ? 'text' : 'password'}
                        value={passwordData.newPassword}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                        placeholder="Masukkan kata sandi baru"
                        required
                        minLength={6}
                        className="text-base md:text-lg pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('new')}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 border-2 border-brutalist-black bg-brutalist-white p-2 hover:bg-neon-yellow transition-all shadow-brutalist"
                      >
                        {showPasswords.new ? (
                          <EyeOff className="w-4 h-4 text-brutalist-black" strokeWidth={3} />
                        ) : (
                          <Eye className="w-4 h-4 text-brutalist-black" strokeWidth={3} />
                        )}
                      </button>
                    </div>
                    <div className="mt-2 p-3 bg-yellow-50 border-l-4 border-yellow-400">
                      <p className="text-xs font-bold text-yellow-800">
                        🔒 Kata sandi harus minimal 6 karakter
                      </p>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-extrabold uppercase text-brutalist-black mb-2">
                      ✅ KONFIRMASI KATA SANDI BARU
                    </label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={showPasswords.confirm ? 'text' : 'password'}
                        value={passwordData.confirmPassword}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        placeholder="Konfirmasi kata sandi baru"
                        required
                        className="text-base md:text-lg pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('confirm')}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 border-2 border-brutalist-black bg-brutalist-white p-2 hover:bg-neon-yellow transition-all shadow-brutalist"
                      >
                        {showPasswords.confirm ? (
                          <EyeOff className="w-4 h-4 text-brutalist-black" strokeWidth={3} />
                        ) : (
                          <Eye className="w-4 h-4 text-brutalist-black" strokeWidth={3} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Security Tips */}
                <div className="bg-neon-pink bg-opacity-10 p-4 border-l-4 border-neon-pink">
                  <div className="flex items-start">
                    <div className="text-neon-pink mr-2">🛡️</div>
                    <div>
                      <div className="text-sm font-bold text-neon-pink uppercase">Tips Keamanan</div>
                      <div className="text-xs font-medium text-gray-700 mt-1">
                        Gunakan kata sandi yang kuat dengan huruf, angka, dan simbol. Jangan gunakan kata sandi yang sama dengan akun lain.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button
                    type="submit"
                    disabled={passwordLoading}
                    className="flex-1 sm:flex-none sm:min-w-40 py-3"
                    size="lg"
                  >
                    {passwordLoading ? 'MENGUBAH...' : '🔐 UBAH KATA SANDI'}
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        )}
      </motion.div>
    </div>
  );
};

export default UserProfile;
