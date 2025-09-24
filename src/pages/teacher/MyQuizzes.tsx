import React, { useEffect, useState } from 'react';
import { Calendar, Users, Clock, Eye, Edit, Trash2, Plus, Share2, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import sweetAlert from '../../utils/sweetAlert';
import { api, endpoints } from '../../utils/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import type { Quiz } from '../../types';

const MyQuizzes: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingQuizId, setDeletingQuizId] = useState<string | null>(null);

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    try {
      setIsLoading(true);
      const response = await api.get<{data: Quiz[], count: number, total: number}>(endpoints.quizzes.my);
      
      if (response.success) {
        // Handle response structure based on your API response
        let quizData: Quiz[] = [];
        
        if (Array.isArray(response.data)) {
          // If data is directly an array
          quizData = response.data;
        } else if (response.data?.data && Array.isArray(response.data.data)) {
          // If data is nested in data property  
          quizData = response.data.data;
        }
        
        setQuizzes(quizData);
      }
    } catch (error: any) {
      console.error('Error loading quizzes:', error);
      sweetAlert.toast.error(error.message || 'Gagal memuat kuis');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteQuiz = async (quizId: string) => {
    try {
      setDeletingQuizId(quizId);
      await api.delete(endpoints.quizzes.delete(quizId));
      
      sweetAlert.toast.success('Kuis berhasil dihapus');
      setQuizzes(prev => prev.filter(q => (q._id || q.id) !== quizId));
      setShowDeleteModal(false);
      setSelectedQuiz(null);
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal menghapus kuis');
    } finally {
      setDeletingQuizId(null);
    }
  };

  const handleDeactivateQuiz = async (quizId: string) => {
    try {
      await api.put(endpoints.quizzes.deactivate(quizId));
      
      sweetAlert.toast.success('Kuis berhasil dinonaktifkan');
      setQuizzes(prev => prev.map(q => 
        (q.id || q._id) === quizId ? { ...q, isActive: false } : q
      ));
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal menonaktifkan kuis');
    }
  };

  const handleGenerateAccessCode = async (quizId: string) => {
    try {
      const response = await api.post(endpoints.quizzes.generateCode(quizId));
      
      if (response.success && response.data) {
        sweetAlert.toast.success(`Kode akses baru dibuat: ${response.data.accessCode}`);
        setQuizzes(prev => prev.map(q => 
          (q.id || q._id) === quizId ? { ...q, accessCode: response.data.accessCode } : q
        ));
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal membuat kode akses');
    }
  };

  const showQuizDetails = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setShowDetailsModal(true);
  };

  const confirmDelete = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setShowDeleteModal(true);
  };

  const getStatusBadge = (quiz: Quiz) => {
    if (!quiz.isActive) {
      return <span className="bg-gray-400 text-brutalist-white px-2 py-1 text-xs font-black uppercase">TIDAK AKTIF</span>;
    }
    
    const now = new Date();
    const startDate = new Date(quiz.startDate || quiz.startTime || '');
    const endDate = new Date(quiz.endDate || quiz.endTime || '');
    
    // Check if dates are valid
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return <span className="bg-gray-400 text-brutalist-white px-2 py-1 text-xs font-black uppercase">TIDAK DIKETAHUI</span>;
    }
    
    if (now < startDate) {
      return <span className="bg-neon-yellow text-brutalist-black px-2 py-1 text-xs font-black uppercase">AKAN DATANG</span>;
    } else if (now >= startDate && now <= endDate) {
      return <span className="bg-neon-green text-brutalist-white px-2 py-1 text-xs font-black uppercase">AKTIF</span>;
    } else {
      return <span className="bg-neon-pink text-brutalist-white px-2 py-1 text-xs font-black uppercase">BERAKHIR</span>;
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Judul Kuis',
      render: (_value: any, quiz: Quiz) => (
        <div>
          <div className="font-black text-lg">{quiz.title}</div>
          <div className="text-sm font-bold text-gray-600">{quiz.subject} • {quiz.grade} • {quiz.chapter}</div>
        </div>
      ),
    },
    {
      key: 'questions',
      header: 'Soal',
      render: (_value: any, quiz: Quiz) => (
        <div className="text-center">
          <div className="font-black text-xl">{quiz.questions?.length || 0}</div>
          <div className="text-xs font-bold">Soal</div>
        </div>
      ),
    },
    {
      key: 'participants',
      header: 'Peserta',
      render: (_value: any, quiz: Quiz) => (
        <div className="text-center">
          <div className="font-black text-xl">{quiz.participants?.length || 0}</div>
          <div className="text-xs font-bold">Peserta</div>
        </div>
      ),
    },
    {
      key: 'duration',
      header: 'Durasi',
      render: (_value: any, quiz: Quiz) => (
        <div className="flex items-center">
          <Clock className="mr-1" size={14} />
          <span className="font-bold">{quiz.duration} min</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (_value: any, quiz: Quiz) => getStatusBadge(quiz),
    },
    {
      key: 'accessCode',
      header: 'Kode Akses',
      render: (_value: any, quiz: Quiz) => (
        <div className="text-center">
          {quiz.accessCode ? (
            <div className="bg-neon-blue text-brutalist-white px-3 py-1 font-black uppercase border-2 border-brutalist-black">
              {quiz.accessCode}
            </div>
          ) : (
            <span className="text-gray-400 font-bold">Tidak ada kode</span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (_value: any, quiz: Quiz) => {
        const quizId = quiz.id || quiz._id;
        return (
          <div className="flex space-x-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => showQuizDetails(quiz)}
            >
              <Eye size={14} />
            </Button>
            <Link to={`/teacher/quiz/${quizId}/edit`}>
              <Button variant="danger" size="sm">
                <Edit size={14} />
              </Button>
            </Link>
            <Link to={`/teacher/quiz/${quizId}/results`}>
              <Button variant="primary" size="sm">
                <Users size={14} />
              </Button>
            </Link>
            <Link to={`/teacher/quiz/${quizId}/manage`}>
              <Button variant="success" size="sm">
                <Share2 size={14} />
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              onClick={() => confirmDelete(quiz)}
            >
              <Trash2 size={14} />
            </Button>
          </div>
        );
      },
    },
  ];

  const stats = {
    total: quizzes.length,
    active: quizzes.filter(q => {
      if (!q.isActive) return false;
      const now = new Date();
      const startDate = new Date(q.startDate || q.startTime || '');
      const endDate = new Date(q.endDate || q.endTime || '');
      return now >= startDate && now <= endDate;
    }).length,
    upcoming: quizzes.filter(q => {
      const now = new Date();
      const startDate = new Date(q.startDate || q.startTime || '');
      return q.isActive && now < startDate;
    }).length,
    ended: quizzes.filter(q => {
      const now = new Date();
      const endDate = new Date(q.endDate || q.endTime || '');
      return now > endDate || !q.isActive;
    }).length,
  };

  return (
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-6 sm:space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase leading-tight">
                KUIS SAYA
              </h1>
              <p className="text-sm sm:text-base lg:text-lg font-bold">
                Kelola dan pantau kuis Anda
              </p>
            </div>
            <Link to="/teacher/create-quiz" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                <Plus className="mr-2" size={20} />
                BUAT KUIS BARU
              </Button>
            </Link>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            <Card variant="accent">
              <div className="text-center p-2 sm:p-4">
                <div className="text-xl sm:text-2xl lg:text-3xl font-black mb-1 sm:mb-2">{stats.total}</div>
                <div className="text-xs sm:text-sm font-black uppercase">Total Kuis</div>
              </div>
            </Card>
            <Card>
              <div className="text-center p-2 sm:p-4">
                <div className="text-xl sm:text-2xl lg:text-3xl font-black mb-1 sm:mb-2 text-neon-green">{stats.active}</div>
                <div className="text-xs sm:text-sm font-black uppercase">Aktif</div>
              </div>
            </Card>
            <Card>
              <div className="text-center p-2 sm:p-4">
                <div className="text-xl sm:text-2xl lg:text-3xl font-black mb-1 sm:mb-2 text-neon-yellow">{stats.upcoming}</div>
                <div className="text-xs sm:text-sm font-black uppercase">Akan Datang</div>
              </div>
            </Card>
            <Card>
              <div className="text-center p-2 sm:p-4">
                <div className="text-xl sm:text-2xl lg:text-3xl font-black mb-1 sm:mb-2 text-neon-pink">{stats.ended}</div>
                <div className="text-xs sm:text-sm font-black uppercase">Berakhir</div>
              </div>
            </Card>
          </div>

          {/* Quizzes Table */}
          <Card title="Daftar Kuis">
            {quizzes.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <Calendar className="mx-auto mb-4 text-gray-400" size={48} />
                <h3 className="text-xl sm:text-2xl font-black uppercase mb-2">Belum Ada Kuis</h3>
                <p className="font-bold mb-6 text-sm sm:text-base">Mulai dengan membuat kuis pertama Anda!</p>
                <Link to="/teacher/create-quiz">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    <Plus className="mr-2" size={20} />
                    BUAT KUIS PERTAMA ANDA
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden lg:block">
                  <Table
                    data={quizzes}
                    columns={columns}
                    isLoading={isLoading}
                    className="w-full"
                  />
                </div>

                {/* Mobile/Tablet Card Layout */}
                <div className="lg:hidden space-y-4">
                  {isLoading ? (
                    <div className="text-center py-8">
                      <div className="text-lg font-bold">Memuat kuis...</div>
                    </div>
                  ) : (
                    quizzes.map((quiz, index) => {
                      const quizId = quiz.id || quiz._id;
                      return (
                        <div key={quizId || index} className="bg-white border-2 border-brutalist-black p-4 space-y-4">
                          {/* Quiz Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-2 sm:space-y-0">
                            <div className="flex-1">
                              <h4 className="font-black text-lg leading-tight">{quiz.title}</h4>
                              <p className="text-sm font-bold text-gray-600">{quiz.subject} • {quiz.grade} • {quiz.chapter}</p>
                            </div>
                            <div className="flex-shrink-0">
                              {getStatusBadge(quiz)}
                            </div>
                          </div>

                          {/* Quiz Stats */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="text-center bg-gray-50 p-2 rounded border">
                              <div className="font-black text-lg">{quiz.questions?.length || 0}</div>
                              <div className="text-xs font-bold text-gray-600">Soal</div>
                            </div>
                            <div className="text-center bg-gray-50 p-2 rounded border">
                              <div className="font-black text-lg">{quiz.participants?.length || 0}</div>
                              <div className="text-xs font-bold text-gray-600">Peserta</div>
                            </div>
                            <div className="text-center bg-gray-50 p-2 rounded border">
                              <div className="flex items-center justify-center">
                                <Clock className="mr-1" size={14} />
                                <span className="font-bold text-sm">{quiz.duration} min</span>
                              </div>
                              <div className="text-xs font-bold text-gray-600">Durasi</div>
                            </div>
                            <div className="text-center bg-gray-50 p-2 rounded border">
                              <div className="font-black text-sm">
                                {quiz.accessCode ? (
                                  <span className="bg-neon-blue text-brutalist-white px-2 py-1 text-xs font-black uppercase border border-brutalist-black">
                                    {quiz.accessCode}
                                  </span>
                                ) : (
                                  <span className="text-gray-400 font-bold text-xs">Tidak ada kode</span>
                                )}
                              </div>
                              <div className="text-xs font-bold text-gray-600">Kode Akses</div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-200">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => showQuizDetails(quiz)}
                              className="flex-1 sm:flex-none"
                            >
                              <Eye size={14} className="mr-1" />
                              View
                            </Button>
                            <Link to={`/teacher/quiz/${quizId}/edit`} className="flex-1 sm:flex-none">
                              <Button variant="danger" size="sm" className="w-full">
                                <Edit size={14} className="mr-1" />
                                Edit
                              </Button>
                            </Link>
                            <Link to={`/teacher/quiz/${quizId}/results`} className="flex-1 sm:flex-none">
                              <Button variant="primary" size="sm" className="w-full">
                                <Users size={14} className="mr-1" />
                                Results
                              </Button>
                            </Link>
                            <Link to={`/teacher/quiz/${quizId}/manage`} className="flex-1 sm:flex-none">
                              <Button variant="success" size="sm" className="w-full">
                                <Share2 size={14} className="mr-1" />
                                Manage
                              </Button>
                            </Link>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => confirmDelete(quiz)}
                              className="flex-1 sm:flex-none"
                            >
                              <Trash2 size={14} className="mr-1" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </Card>

          {/* Quiz Details Modal */}
          <Modal
            isOpen={showDetailsModal}
            onClose={() => setShowDetailsModal(false)}
            title="Detail Kuis"
            size="lg"
          >
            {selectedQuiz && (
              <div className="space-y-4 sm:space-y-6">
                {/* Basic Information */}
                <Card title="Quiz Information">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm sm:text-base">
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Title</label>
                      <p className="font-bold">{selectedQuiz.title}</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Mata Pelajaran</label>
                      <p className="font-bold">{selectedQuiz.subject || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Kelas</label>
                      <p className="font-bold">{selectedQuiz.grade || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Bab</label>
                      <p className="font-bold">{selectedQuiz.chapter || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Duration</label>
                      <p className="font-bold">{selectedQuiz.duration} minutes</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Questions</label>
                      <p className="font-bold">{selectedQuiz.questions?.length || 0}</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Participants</label>
                      <p className="font-bold">{selectedQuiz.participants?.length || 0}</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Access Code</label>
                      <p className="font-bold break-all">{selectedQuiz.accessCode || 'No code'}</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Start Date</label>
                      <p className="font-bold text-xs sm:text-sm">{selectedQuiz.startDate ? new Date(selectedQuiz.startDate).toLocaleString() : 'Not set'}</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">End Date</label>
                      <p className="font-bold text-xs sm:text-sm">{selectedQuiz.endDate ? new Date(selectedQuiz.endDate).toLocaleString() : 'Not set'}</p>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Status</label>
                      <div className="mt-1">{getStatusBadge(selectedQuiz)}</div>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Active</label>
                      <p className="font-bold">{selectedQuiz.isActive ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                </Card>

                {/* Description */}
                {selectedQuiz.description && (
                  <Card title="Description">
                    <p className="font-bold text-sm sm:text-base">{selectedQuiz.description}</p>
                  </Card>
                )}

                {/* Status and Access */}
                <Card title="Access Information">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Status</label>
                      <div className="mt-1">{getStatusBadge(selectedQuiz)}</div>
                    </div>
                    <div>
                      <label className="font-black uppercase text-xs sm:text-sm text-gray-600 block mb-1">Access Code</label>
                      {selectedQuiz.accessCode ? (
                        <div className="bg-neon-blue text-brutalist-white px-3 py-2 font-black uppercase border-2 border-brutalist-black mt-1 inline-block text-sm">
                          {selectedQuiz.accessCode}
                        </div>
                      ) : (
                        <p className="font-bold text-gray-500 mt-1 text-sm">No access code generated</p>
                      )}
                    </div>
                  </div>
                </Card>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <Button
                    variant="primary"
                    onClick={() => handleGenerateAccessCode(selectedQuiz.id || selectedQuiz._id)}
                    className="w-full"
                  >
                    <Share2 className="mr-2" size={16} />
                    GENERATE CODE
                  </Button>
                  
                  <Link to={`/teacher/quiz-results/${selectedQuiz.id || selectedQuiz._id}`} className="w-full">
                    <Button variant="success" className="w-full">
                      <Users className="mr-2" size={16} />
                      VIEW RESULTS
                    </Button>
                  </Link>
                  
                  <Button
                    variant="secondary"
                    onClick={() => {/* Handle export */}}
                    className="w-full"
                  >
                    <Download className="mr-2" size={16} />
                    EXPORT RESULTS
                  </Button>
                  
                  {selectedQuiz.isActive && (
                    <Button
                      variant="danger"
                      onClick={() => handleDeactivateQuiz(selectedQuiz.id || selectedQuiz._id)}
                      className="w-full"
                    >
                      DEACTIVATE
                    </Button>
                  )}
                  
                  <Button
                    variant="danger"
                    onClick={() => {
                      setShowDetailsModal(false);
                      confirmDelete(selectedQuiz);
                    }}
                    className="w-full sm:col-span-2 lg:col-span-1"
                  >
                    <Trash2 className="mr-2" size={16} />
                    DELETE
                  </Button>
                </div>
              </div>
            )}
          </Modal>

          {/* Delete Confirmation Modal */}
          <Modal
            isOpen={showDeleteModal}
            onClose={() => setShowDeleteModal(false)}
            title="Konfirmasi Hapus"
            size="sm"
          >
            {selectedQuiz && (
              <div className="text-center space-y-4 sm:space-y-6">
                <div>
                  <Trash2 className="mx-auto mb-3 sm:mb-4 text-brutalist-red" size={48} />
                  <h3 className="text-lg sm:text-xl font-black uppercase mb-2">Delete Quiz</h3>
                  <p className="font-bold text-sm sm:text-base">
                    Are you sure you want to delete{' '}
                    <span className="text-brutalist-red">"{selectedQuiz.title}"</span>?
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-gray-600 mt-2">
                    This will also delete all associated results and cannot be undone.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
                  <Button
                    variant="secondary"
                    onClick={() => setShowDeleteModal(false)}
                    className="w-full sm:w-auto"
                  >
                    CANCEL
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      const quizId = selectedQuiz.id || selectedQuiz._id;
                      handleDeleteQuiz(quizId);
                    }}
                    isLoading={deletingQuizId === (selectedQuiz.id || selectedQuiz._id)}
                    className="w-full sm:w-auto"
                  >
                    <Trash2 className="mr-2" size={16} />
                    DELETE QUIZ
                  </Button>
                </div>
              </div>
            )}
          </Modal>
        </div>
      </div>
    </div>
  );
};

export default MyQuizzes;
