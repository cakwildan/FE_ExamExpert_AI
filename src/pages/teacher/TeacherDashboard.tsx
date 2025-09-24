import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FileQuestion, 
  ClipboardList,  
  Calendar,
  BookOpen
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const TeacherDashboard: React.FC = () => {
  const { user } = useAuthStore();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="text-center">
          <h1 className="text-4xl font-black uppercase text-shadow-brutalist mb-2">
            DASBOR GURU
          </h1>
          <p className="text-lg font-bold">
            Selamat datang kembali, {user?.firstName || user?.name}! Siap membuat kuis yang luar biasa?
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card variant="accent">
            <Link to="/teacher/generate-questions" className="block text-center hover:scale-105 transition-transform">
              <BookOpen size={48} className="mx-auto mb-4" />
              <h3 className="font-black uppercase">Buat Soal</h3>
              <p className="text-sm font-bold mt-2">Gunakan AI untuk membuat soal</p>
            </Link>
          </Card>

          <Card>
            <Link to="/teacher/questions" className="block text-center hover:scale-105 transition-transform">
              <FileQuestion size={48} className="mx-auto mb-4" />
              <h3 className="font-black uppercase">Soal Saya</h3>
              <p className="text-sm font-bold mt-2">Kelola bank soal Anda</p>
            </Link>
          </Card>

          <Card>
            <Link to="/teacher/create-quiz" className="block text-center hover:scale-105 transition-transform">
              <Calendar size={48} className="mx-auto mb-4" />
              <h3 className="font-black uppercase">Buat Kuis</h3>
              <p className="text-sm font-bold mt-2">Buat kuis baru</p>
            </Link>
          </Card>

          <Card>
            <Link to="/teacher/quiz-management" className="block text-center hover:scale-105 transition-transform">
              <ClipboardList size={48} className="mx-auto mb-4" />
              <h3 className="font-black uppercase">Kuis Saya</h3>
              <p className="text-sm font-bold mt-2">Lihat dan kelola kuis</p>
            </Link>
          </Card>
        </div>

        {/* Getting Started Guide */}
        <Card title="Memulai" variant="gradient">
          <div className="text-center">
            <h3 className="font-black uppercase mb-4">Siap untuk memulai?</h3>
            <div className="space-y-3">
              <p className="font-bold">1. Buat soal menggunakan asisten AI kami</p>
              <p className="font-bold">2. Tinjau dan setujui soal Anda</p>
              <p className="font-bold">3. Buat kuis untuk siswa Anda</p>
              <p className="font-bold">4. Bagikan kode akses kuis dengan siswa</p>
            </div>
            <div className="mt-6">
              <Link to="/teacher/generate-questions">
                <Button variant="danger" size="lg">
                  MULAI MEMBUAT SOAL
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TeacherDashboard;
