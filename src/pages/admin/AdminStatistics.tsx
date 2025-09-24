import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import { api, endpoints } from '../../utils/api';
import sweetAlert from '../../utils/sweetAlert';

interface Statistics {
  users: {
    total: number;
    students: number;
    teachers: number;
    admins: number;
    activeUsers: number;
    pendingTeachers: number;
  };
  quizzes: {
    total: number;
    active: number;
    completed: number;
    totalParticipants: number;
  };
  questions: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
  };
  submissions: {
    total: number;
    thisMonth: number;
    averageScore: number;
  };
}

interface QuestionStatistics {
  totalQuestions: number;
  approvedQuestions: number;
  pendingQuestions: number;
  rejectedQuestions: number;
  questionsByType: {
    multiple_choice: number;
    true_false: number;
    essay: number;
    matching: number;
  };
  questionsByDifficulty: {
    easy: number;
    medium: number;
    hard: number;
  };
  questionsByTopic: Array<{
    topic: string;
    count: number;
  }>;
}

const AdminStatistics: React.FC = () => {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [questionStats, setQuestionStats] = useState<QuestionStatistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
    fetchQuestionStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await api.get<Statistics>(endpoints.admin.statistics);
      if (response.success && response.data) {
        setStatistics(response.data);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal mengambil statistik');
      console.error('Error fetching statistics:', error);
    }
  };

  const fetchQuestionStatistics = async () => {
    try {
      const response = await api.get<QuestionStatistics>(endpoints.admin.questionStatistics);
      if (response.success && response.data) {
        setQuestionStats(response.data);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal mengambil statistik soal');
      console.error('Error fetching question statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Memuat statistik...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
          Statistik Sistem
        </h1>
      </div>

      {/* User Statistics */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 border-l-4 border-l-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Pengguna</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.users?.total || 0}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Siswa</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.users?.students || 0}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                </svg>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Guru</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.users?.teachers || 0}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Guru Menunggu</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.users?.pendingTeachers || 0}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
                </svg>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Quiz Statistics */}
      {statistics && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Statistik Kuis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{statistics.quizzes?.total || 0}</p>
              <p className="text-sm text-gray-600">Total Kuis</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{statistics.quizzes?.active || 0}</p>
              <p className="text-sm text-gray-600">Kuis Aktif</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{statistics.quizzes?.completed || 0}</p>
              <p className="text-sm text-gray-600">Kuis Selesai</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{statistics.quizzes?.totalParticipants || 0}</p>
              <p className="text-sm text-gray-600">Total Peserta</p>
            </div>
          </div>
        </Card>
      )}

      {/* Question Statistics */}
      {questionStats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Status Soal</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Soal</span>
                <span className="font-bold text-blue-600">{questionStats.totalQuestions}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Disetujui</span>
                <span className="font-bold text-green-600">{questionStats.approvedQuestions}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Menunggu</span>
                <span className="font-bold text-yellow-600">{questionStats.pendingQuestions}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Ditolak</span>
                <span className="font-bold text-red-600">{questionStats.rejectedQuestions}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Jenis Soal</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Pilihan Ganda</span>
                <span className="font-bold">{questionStats.questionsByType?.multiple_choice || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Benar/Salah</span>
                <span className="font-bold">{questionStats.questionsByType?.true_false || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Esai</span>
                <span className="font-bold">{questionStats.questionsByType?.essay || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Mencocokkan</span>
                <span className="font-bold">{questionStats.questionsByType?.matching || 0}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Tingkat Kesulitan Soal</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Mudah</span>
                <span className="font-bold text-green-600">{questionStats.questionsByDifficulty?.easy || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Sedang</span>
                <span className="font-bold text-yellow-600">{questionStats.questionsByDifficulty?.medium || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Sulit</span>
                <span className="font-bold text-red-600">{questionStats.questionsByDifficulty?.hard || 0}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Topik Teratas</h2>
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {questionStats.questionsByTopic?.map((topic, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-gray-600 capitalize">{topic.topic}</span>
                  <span className="font-bold">{topic.count}</span>
                </div>
              )) || <div className="text-gray-500">Tidak ada topik ditemukan</div>}
            </div>
          </Card>
        </div>
      )}

      {/* Submission Statistics */}
      {statistics && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Statistik Pengumpulan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{statistics.submissions?.total || 0}</p>
              <p className="text-sm text-gray-600">Total Pengumpulan</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{statistics.submissions?.thisMonth || 0}</p>
              <p className="text-sm text-gray-600">Bulan Ini</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{statistics.submissions?.averageScore || 0}%</p>
              <p className="text-sm text-gray-600">Nilai Rata-rata</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default AdminStatistics;
