import React, { useEffect, useState } from 'react';
import { BookOpen, Eye, Edit, Trash2, Filter, Search, Plus, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import sweetAlert from '../../utils/sweetAlert';
import { api, endpoints } from '../../utils/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import type { Question } from '../../types';

const MyQuestions: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingQuestionId, setDeletingQuestionId] = useState<string | null>(null);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      setIsLoading(true);
      
      const response = await api.get<{data: Question[], count: number, total: number}>(endpoints.questions.my);
      
      if (response && response.success) {
        // Based on the API response structure:
        // { success: true, count: 1, total: 1, data: [...] }
        // The questions should be in response.data directly
        let questionData: Question[] = [];
        
        if (Array.isArray(response.data)) {
          questionData = response.data;
        } else if (response.data?.data && Array.isArray(response.data.data)) {
          // Fallback: if data is nested in data property
          questionData = response.data.data;
        }
        
        // Filter out any invalid question objects
        const validQuestions = questionData.filter(q => q && (q.id || q._id) && (q.content || q.text));
        
        setQuestions(validQuestions);
      } else {
        console.error('API response not successful:', response);
        sweetAlert.toast.error('Gagal memuat soal: Respon API tidak berhasil');
      }
    } catch (error: any) {
      console.error('Error loading questions:', error);
      sweetAlert.toast.error(error.message || 'Gagal memuat soal');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    try {
      setDeletingQuestionId(questionId);
      await api.delete(endpoints.questions.delete(questionId));
      
      sweetAlert.toast.success('Soal berhasil dihapus');
      setQuestions(prev => prev.filter(q => (q.id || q._id) !== questionId));
      setShowDeleteModal(false);
      setSelectedQuestion(null);
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal menghapus soal');
    } finally {
      setDeletingQuestionId(null);
    }
  };

  const showQuestionDetails = (question: Question) => {
    setSelectedQuestion(question);
    setShowQuestionModal(true);
  };

  const confirmDelete = (question: Question) => {
    setSelectedQuestion(question);
    setShowDeleteModal(true);
  };

  const getStatusBadge = (status?: string) => {
    if (!status) {
      return <span className="bg-gray-200 text-brutalist-black px-2 py-1 text-xs font-bold uppercase">TIDAK DIKETAHUI</span>;
    }
    
    switch (status) {
      case 'approved':
        return <span className="bg-brutalist-gray text-brutalist-black px-2 py-1 text-xs font-bold uppercase">DISETUJUI</span>;
      case 'pending':
      case 'pending_review':
        return <span className="bg-brutalist-dark-gray text-brutalist-white px-2 py-1 text-xs font-bold uppercase">MENUNGGU</span>;
      case 'rejected':
        return <span className="bg-accent text-brutalist-white px-2 py-1 text-xs font-bold uppercase">DITOLAK</span>;
      case 'draft':
        return <span className="bg-gray-400 text-brutalist-white px-2 py-1 text-xs font-bold uppercase">DRAFT</span>;
      default:
        return <span className="bg-gray-200 text-brutalist-black px-2 py-1 text-xs font-bold uppercase">{status.toUpperCase()}</span>;
    }
  };

  const getDifficultyBadge = (difficulty?: string) => {
    if (!difficulty) {
      return <span className="bg-gray-200 text-brutalist-black px-2 py-1 text-xs font-bold uppercase">TIDAK DIKETAHUI</span>;
    }
    
    switch (difficulty) {
      case 'easy':
        return <span className="bg-brutalist-gray text-brutalist-black px-2 py-1 text-xs font-bold uppercase">MUDAH</span>;
      case 'medium':
        return <span className="bg-brutalist-dark-gray text-brutalist-white px-2 py-1 text-xs font-bold uppercase">SEDANG</span>;
      case 'hard':
        return <span className="bg-accent text-brutalist-white px-2 py-1 text-xs font-bold uppercase">SULIT</span>;
      default:
        return <span className="bg-gray-200 text-brutalist-black px-2 py-1 text-xs font-bold uppercase">{difficulty.toUpperCase()}</span>;
    }
  };

  const columns = [
    {
      key: 'text',
      header: 'Soal',
      render: (_value: any, question: Question) => {
        if (!question) {
          return <div>Data soal tidak valid</div>;
        }
        return (
          <div>
            <div className="font-bold text-sm mb-1 line-clamp-2">
              {question.content || question.text || 'Tidak ada konten tersedia'}
            </div>
            <div className="text-xs font-medium text-gray-600">
              {question.subject || 'Tanpa mata pelajaran'} • {question.grade || 'Tanpa kelas'} • {question.chapter || 'Tanpa bab'} • {question.aiGenerated ? 'Dibuat AI' : 'Manual'}
            </div>
          </div>
        );
      },
    },
    {
      key: 'subject',
      header: 'Mata Pelajaran',
      render: (_value: any, question: Question) => {
        if (!question) {
          return <span className="bg-gray-200 text-brutalist-black px-2 py-1 text-xs font-bold uppercase">T/A</span>;
        }
        return (
          <span className="bg-brutalist-black text-brutalist-white px-2 py-1 text-xs font-bold uppercase">
            {question.subject || 'Tanpa mata pelajaran'}
          </span>
        );
      },
    },
    {
      key: 'difficulty',
      header: 'Tingkat Kesulitan',
      render: (_value: any, question: Question) => getDifficultyBadge(question?.difficulty),
    },
    {
      key: 'status',
      header: 'Status',
      render: (_value: any, question: Question) => getStatusBadge(question?.status),
    },
    {
      key: 'createdAt',
      header: 'Dibuat',
      render: (_value: any, question: Question) => (
        <span className="text-xs font-bold">
          {question?.createdAt ? new Date(question.createdAt).toLocaleDateString('id-ID') : 'Tidak diketahui'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (_value: any, question: Question) => {
        if (!question) {
          return <div>T/A</div>;
        }
        return (
          <div className="flex space-x-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => showQuestionDetails(question)}
            >
              <Eye size={14} />
            </Button>
            {question.status === 'draft' && (
              <Button variant="danger" size="sm">
                <Edit size={14} />
              </Button>
            )}
            <Button
              variant="danger"
              size="sm"
              onClick={() => confirmDelete(question)}
            >
              <Trash2 size={14} />
            </Button>
          </div>
        );
      },
    },
  ];

  const filteredQuestions = questions.filter(question => {
    // Ensure question exists and has required properties
    if (!question || !(question.id || question._id)) {
      return false;
    }

    const questionText = question.content || question.text || '';
    const questionSubject = question.subject || '';
    const questionStatus = question.status || '';
    const questionDifficulty = question.difficulty || '';

    const matchesSearch = searchTerm === '' || 
      questionText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      questionSubject.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Use subject as the subject since that's what the API returns
    const matchesSubject = subjectFilter === '' || 
      questionSubject === subjectFilter;
    const matchesStatus = statusFilter === '' || questionStatus === statusFilter;
    const matchesDifficulty = difficultyFilter === '' || questionDifficulty === difficultyFilter;
    
    return matchesSearch && matchesSubject && matchesStatus && matchesDifficulty;
  });

  const uniqueSubjects = [...new Set(questions.map(q => q.subject).filter(Boolean))];

  const stats = {
    total: questions.length,
    approved: questions.filter(q => q.status === 'approved').length,
    pending: questions.filter(q => q.status === 'pending' || q.status === 'pending_review').length,
    rejected: questions.filter(q => q.status === 'rejected').length,
    draft: questions.filter(q => q.status === 'draft').length,
  };

  return (
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase leading-tight">
              SOAL SAYA
            </h1>
            <p className="text-sm sm:text-base lg:text-lg font-medium">
              Kelola bank soal Anda
            </p>
          </div>
          <Link to="/teacher/generate-questions">
            <Button variant="primary" size="lg" className="w-full sm:w-auto">
              <Plus className="mr-2" size={20} />
              BUAT SOAL
            </Button>
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          <Card variant="accent">
            <div className="text-center p-2 sm:p-0">
              <div className="text-xl sm:text-2xl font-bold mb-1">{stats.total}</div>
              <div className="font-bold uppercase text-xs sm:text-sm leading-tight">Total Soal</div>
            </div>
          </Card>
          <Card>
            <div className="text-center p-2 sm:p-0">
              <div className="text-xl sm:text-2xl font-bold mb-1 text-brutalist-dark-gray">{stats.approved}</div>
              <div className="font-bold uppercase text-xs sm:text-sm leading-tight">Disetujui</div>
            </div>
          </Card>
          <Card>
            <div className="text-center p-2 sm:p-0">
              <div className="text-xl sm:text-2xl font-bold mb-1 text-brutalist-dark-gray">{stats.pending}</div>
              <div className="font-bold uppercase text-xs sm:text-sm leading-tight">Menunggu</div>
            </div>
          </Card>
          <Card>
            <div className="text-center p-2 sm:p-0">
              <div className="text-xl sm:text-2xl font-bold mb-1 text-accent">{stats.rejected}</div>
              <div className="font-bold uppercase text-xs sm:text-sm leading-tight">Ditolak</div>
            </div>
          </Card>
          <Card>
            <div className="text-center p-2 sm:p-0">
              <div className="text-xl sm:text-2xl font-bold mb-1 text-gray-500">{stats.draft}</div>
              <div className="font-bold uppercase text-xs sm:text-sm leading-tight">Draft</div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
            <div className="relative">
              <Input
                type="text"
                label="Cari Soal"
                placeholder="Cari berdasarkan teks atau mata pelajaran..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute right-3 top-9 text-gray-400" size={20} />
            </div>
            
            <div>
              <label className="label-brutalist">Subject</label>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="input-brutalist"
              >
                <option value="">Semua Mata Pelajaran</option>
                {uniqueSubjects.map((subject, index) => (
                  <option key={`subject-${subject}-${index}`} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-brutalist">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-brutalist"
              >
                <option value="">Semua Status</option>
                <option value="approved">Disetujui</option>
                <option value="pending">Menunggu</option>
                <option value="pending_review">Menunggu Review</option>
                <option value="rejected">Ditolak</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div>
              <label className="label-brutalist">Tingkat Kesulitan</label>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="input-brutalist"
              >
                <option value="">Semua Tingkat Kesulitan</option>
                <option value="easy">Mudah</option>
                <option value="medium">Sedang</option>
                <option value="hard">Sulit</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchTerm('');
                  setSubjectFilter('');
                  setStatusFilter('');
                  setDifficultyFilter('');
                }}
                className="w-full py-3"
              >
                <Filter className="mr-2" size={16} />
                BERSIHKAN
              </Button>
            </div>
          </div>
        </Card>

        {/* Questions Table */}
        <Card title={`Soal (${filteredQuestions.length})`}>
          {questions.length === 0 ? (
            <div className="text-center py-8 md:py-12">
              <BookOpen className="mx-auto mb-4 text-gray-400" size={48} />
              <h3 className="text-xl md:text-2xl font-black uppercase mb-2">Belum Ada Soal</h3>
              <p className="font-bold mb-6 text-sm md:text-base">Mulai dengan membuat soal menggunakan AI!</p>
              <Link to="/teacher/generate-questions">
                <Button variant="primary" size="lg" className="w-full md:w-auto">
                  <Plus className="mr-2" size={20} />
                  BUAT SOAL PERTAMA ANDA
                </Button>
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block">
                <Table
                  data={filteredQuestions}
                  columns={columns}
                  isLoading={isLoading}
                  emptyMessage="Tidak ada soal yang sesuai dengan filter saat ini"
                  className="w-full"
                />
              </div>

              {/* Mobile Card Layout */}
              <div className="md:hidden space-y-4">
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="text-lg font-bold">Memuat soal...</div>
                  </div>
                ) : filteredQuestions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="font-bold text-gray-600">Tidak ada soal yang sesuai dengan filter saat ini</p>
                  </div>
                ) : (
                  filteredQuestions.map((question, index) => {
                    if (!question || !(question.id || question._id)) {
                      return null;
                    }
                    return (
                      <div key={question.id || question._id || index} className="bg-white border-2 border-brutalist-black p-4 space-y-3">
                        {/* Question Content */}
                        <div className="space-y-2">
                          <h4 className="font-bold text-base line-clamp-3 leading-tight">
                            {question.content || question.text || 'No content available'}
                          </h4>
                          <p className="text-sm font-medium text-gray-600">
                            {question.subject || 'No subject'} • {question.grade || 'No grade'} • {question.chapter || 'No chapter'} • {question.aiGenerated ? 'AI Generated' : 'Manual'}
                          </p>
                        </div>

                        {/* Question Meta */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <span className="text-xs font-bold uppercase text-gray-500 block mb-1">Subject</span>
                            <span className="bg-brutalist-black text-brutalist-white px-2 py-1 text-xs font-bold uppercase">
                              {question.subject || 'No subject'}
                            </span>
                          </div>
                          <div>
                            <span className="text-xs font-bold uppercase text-gray-500 block mb-1">Difficulty</span>
                            {getDifficultyBadge(question?.difficulty)}
                          </div>
                          <div>
                            <span className="text-xs font-bold uppercase text-gray-500 block mb-1">Status</span>
                            {getStatusBadge(question?.status)}
                          </div>
                          <div>
                            <span className="text-xs font-bold uppercase text-gray-500 block mb-1">Created</span>
                            <span className="text-xs font-bold">
                              {question?.createdAt ? new Date(question.createdAt).toLocaleDateString() : 'Unknown'}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-200">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => showQuestionDetails(question)}
                            className="flex-1 min-w-0"
                          >
                            <Eye size={14} className="mr-1" />
                            Lihat
                          </Button>
                          {question.status === 'draft' && (
                            <Button variant="danger" size="sm" className="flex-1 min-w-0">
                              <Edit size={14} className="mr-1" />
                              Ubah
                            </Button>
                          )}
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => confirmDelete(question)}
                            className="flex-1 min-w-0"
                          >
                            <Trash2 size={14} className="mr-1" />
                            Hapus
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

        {/* Question Details Modal */}
        <Modal
          isOpen={showQuestionModal}
          onClose={() => setShowQuestionModal(false)}
          title="Detail Soal"
          size="lg"
        >
          {selectedQuestion && (
            <div className="space-y-4 sm:space-y-6">
              {/* Question Header */}
              <div className="bg-brutalist-gray border-2 border-brutalist-black p-3 sm:p-6">
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div className="flex-1 pr-3">
                    <h3 className="text-lg sm:text-2xl font-bold uppercase mb-2 sm:mb-3 text-brutalist-black">
                      Question Content
                    </h3>
                    <p className="text-sm sm:text-lg font-medium leading-relaxed text-brutalist-black">
                      {selectedQuestion.content || selectedQuestion.text || 'No content available'}
                    </p>
                  </div>
                  <div className="ml-2 flex-shrink-0">
                    {getStatusBadge(selectedQuestion.status)}
                  </div>
                </div>
                
                {/* Question Meta Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mt-4 sm:mt-6">
                  <div className="bg-brutalist-white border-2 border-brutalist-black p-3">
                    <label className="text-xs font-bold uppercase block mb-1 text-gray-600">Mata Pelajaran</label>
                    <p className="font-bold text-sm">
                      {selectedQuestion.subject || 'No subject'}
                    </p>
                  </div>
                  <div className="bg-brutalist-white border-2 border-brutalist-black p-3">
                    <label className="text-xs font-bold uppercase block mb-1 text-gray-600">Kelas</label>
                    <p className="font-bold text-sm">
                      {selectedQuestion.grade || 'No grade'}
                    </p>
                  </div>
                  <div className="bg-brutalist-white border-2 border-brutalist-black p-3">
                    <label className="text-xs font-bold uppercase block mb-1 text-gray-600">Bab</label>
                    <p className="font-bold text-sm">
                      {selectedQuestion.chapter || 'No chapter'}
                    </p>
                  </div>
                  <div className="bg-brutalist-white border-2 border-brutalist-black p-3">
                    <label className="text-xs font-bold uppercase block mb-1 text-gray-600">Difficulty</label>
                    <p className="font-bold text-sm uppercase">
                      {selectedQuestion.difficulty || 'Unknown'}
                    </p>
                  </div>
                  <div className="bg-brutalist-white border-2 border-brutalist-black p-3">
                    <label className="text-xs font-bold uppercase block mb-1 text-gray-600">Type</label>
                    <p className="font-bold text-sm uppercase">
                      {selectedQuestion.type?.replace('_', ' ') || 'Multiple Choice'}
                    </p>
                  </div>
                  <div className="bg-brutalist-white border-2 border-brutalist-black p-3">
                    <label className="text-xs font-bold uppercase block mb-1 text-gray-600">Source</label>
                    <p className="font-bold text-sm uppercase">
                      {selectedQuestion.aiGenerated ? 'AI Generated' : 'Manual'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Answer Options */}
              <div className="bg-brutalist-white border-2 border-brutalist-black">
                <div className="bg-brutalist-black text-brutalist-white p-3 sm:p-4">
                  <h4 className="text-base sm:text-lg font-bold uppercase">Answer Options</h4>
                </div>
                <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                  {(selectedQuestion.options || []).map((option, index) => {
                    const optionText = typeof option === 'object' ? option.text : option;
                    const isCorrect = typeof option === 'object' ? option.isCorrect : index === selectedQuestion.correctAnswer;
                    
                    return (
                      <div
                        key={`option-${index}`}
                        className={`p-3 sm:p-4 border-2 font-medium transition-all ${
                          isCorrect
                            ? 'bg-green-50 border-green-500 border-4'
                            : 'bg-gray-50 border-gray-300'
                        }`}
                      >
                        <div className="flex items-start sm:items-center">
                          <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center mr-3 sm:mr-4 text-xs sm:text-sm font-bold flex-shrink-0 ${
                            isCorrect 
                              ? 'bg-green-500 text-white' 
                              : 'bg-gray-300 text-gray-700'
                          }`}>
                            {String.fromCharCode(65 + index)}
                          </div>
                          <span className="flex-1 text-sm sm:text-lg break-words">{optionText}</span>
                          {isCorrect && (
                            <div className="flex items-center ml-2 sm:ml-4 flex-shrink-0">
                              <CheckCircle className="mr-1 sm:mr-2 text-green-500" size={16} />
                              <span className="bg-green-500 text-white px-2 sm:px-3 py-1 text-xs font-bold uppercase rounded">
                                Correct
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Explanation */}
              {selectedQuestion.explanation && (
                <div className="bg-brutalist-black text-brutalist-white border-2 border-brutalist-black">
                  <div className="bg-brutalist-dark-gray p-3 sm:p-4">
                    <h4 className="text-base sm:text-lg font-bold uppercase">Explanation</h4>
                  </div>
                  <div className="p-3 sm:p-4">
                    <p className="font-medium leading-relaxed text-sm sm:text-lg">
                      {selectedQuestion.explanation}
                    </p>
                  </div>
                </div>
              )}

              {/* Metadata Section */}
              <div className="bg-gray-50 border-2 border-gray-300 p-3 sm:p-4">
                <h4 className="text-base sm:text-lg font-bold uppercase mb-3 sm:mb-4 text-gray-700">Question Metadata</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
                  <div>
                    <label className="font-bold text-xs uppercase block mb-1 text-gray-600">Created Date</label>
                    <p className="font-medium">
                      {selectedQuestion.createdAt 
                        ? new Date(selectedQuestion.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        : 'Unknown'
                      }
                    </p>
                  </div>
                  <div>
                    <label className="font-bold text-xs uppercase block mb-1 text-gray-600">Last Updated</label>
                    <p className="font-medium">
                      {selectedQuestion.updatedAt 
                        ? new Date(selectedQuestion.updatedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        : 'Unknown'
                      }
                    </p>
                  </div>
                  {selectedQuestion.approvedAt && (
                    <div>
                      <label className="font-bold text-xs uppercase block mb-1 text-gray-600">Tanggal Disetujui</label>
                      <p className="font-medium">
                        {new Date(selectedQuestion.approvedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  )}
                  <div>
                    <label className="font-bold text-xs uppercase block mb-1 text-gray-600">Question ID</label>
                    <p className="font-mono text-xs bg-gray-200 px-2 py-1 rounded break-all">
                      {selectedQuestion.id || selectedQuestion._id}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center space-y-3 sm:space-y-0 pt-4 border-t-2 border-gray-300">
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                  {selectedQuestion.status === 'draft' && (
                    <Button variant="danger" className="w-full sm:w-auto">
                      <Edit className="mr-2" size={16} />
                      EDIT QUESTION
                    </Button>
                  )}
                  
                  <Button
                    variant="danger"
                    onClick={() => {
                      setShowQuestionModal(false);
                      confirmDelete(selectedQuestion);
                    }}
                    className="w-full sm:w-auto"
                  >
                    <Trash2 className="mr-2" size={16} />
                    DELETE
                  </Button>
                </div>
                
                <Button
                  variant="secondary"
                  onClick={() => setShowQuestionModal(false)}
                  className="w-full sm:w-auto"
                >
                  CLOSE
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Confirm Deletion"
          size="sm"
        >
          {selectedQuestion && (
            <div className="text-center space-y-4 sm:space-y-6">
              <div>
                <XCircle className="mx-auto mb-3 sm:mb-4 text-brutalist-red" size={48} />
                <h3 className="text-lg sm:text-xl font-black uppercase mb-2">Hapus Soal</h3>
                <p className="font-bold text-sm sm:text-base mb-2">
                  Apakah Anda yakin ingin menghapus soal ini?
                </p>
                <p className="text-xs sm:text-sm font-bold text-gray-600">
                  Tindakan ini tidak dapat dibatalkan dan akan menghapus soal dari semua kuis yang menggunakannya.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
                <Button
                  variant="secondary"
                  onClick={() => setShowDeleteModal(false)}
                  className="w-full sm:w-auto"
                >
                  BATAL
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDeleteQuestion(selectedQuestion.id || selectedQuestion._id)}
                  isLoading={deletingQuestionId === (selectedQuestion.id || selectedQuestion._id)}
                  className="w-full sm:w-auto"
                >
                  <Trash2 className="mr-2" size={16} />
                  HAPUS SOAL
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

export default MyQuestions;
