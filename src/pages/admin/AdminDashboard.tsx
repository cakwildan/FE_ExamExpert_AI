import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  FileQuestion, 
  ClipboardList,  
  TrendingUp, 
  Award
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { api, endpoints } from '../../utils/api';
import type { SystemStatistics } from '../../types';

const AdminDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<SystemStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAdminStats();
  }, []);

  const loadAdminStats = async () => {
    try {
      const statsResponse = await api.get<SystemStatistics>(endpoints.admin.statistics);

      if (statsResponse.success && statsResponse.data) {
        setStats(statsResponse.data);
      }
    } catch (error) {
      console.error('Failed to load admin stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-brutalist"></div>
        <span className="ml-4 font-black uppercase">Memuat Dasbor...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="text-center">
          <h1 className="text-4xl font-black uppercase text-shadow-brutalist mb-2">
            DASBOR ADMIN
          </h1>
          <p className="text-lg font-bold">
            Selamat datang kembali, {user?.name}! Berikut ringkasan sistem Anda.
          </p>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card variant="accent">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-black uppercase text-sm">Total Pengguna</p>
                  <p className="text-3xl font-black">{stats.users.total}</p>
                </div>
                <Users size={40} />
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-black uppercase text-sm">Guru Menunggu</p>
                  <p className="text-3xl font-black text-neon-orange">{stats.users.pendingTeachers}</p>
                </div>
                <Award size={40} />
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-black uppercase text-sm">Total Kuis</p>
                  <p className="text-3xl font-black">{stats.quizzes.total}</p>
                </div>
                <ClipboardList size={40} />
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-black uppercase text-sm">Total Soal</p>
                  <p className="text-3xl font-black">{stats.questions.total}</p>
                </div>
                <FileQuestion size={40} />
              </div>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        <Card title="Aksi Cepat">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/admin/teacher-approvals">
              <Button variant="danger" className="w-full">
                <Award className="mr-2" size={20} />
                Persetujuan Guru ({stats?.users.pendingTeachers || 0})
              </Button>
            </Link>
            <Link to="/admin/users">
              <Button variant="secondary" className="w-full">
                <Users className="mr-2" size={20} />
                Kelola Pengguna
              </Button>
            </Link>
            <Link to="/admin/statistics">
              <Button variant="success" className="w-full">
                <TrendingUp className="mr-2" size={20} />
                Lihat Statistik
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
