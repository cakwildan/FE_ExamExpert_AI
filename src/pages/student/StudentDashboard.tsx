import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { api, endpoints } from '../../utils/api';
import sweetAlert from '../../utils/sweetAlert';
import type { Quiz, PaginatedResponse } from '../../types';
import { motion } from 'framer-motion';

interface QuizHistory {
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

const StudentDashboard: React.FC = () => {
  const [availableQuizzes, setAvailableQuizzes] = useState<Quiz[]>([]);
  const [quizHistory, setQuizHistory] = useState<QuizHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'available' | 'history'>('available');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  useEffect(() => {
    if (activeTab === 'available') {
      fetchAvailableQuizzes();
    } else {
      fetchQuizHistory();
    }
  }, [activeTab, pagination.page]);

  const fetchAvailableQuizzes = async () => {
    try {
      setLoading(true);
      // Use joinedQuizzes endpoint instead of availableQuizzes
      // "Available" here means "joined but not yet taken"
      const response = await api.get<PaginatedResponse<Quiz>>(
        `${endpoints.students.joinedQuizzes}?page=${pagination.page}&limit=${pagination.limit}`
      );
      
      if (response.success && response.data) {
        console.log('Available quizzes response:', response.data);
        setAvailableQuizzes(response.data.data || []);
        
        // Handle pagination safely
        if (response.data.pagination) {
          setPagination({
            page: response.data.pagination.current || 1,
            limit: response.data.pagination.limit || 10,
            total: response.data.pagination.total || 0,
            totalPages: response.data.pagination.pages || 1
          });
        }
      } else {
        console.log('No data in response:', response);
        // If no data, set empty array
        setAvailableQuizzes([]);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal mengambil kuis yang tersedia');
      console.error('Error fetching available quizzes:', error);
      setAvailableQuizzes([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchQuizHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get<PaginatedResponse<QuizHistory>>(
        `${endpoints.students.history}?page=${pagination.page}&limit=${pagination.limit}`
      );
      
      if (response.success && response.data) {
        setQuizHistory(response.data.data || []);
        
        // Handle pagination safely
        if (response.data.pagination) {
          setPagination({
            page: response.data.pagination.current || 1,
            limit: response.data.pagination.limit || 10,
            total: response.data.pagination.total || 0,
            totalPages: response.data.pagination.pages || 1
          });
        }
      } else {
        // If no data, set empty array
        setQuizHistory([]);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal mengambil riwayat kuis');
      console.error('Error fetching quiz history:', error);
      setQuizHistory([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-brutalist-green';
    if (score >= 60) return 'text-brutalist-yellow';
    return 'text-brutalist-pink';
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-4xl font-black uppercase text-brutalist-black border-b-2 border-brutalist-black pb-2">
          Dasbor Siswa
        </h1>
        <div className="flex flex-wrap gap-3">
          <Link to="/student/quizzes">
            <Button variant="secondary">
              Kuis yang Diikuti
            </Button>
          </Link>
          <Link to="/student/history">
            <Button variant="secondary">
              Lihat Riwayat Lengkap
            </Button>
          </Link>
          <Link to="/student/join-quiz">
            <Button>
              Gabung Kuis dengan Kode
            </Button>
          </Link>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-brutalist-black p-1 rounded-none max-w-md">
        <button
          onClick={() => setActiveTab('available')}
          className={`flex-1 py-3 px-4 font-extrabold uppercase text-sm transition-colors ${
            activeTab === 'available'
              ? 'bg-brutalist-blue text-brutalist-black shadow-brutalist-sm'
              : 'bg-brutalist-white text-brutalist-black hover:bg-brutalist-gray'
          }`}
        >
          Kuis yang Diikuti
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-3 px-4 font-extrabold uppercase text-sm transition-colors ${
            activeTab === 'history'
              ? 'bg-brutalist-pink text-brutalist-black shadow-brutalist-sm'
              : 'bg-brutalist-white text-brutalist-black hover:bg-brutalist-gray'
          }`}
        >
          Riwayat Kuis
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64 border-2 border-brutalist-black bg-brutalist-white p-8">
          <div className="text-xl font-bold">Memuat...</div>
        </div>
      ) : (
        <>
          {/* Available Quizzes Tab */}
          {activeTab === 'available' && (
            <div className="space-y-6">
              {!availableQuizzes || availableQuizzes.length === 0 ? (
                <Card className="p-8 text-center">
                  <div className="text-brutalist-black">
                    <div className="w-24 h-24 mx-auto mb-6 border-2 border-brutalist-black bg-brutalist-yellow p-4">
                      <svg className="w-full h-full" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="24" height="24" fill="none"/>
                        <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="black" strokeWidth="3"/>
                        <path d="M9 12L11 14L15 10" stroke="black" strokeWidth="3" strokeLinecap="square"/>
                      </svg>
                    </div>
                    <h3 className="text-2xl font-black uppercase mb-4">Tidak Ada Kuis untuk Diambil</h3>
                    <p className="text-lg font-bold mb-4">
                      Anda belum bergabung dengan kuis apa pun, atau Anda telah menyelesaikan semua kuis yang diikuti.
                    </p>
                    <p className="text-md">
                      Gunakan kode akses untuk bergabung dengan kuis dari guru Anda.
                    </p>
                  </div>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {availableQuizzes && availableQuizzes.map((quiz) => (
                    <Card 
                      key={quiz.id || quiz._id} 
                      className="p-0 overflow-hidden hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all duration-150"
                    >
                      <div className="border-b-2 border-brutalist-black bg-brutalist-blue p-4">
                        <h3 className="text-xl font-black uppercase text-brutalist-black">{quiz.title}</h3>
                      </div>
                      
                      <div className="p-6 space-y-4">
                        {quiz.description && (
                          <p className="font-bold border-l-2 border-brutalist-black pl-3">{quiz.description}</p>
                        )}

                        <div className="space-y-3 text-md">
                          <div className="flex justify-between items-center border-b-2 border-brutalist-black/30 pb-2">
                            <span className="font-bold uppercase">Bab:</span>
                            <span className="font-bold capitalize">{quiz.chapter}</span>
                          </div>
                          <div className="flex justify-between items-center border-b-2 border-brutalist-black/30 pb-2">
                            <span className="font-bold uppercase">Soal:</span>
                            <span className="font-bold">{quiz.questions?.length || 0}</span>
                          </div>
                          <div className="flex justify-between items-center border-b-2 border-brutalist-black/30 pb-2">
                            <span className="font-bold uppercase">Durasi:</span>
                            <span className="font-bold">{quiz.duration} minutes</span>
                          </div>
                          {quiz.endDate && (
                            <div className="flex justify-between items-center border-b-2 border-brutalist-black/30 pb-2">
                              <span className="font-bold uppercase">Tersedia hingga:</span>
                              <span className="font-bold">{formatDate(quiz.endDate)}</span>
                            </div>
                          )}
                        </div>

                        <div className="pt-4">
                          {quiz.id || quiz._id ? (
                            <Link to={`/student/quiz/${quiz.id || quiz._id}`}>
                              <Button className="w-full">
                                Mulai Kuis
                              </Button>
                            </Link>
                          ) : (
                            <Button className="w-full" disabled>
                              Kuis Tidak Tersedia
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Quiz History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              {!quizHistory || quizHistory.length === 0 ? (
                <Card className="p-8 text-center border-2 border-brutalist-black shadow-brutalist">
                  <div className="text-brutalist-black">
                    <div className="w-24 h-24 mx-auto mb-6 border-4 border-brutalist-black bg-brutalist-pink p-4 shadow-brutalist-sm">
                      <svg className="w-full h-full" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="24" height="24" fill="none"/>
                        <circle cx="12" cy="12" r="9" stroke="black" strokeWidth="4"/>
                        <path d="M12 7V12L15 15" stroke="black" strokeWidth="4" strokeLinecap="square"/>
                      </svg>
                    </div>
                    <h3 className="text-3xl font-black uppercase mb-4 border-b-2 border-brutalist-black pb-2 inline-block">
                      Tidak Ada Riwayat Kuis
                    </h3>
                    <p className="text-lg font-bold mb-2">Anda belum menyelesaikan kuis apa pun.</p>
                    <p className="text-md font-medium">Mulai mengerjakan kuis untuk membangun riwayat pembelajaran Anda!</p>
                  </div>
                </Card>
              ) : (
                <div className="space-y-4">
                  {quizHistory && quizHistory.map((history, index) => (
                    <Card 
                      key={index} 
                      className="p-0 overflow-hidden border-2 border-brutalist-black shadow-brutalist hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all duration-150"
                    >
                      {/* Header with Score Badge */}
                      <div className="bg-gradient-to-r from-brutalist-green to-brutalist-blue p-4 border-b-2 border-brutalist-black">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                          <div className="flex-1">
                            <h3 className="text-xl sm:text-2xl font-black uppercase text-brutalist-black mb-2">
                              {history.title}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              <span className="px-2 py-1 bg-brutalist-black text-brutalist-white text-xs font-bold uppercase">
                                {history.topic}
                              </span>
                              <span className={`px-2 py-1 text-xs font-bold uppercase ${
                                history.status === 'completed' 
                                  ? 'bg-brutalist-green text-brutalist-black' 
                                  : history.status === 'in_progress'
                                  ? 'bg-brutalist-yellow text-brutalist-black'
                                  : 'bg-brutalist-pink text-brutalist-black'
                              }`}>
                                {history.status === 'completed' ? 'SELESAI' : 
                                 history.status === 'in_progress' ? 'SEDANG BERLANGSUNG' : 
                                 history.status === 'expired' ? 'KEDALUWARSA' : 
                                 history.status === 'abandoned' ? 'DIBATALKAN' : 
                                 history.status && history.status.includes('_') ? history.status.replace(/_/g, ' ') : history.status}
                              </span>
                            </div>
                          </div>
                          
                          {history.score !== undefined && (
                            <div className="flex flex-col items-center sm:items-end">
                              <div className={`text-3xl sm:text-4xl font-black ${getScoreColor(history.score)} bg-brutalist-black px-4 py-2 border-2 border-brutalist-black shadow-brutalist-sm`}>
                                {history.score}%
                              </div>
                              <div className="text-xs font-bold text-brutalist-black mt-1 uppercase">
                                Skor
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Content Grid */}
                      <div className="p-4 sm:p-6 bg-brutalist-white">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                          {/* Completion Date */}
                          <div className="bg-brutalist-yellow/20 border-l-4 border-brutalist-yellow p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-3 h-3 bg-brutalist-yellow border border-brutalist-black"></div>
                              <span className="font-extrabold uppercase text-xs text-brutalist-black">Selesai</span>
                            </div>
                            <p className="font-bold text-sm text-brutalist-black">
                              {history.completedAt ? formatDate(history.completedAt) : 'Belum selesai'}
                            </p>
                          </div>

                          {/* Teacher */}
                          <div className="bg-brutalist-blue/20 border-l-4 border-brutalist-blue p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-3 h-3 bg-brutalist-blue border border-brutalist-black"></div>
                              <span className="font-extrabold uppercase text-xs text-brutalist-black">Guru</span>
                            </div>
                            <p className="font-bold text-sm text-brutalist-black truncate" title={history.createdBy}>
                              {history.createdBy}
                            </p>
                          </div>

                          {/* Questions Stats */}
                          <div className="bg-brutalist-pink/20 border-l-4 border-brutalist-pink p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-3 h-3 bg-brutalist-pink border border-brutalist-black"></div>
                              <span className="font-extrabold uppercase text-xs text-brutalist-black">Soal</span>
                            </div>
                            <p className="font-bold text-sm text-brutalist-black">
                              {history.correctAnswers || 0}/{history.totalQuestions || 0}
                            </p>
                          </div>

                          {/* Join Date */}
                          <div className="bg-brutalist-green/20 border-l-4 border-brutalist-green p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-3 h-3 bg-brutalist-green border border-brutalist-black"></div>
                              <span className="font-extrabold uppercase text-xs text-brutalist-black">Bergabung</span>
                            </div>
                            <p className="font-bold text-sm text-brutalist-black">
                              {formatDate(history.joinedAt)}
                            </p>
                          </div>
                        </div>
                        
                        {/* Progress Bar for Score */}
                        {history.score !== undefined && (
                          <div className="mb-4">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-bold uppercase text-brutalist-black">Performa</span>
                              <span className="text-xs font-bold text-brutalist-black">{history.score}%</span>
                            </div>
                            <div className="w-full h-3 bg-brutalist-gray border-2 border-brutalist-black">
                              <div 
                                className={`h-full transition-all duration-500 ${
                                  history.score >= 80 ? 'bg-brutalist-green' :
                                  history.score >= 60 ? 'bg-brutalist-yellow' : 'bg-brutalist-pink'
                                }`}
                                style={{ width: `${history.score}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                        
                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
                          <div className="flex flex-wrap gap-2 text-xs">
                            {history.status === 'completed' && (
                              <span className="px-2 py-1 bg-brutalist-green text-brutalist-black font-bold border border-brutalist-black">
                                ✓ SELESAI
                              </span>
                            )}
                            {history.status === 'in_progress' && (
                              <span className="px-2 py-1 bg-brutalist-yellow text-brutalist-black font-bold border border-brutalist-black">
                                ⏳ SEDANG BERLANGSUNG
                              </span>
                            )}
                            {history.status === 'abandoned' && (
                              <span className="px-2 py-1 bg-brutalist-pink text-brutalist-black font-bold border border-brutalist-black">
                                ❌ DIBATALKAN
                              </span>
                            )}
                          </div>
                          
                          {history.status === 'completed' && (
                            <Link to={`/student/quiz-results/${history._id}`}>
                              <Button 
                                variant="secondary" 
                                size="sm"
                                className="w-full sm:w-auto font-bold uppercase"
                              >
                                📊 Lihat Detail
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-8 p-4 border-2 border-brutalist-black bg-brutalist-white">
              <Button
                variant="secondary"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                Sebelumnya
              </Button>
              
              <div className="flex space-x-1">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={page === pagination.page ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => handlePageChange(page)}
                    className="w-10"
                  >
                    {page}
                  </Button>
                ))}
              </div>

              <Button
                variant="secondary"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
              >
                Selanjutnya
              </Button>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
};

export default StudentDashboard;
