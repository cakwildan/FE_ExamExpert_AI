import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { api, endpoints } from '../../utils/api';
import sweetAlert from '../../utils/sweetAlert';

interface QuizHistoryItem {
  _id: string;
  title: string;
  topic: string;
  createdBy: string;
  joinedAt: string;
  completedAt?: string;
  status: 'in_progress' | 'completed' | 'abandoned' | 'expired' | string;
  score?: number;
  correctAnswers?: number;
  totalQuestions?: number;
}

interface QuizHistoryResponse {
  data: QuizHistoryItem[];
  pagination: {
    current: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const QuizHistory: React.FC = () => {
  const [history, setHistory] = useState<QuizHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    fetchQuizHistory();
  }, []);

  const fetchQuizHistory = async (page: number = 1) => {
    try {
      setLoading(true);
      const response = await api.get<QuizHistoryResponse>(`${endpoints.students.history}?page=${page}&limit=10`);
      
      if (response.success && response.data) {
        setHistory(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal memuat riwayat kuis');
      console.error('Error fetching quiz history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'abandoned':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handlePageChange = (page: number) => {
    fetchQuizHistory(page);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Memuat riwayat...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Riwayat Kuis</h1>
          <p className="text-gray-600 mt-2">
            Lihat semua kuis yang telah Anda ikuti
          </p>
        </div>
        <Link to="/student/dashboard">
          <Button variant="secondary">
            Kembali ke Dasbor
          </Button>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-blue-600">{pagination.total}</div>
          <div className="text-gray-600">Total Kuis</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-green-600">
            {history.filter(h => h.status === 'completed').length}
          </div>
          <div className="text-gray-600">Selesai</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {history.filter(h => h.status === 'in_progress').length}
          </div>
          <div className="text-gray-600">Sedang Berlangsung</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {history.filter(h => h.status === 'completed' && h.score).length > 0
              ? Math.round(
                  history
                    .filter(h => h.status === 'completed' && h.score)
                    .reduce((acc, h) => acc + (h.score || 0), 0) /
                    history.filter(h => h.status === 'completed' && h.score).length
                )
              : 0}%
          </div>
          <div className="text-gray-600">Skor Rata-rata</div>
        </Card>
      </div>

      {/* Quiz History List */}
      {history.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="text-gray-500 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak Ada Riwayat Kuis</h3>
          <p className="text-gray-600 mb-4">
            Anda belum berpartisipasi dalam kuis apa pun.
          </p>
          <Link to="/student/join-quiz">
            <Button>
              Gabung Kuis Pertama Anda
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {history.map((quiz) => (
            <Card key={quiz._id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {quiz.title}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(quiz.status)}`}>
                      {quiz.status === 'completed' ? 'Selesai' : 
                       quiz.status === 'in_progress' ? 'Sedang Berlangsung' : 
                       quiz.status === 'expired' ? 'Kedaluwarsa' : 
                       quiz.status === 'abandoned' ? 'Dibatalkan' : 
                       quiz.status && quiz.status.includes('_') ? quiz.status.replace(/_/g, ' ') : quiz.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
                      </svg>
                      <span>oleh {quiz.createdBy}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                      </svg>
                      <span className="capitalize">{quiz.topic}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                      <span>Bergabung: {formatDate(quiz.joinedAt)}</span>
                    </div>
                  </div>

                  {quiz.completedAt && (
                    <div className="text-sm text-gray-600 mb-3">
                      Selesai: {formatDate(quiz.completedAt)}
                    </div>
                  )}

                  {quiz.status === 'completed' && quiz.score !== undefined && (
                    <div className="flex items-center space-x-4">
                      <div className={`text-2xl font-bold ${getScoreColor(quiz.score)}`}>
                        {quiz.score}%
                      </div>
                      <div className="text-sm text-gray-600">
                        {quiz.correctAnswers || 0}/{quiz.totalQuestions || 0} jawaban benar
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col space-y-2 ml-4">
                  {quiz.status === 'completed' && (
                    <Link to={`/student/quiz-results/${quiz._id}`}>
                      <Button variant="secondary" size="sm">
                        Lihat Hasil
                      </Button>
                    </Link>
                  )}
                  {quiz.status === 'in_progress' && (
                    <Link to={`/student/quiz/${quiz._id}`}>
                      <Button size="sm">
                        Lanjutkan Kuis
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Menampilkan {((pagination.current - 1) * pagination.limit) + 1} hingga{' '}
              {Math.min(pagination.current * pagination.limit, pagination.total)} dari{' '}
              {pagination.total} hasil
            </div>
            <div className="flex space-x-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handlePageChange(pagination.current - 1)}
                disabled={pagination.current <= 1}
              >
                Sebelumnya
              </Button>
              
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant={page === pagination.current ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => handlePageChange(page)}
                  className="w-10"
                >
                  {page}
                </Button>
              ))}
              
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handlePageChange(pagination.current + 1)}
                disabled={pagination.current >= pagination.pages}
              >
                Selanjutnya
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default QuizHistory;
