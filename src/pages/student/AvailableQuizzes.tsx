import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { api, endpoints } from '../../utils/api';
import sweetAlert from '../../utils/sweetAlert';

interface JoinedQuiz {
  _id: string;
  id: string;
  title: string;
  description: string;
  topic: string;
  duration: number;
  questionsCount: number;
  teacher: string;
  startDate?: string;
  endDate?: string;
  joinedAt: string;
  status: 'joined' | 'in_progress' | 'completed' | 'abandoned' | 'expired' | string;
  isActive: boolean;
  canStart: boolean;
  completedAt?: string;
  submittedAt?: string;
}

interface JoinedQuizzesResponse {
  data: JoinedQuiz[];
  pagination: {
    current: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const AvailableQuizzes: React.FC = () => {
  const [joinedQuizzes, setJoinedQuizzes] = useState<JoinedQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    fetchJoinedQuizzes();
  }, []);

  const fetchJoinedQuizzes = async (page: number = 1) => {
    try {
      setLoading(true);
      const response = await api.get<JoinedQuizzesResponse>(`${endpoints.students.joinedQuizzes}?page=${page}&limit=10&includeCompleted=true`);
      
      if (response.success && response.data) {
        setJoinedQuizzes(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal memuat kuis yang diikuti');
      console.error('Error fetching joined quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'joined':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'abandoned':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'joined':
        return 'Siap Dimulai';
      case 'in_progress':
        return 'Sedang Berlangsung';
      case 'completed':
        return 'Selesai';
      case 'abandoned':
        return 'Dibatalkan';
      case 'expired':
        return 'Kedaluwarsa';
      default:
        // Handle custom status with underscores
        return status && status.includes('_') ? status.replace(/_/g, ' ') : status;
    }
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

  const isQuizExpired = (endDate?: string) => {
    if (!endDate) return false;
    return new Date(endDate) < new Date();
  };

  const handlePageChange = (page: number) => {
    fetchJoinedQuizzes(page);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Memuat kuis...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kuis yang Saya Ikuti</h1>
          <p className="text-gray-600 mt-2">
            Kuis yang telah Anda ikuti dan siap dikerjakan
          </p>
        </div>
        <div className="flex space-x-3">
          <Link to="/student/join-quiz">
            <Button variant="secondary">
              Gabung Kuis Baru
            </Button>
          </Link>
          <Link to="/student/dashboard">
            <Button variant="secondary">
              Kembali ke Dasbor
            </Button>
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-blue-600">{pagination.total}</div>
          <div className="text-gray-600">Total Diikuti</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-green-600">
            {joinedQuizzes.filter(q => q.status === 'joined').length}
          </div>
          <div className="text-gray-600">Siap Dimulai</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {joinedQuizzes.filter(q => q.status === 'in_progress').length}
          </div>
          <div className="text-gray-600">Sedang Berlangsung</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {joinedQuizzes.filter(q => q.status === 'completed').length}
          </div>
          <div className="text-gray-600">Selesai</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-red-600">
            {joinedQuizzes.filter(q => isQuizExpired(q.endDate)).length}
          </div>
          <div className="text-gray-600">Kedaluwarsa</div>
        </Card>
      </div>

      {/* Quiz List */}
      {joinedQuizzes.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="text-gray-500 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak Ada Kuis yang Diikuti</h3>
          <p className="text-gray-600 mb-4">
            Anda belum mengikuti kuis apa pun. Gabung dengan kuis menggunakan kode kuis.
          </p>
          <Link to="/student/join-quiz">
            <Button>
              Gabung Kuis Pertama Anda
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {joinedQuizzes.map((quiz) => {
            const expired = isQuizExpired(quiz.endDate);
            
            return (
              <Card key={quiz._id} className={`p-6 hover:shadow-lg transition-shadow ${expired ? 'opacity-60' : ''}`}>
                <div className="space-y-4">
                  {/* Quiz Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {quiz.title}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(quiz.status)}`}>
                          {getStatusText(quiz.status)}
                        </span>
                        {expired && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Kedaluwarsa
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quiz Description */}
                  {quiz.description && (
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {quiz.description}
                    </p>
                  )}

                  {/* Quiz Info */}
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                      </svg>
                      <span className="capitalize">{quiz.topic}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
                      </svg>
                      <span>oleh {quiz.teacher}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                      <span>{quiz.duration} menit</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
                      </svg>
                      <span>{quiz.questionsCount} soal</span>
                    </div>
                  </div>

                  {/* Join Date */}
                  <div className="text-xs text-gray-500">
                    Bergabung: {formatDate(quiz.joinedAt)}
                  </div>

                  {/* End Date */}
                  {quiz.endDate && (
                    <div className={`text-xs ${expired ? 'text-red-600' : 'text-gray-500'}`}>
                      {expired ? 'Kedaluwarsa: ' : 'Tersedia hingga: '}
                      {formatDate(quiz.endDate)}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-4 space-y-2">
                    {!expired && quiz.canStart && quiz.status !== 'completed' && (
                      <Link to={`/student/quiz/${quiz.id || quiz._id}`} className="w-full">
                        <Button className="w-full">
                          {quiz.status === 'in_progress' ? 'Lanjutkan Kuis' : 'Mulai Kuis'}
                        </Button>
                      </Link>
                    )}
                    {quiz.status === 'completed' && (
                      <Link to={`/student/quiz-results/${quiz.id || quiz._id}`} className="w-full">
                        <Button variant="secondary" className="w-full">
                          Lihat Hasil
                        </Button>
                      </Link>
                    )}
                    {expired && (
                      <Button disabled className="w-full">
                        Kuis Kedaluwarsa
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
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

export default AvailableQuizzes;
