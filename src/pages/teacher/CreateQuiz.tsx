import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Calendar, Clock, Plus, BookOpen, Save, Eye, ExternalLink, Users, Copy, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import sweetAlert from '../../utils/sweetAlert';
import { api, endpoints } from '../../utils/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import type { Question } from '../../types';

interface QuizForm {
  title: string;
  description: string;
  subject: string;
  grade: 'SMA Kelas 1' | 'SMA Kelas 2' | 'SMA Kelas 3';
  chapter: string;
  duration: number;
  startDate: string;
  endDate: string;
  selectedQuestions: string[];
}

interface QuestionWithSelection extends Question {
  isSelected: boolean;
}

const CreateQuiz: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [availableQuestions, setAvailableQuestions] = useState<QuestionWithSelection[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [createdQuiz, setCreatedQuiz] = useState<any>(null);
  const [copiedAccessCode, setCopiedAccessCode] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
  } = useForm<QuizForm>({
    defaultValues: {
      selectedQuestions: [],
    },
  });

  const selectedQuestions = watch('selectedQuestions') || [];

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      setIsLoadingQuestions(true);
      const response = await api.get<Question[]>(endpoints.questions.my);
      
      if (response.success && response.data) {
        const questionsWithSelection = response.data
          .filter(q => q.status === 'approved')
          .map(q => ({ ...q, isSelected: false }));
        setAvailableQuestions(questionsWithSelection);
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal memuat soal');
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const onSubmit = async (data: QuizForm) => {
    if (selectedQuestions.length === 0) {
      sweetAlert.toast.error('Silakan pilih minimal satu soal untuk kuis');
      return;
    }

    try {
      setIsLoading(true);
      
      const quizData = {
        title: data.title,
        description: data.description,
        subject: data.subject,
        grade: data.grade,
        chapter: data.chapter,
        duration: Number(data.duration),
        startDate: data.startDate,
        endDate: data.endDate,
        questions: selectedQuestions,
      };

      const response = await api.post(endpoints.quizzes.create, quizData);
      
      if (response.success) {
        sweetAlert.toast.success('Kuis berhasil dibuat!');
        setCreatedQuiz({ ...quizData, ...response.data });
        setShowPreviewModal(true);
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal membuat kuis');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClosePreview = () => {
    setShowPreviewModal(false);
    navigate('/teacher/quiz-management');
  };

  const copyAccessCode = async () => {
    if (createdQuiz?.accessCode) {
      try {
        await navigator.clipboard.writeText(createdQuiz.accessCode);
        setCopiedAccessCode(true);
        sweetAlert.toast.success('Kode akses berhasil disalin!');
        setTimeout(() => setCopiedAccessCode(false), 2000);
      } catch (err) {
        sweetAlert.toast.error('Gagal menyalin kode akses');
      }
    }
  };

  const toggleQuestionSelection = (questionId: string) => {
    const currentSelected = selectedQuestions;
    const isSelected = currentSelected.includes(questionId);
    
    let newSelected;
    if (isSelected) {
      newSelected = currentSelected.filter(id => id !== questionId);
    } else {
      newSelected = [...currentSelected, questionId];
    }
    
    setValue('selectedQuestions', newSelected);
    
    // Update local state for UI
    setAvailableQuestions(prev => 
      prev.map(q => 
        (q.id || q._id) === questionId 
          ? { ...q, isSelected: !isSelected }
          : q
      )
    );
  };

  const selectAllQuestions = () => {
    const filteredQuestions = getFilteredQuestions();
    const allIds = filteredQuestions.map(q => q.id || q._id);
    setValue('selectedQuestions', allIds);
    setAvailableQuestions(prev => 
      prev.map(q => ({ ...q, isSelected: allIds.includes(q.id || q._id) }))
    );
  };

  const deselectAllQuestions = () => {
    setValue('selectedQuestions', []);
    setAvailableQuestions(prev => 
      prev.map(q => ({ ...q, isSelected: false }))
    );
  };

  const getFilteredQuestions = () => {
    return availableQuestions.filter(question => {
      const matchesSearch = searchTerm === '' || 
        (question.content || question.text || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (question.subject || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesSubject = subjectFilter === '' || question.subject === subjectFilter;
      
      return matchesSearch && matchesSubject;
    });
  };

  const uniqueSubjects = [...new Set(availableQuestions.map(q => q.subject).filter(Boolean))];
  const filteredQuestions = getFilteredQuestions();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black uppercase text-shadow-brutalist mb-4">
            <Calendar className="inline mr-2" size={40} />
            BUAT KUIS
          </h1>
          <p className="text-lg font-bold">
            Buat kuis baru untuk siswa Anda
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information */}
          <Card title="Informasi Kuis">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Input
                  {...register('title', {
                    required: 'Judul kuis wajib diisi',
                    minLength: { value: 3, message: 'Judul minimal 3 karakter' },
                  })}
                  label="Judul Kuis"
                  placeholder="Masukkan judul kuis..."
                  error={errors.title?.message}
                />
              </div>

              <Input
                {...register('subject', {
                  required: 'Mata pelajaran wajib diisi',
                })}
                label="Mata Pelajaran"
                placeholder="cth. Matematika, Fisika, Kimia"
                error={errors.subject?.message}
              />

              <div>
                <label className="block text-sm font-extrabold uppercase text-brutalist-black mb-2">
                  Kelas
                </label>
                <select
                  {...register('grade', { required: 'Kelas wajib dipilih' })}
                  className="w-full p-3 border-2 border-brutalist-black rounded-lg bg-white font-bold focus:outline-none focus:ring-2 focus:ring-neon-cyan"
                >
                  <option value="">Pilih Kelas</option>
                  <option value="SMA Kelas 1">SMA Kelas 1</option>
                  <option value="SMA Kelas 2">SMA Kelas 2</option>
                  <option value="SMA Kelas 3">SMA Kelas 3</option>
                </select>
                {errors.grade && (
                  <p className="mt-2 text-sm text-red-600 font-bold">{errors.grade.message}</p>
                )}
              </div>

              <Input
                {...register('chapter', {
                  required: 'Bab wajib diisi',
                })}
                label="Bab"
                placeholder="cth. Aljabar, Geometri, Trigonometri"
                error={errors.chapter?.message}
              />

              <div className="relative">
                <Input
                  {...register('duration', {
                    required: 'Durasi wajib diisi',
                    min: { value: 1, message: 'Durasi minimal 1 menit' },
                    max: { value: 300, message: 'Durasi tidak boleh lebih dari 300 menit' },
                  })}
                  type="number"
                  label="Durasi (menit)"
                  placeholder="60"
                  error={errors.duration?.message}
                />
                <Clock className="absolute right-3 top-9 text-gray-400" size={20} />
              </div>

              <Input
                {...register('startDate', {
                  required: 'Tanggal mulai wajib diisi',
                })}
                type="datetime-local"
                label="Tanggal Mulai"
                error={errors.startDate?.message}
              />

              <Input
                {...register('endDate', {
                  required: 'Tanggal selesai wajib diisi',
                })}
                type="datetime-local"
                label="Tanggal Selesai"
                error={errors.endDate?.message}
              />

              <div className="md:col-span-2">
                <label className="label-brutalist">Deskripsi (Opsional)</label>
                <div className="relative">
                  <textarea
                    {...register('description')}
                    className="input-brutalist min-h-[60px] max-h-[80px] resize-none leading-snug w-full"
                    placeholder="Deskripsikan apa yang dicakup kuis ini, tujuan pembelajaran, atau instruksi khusus untuk siswa..."
                    rows={2}
                    style={{ 
                      width: '100%',
                      minHeight: '60px',
                      maxHeight: '80px'
                    }}
                  />
                  <div className="absolute bottom-1.5 right-3 text-xs font-bold text-gray-400 pointer-events-none">
                    📝
                  </div>
                </div>
                <div className="mt-3 p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded-r">
                  <div className="flex items-start">
                    <div className="text-yellow-400 mr-2">💡</div>
                    <div>
                      <div className="text-sm font-bold text-yellow-800 uppercase">Tips Pro</div>
                      <div className="text-xs font-medium text-yellow-700 mt-1">
                        Deskripsi yang baik membantu siswa memahami tujuan kuis dan mempersiapkan diri dengan lebih baik. Buatlah singkat dan informatif.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Question Selection */}
          <Card title={`Pilih Soal (${selectedQuestions.length} dipilih)`}>
            {isLoadingQuestions ? (
              <div className="text-center py-8">
                <div className="loading-brutalist mx-auto mb-4"></div>
                <p className="font-black uppercase">Memuat Soal...</p>
              </div>
            ) : (
              <>
                {/* Question Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <Input
                    type="text"
                    label="Cari Soal"
                    placeholder="Cari berdasarkan teks atau topik..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  
                  <div>
                    <label className="label-brutalist">Filter berdasarkan Mata Pelajaran</label>
                    <div className="relative">
                      <select
                        value={subjectFilter}
                        onChange={(e) => setSubjectFilter(e.target.value)}
                        className="input-brutalist appearance-none cursor-pointer bg-white pr-10"
                      >
                        <option value="" className="text-gray-500">Semua Mata Pelajaran</option>
                        {uniqueSubjects.map(subject => (
                          <option key={subject} value={subject} className="font-bold">{subject}</option>
                        ))}
                      </select>
                      {/* Custom dropdown arrow */}
                      <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                        <svg className="w-5 h-5 text-brutalist-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path>
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-end space-x-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={selectAllQuestions}
                      className="flex-1"
                    >
                      PILIH SEMUA
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={deselectAllQuestions}
                      className="flex-1"
                    >
                      BERSIHKAN SEMUA
                    </Button>
                  </div>
                </div>

                {/* Questions List */}
                {filteredQuestions.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="mx-auto mb-4 text-gray-400" size={64} />
                    <h3 className="text-2xl font-black uppercase mb-2">Tidak Ada Soal Tersedia</h3>
                    <p className="font-bold mb-6">
                      {availableQuestions.length === 0 
                        ? "Anda belum memiliki soal yang disetujui." 
                        : "Tidak ada soal yang sesuai dengan filter saat ini."
                      }
                    </p>
                    {availableQuestions.length === 0 && (
                      <Button variant="primary" onClick={() => navigate('/teacher/generate-questions')}>
                        <Plus className="mr-2" size={20} />
                        BUAT SOAL
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {filteredQuestions.map((question) => (
                      <div
                        key={question.id || question._id}
                        className={`p-4 border-4 border-brutalist-black cursor-pointer transition-all ${
                          selectedQuestions.includes(question.id || question._id)
                            ? 'bg-neon-green shadow-brutalist'
                            : 'bg-brutalist-white hover:bg-gray-50'
                        }`}
                        onClick={() => toggleQuestionSelection(question.id || question._id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center mb-2">
                              <input
                                type="checkbox"
                                checked={selectedQuestions.includes(question.id || question._id)}
                                onChange={() => toggleQuestionSelection(question.id || question._id)}
                                className="w-5 h-5 border-2 border-brutalist-black mr-3"
                              />
                              <span className={`px-2 py-1 text-xs font-black uppercase border border-brutalist-black ${
                                question.difficulty === 'easy' ? 'bg-neon-green' :
                                question.difficulty === 'medium' ? 'bg-neon-yellow' :
                                'bg-neon-pink text-brutalist-white'
                              }`}>
                                {question.difficulty}
                              </span>
                              <span className="ml-2 px-2 py-1 text-xs font-black uppercase bg-neon-blue text-brutalist-white border border-brutalist-black">
                                {question.subject || 'Tanpa Mata Pelajaran'} • {question.grade || 'Tanpa Kelas'} • {question.chapter || 'Tanpa Bab'}
                              </span>
                            </div>
                            
                            <h4 className="font-black text-lg mb-2">{question.content || question.text}</h4>
                            
                            <div className="grid grid-cols-2 gap-2 mb-2">
                              {question.options.map((option, index) => {
                                const optionText = typeof option === 'object' ? option.text : option;
                                const isCorrect = typeof option === 'object' ? option.isCorrect : index === question.correctAnswer;
                                
                                return (
                                  <div
                                    key={index}
                                    className={`p-2 text-sm font-bold border-2 border-brutalist-black ${
                                      isCorrect
                                        ? 'bg-neon-green'
                                        : 'bg-gray-100'
                                    }`}
                                  >
                                    {String.fromCharCode(65 + index)}. {optionText}
                                  </div>
                                );
                              })}
                            </div>
                            
                            <p className="text-sm font-bold text-gray-600">
                              {question.subject} • {question.grade} • {question.chapter}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/teacher/quiz-management')}
            >
              BATAL
            </Button>
            
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              disabled={selectedQuestions.length === 0}
            >
              <Save className="mr-2" size={20} />
              {isLoading ? 'MEMBUAT KUIS...' : 'BUAT KUIS'}
            </Button>
          </div>
        </form>
      </div>

      {/* Quiz Preview Modal */}
      {showPreviewModal && createdQuiz && (
        <Modal
          isOpen={showPreviewModal}
          onClose={handleClosePreview}
          title="Kuis Berhasil Dibuat!"
        >
          <div className="space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Quiz Header */}
            <div className="text-center pb-4 border-b-4 border-neon-cyan">
              <div className="flex items-center justify-center mb-3">
                <BookOpen className="mr-2 text-neon-cyan" size={32} />
                <h2 className="text-2xl font-black uppercase text-shadow-brutalist">
                  PRATINJAU KUIS
                </h2>
              </div>
              <p className="text-lg font-bold text-gray-600">
                Kuis Anda telah dibuat dan siap untuk siswa!
              </p>
            </div>

            {/* Access Code - Prominent Display */}
            <div className="bg-gradient-to-r from-neon-cyan to-neon-purple p-6 border-4 border-brutalist-black shadow-brutalist text-center">
              <h3 className="text-xl font-black uppercase text-brutalist-white mb-2">
                🔑 KODE AKSES KUIS
              </h3>
              <div className="bg-brutalist-white p-4 border-2 border-brutalist-black shadow-brutalist mb-4">
                <div className="text-4xl font-black uppercase tracking-widest text-brutalist-black mb-2">
                  {createdQuiz.accessCode || 'MEMUAT...'}
                </div>
                <p className="text-sm font-bold text-gray-600">
                  Bagikan kode ini kepada siswa untuk bergabung dalam kuis
                </p>
              </div>
              <Button
                onClick={copyAccessCode}
                variant="secondary"
                size="sm"
                className="bg-brutalist-white text-brutalist-black hover:bg-neon-yellow font-black"
              >
                {copiedAccessCode ? (
                  <>
                    <Check className="mr-2" size={16} />
                    DISALIN!
                  </>
                ) : (
                  <>
                    <Copy className="mr-2" size={16} />
                    SALIN KODE
                  </>
                )}
              </Button>
            </div>

            {/* Quiz Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 border-2 border-gray-200 rounded-lg">
                <h3 className="font-bold text-lg mb-2 text-neon-purple">
                  📚 Informasi Kuis
                </h3>
                <div className="space-y-2">
                  <p><strong>Judul:</strong> {createdQuiz.title}</p>
                  <p><strong>Topik:</strong> {createdQuiz.topic}</p>
                  <p><strong>Durasi:</strong> {createdQuiz.duration} menit</p>
                  {createdQuiz.description && (
                    <p><strong>Deskripsi:</strong> {createdQuiz.description}</p>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 p-4 border-2 border-gray-200 rounded-lg">
                <h3 className="font-bold text-lg mb-2 text-neon-cyan">
                  📅 Jadwal
                </h3>
                <div className="space-y-2">
                  <p><strong>Tanggal Mulai:</strong> {new Date(createdQuiz.startDate).toLocaleDateString()}</p>
                  <p><strong>Tanggal Selesai:</strong> {new Date(createdQuiz.endDate).toLocaleDateString()}</p>
                  <p><strong>Total Soal:</strong> {createdQuiz.questions?.length || selectedQuestions.length}</p>
                </div>
              </div>
            </div>

            {/* Selected Questions Summary */}
            <div className="bg-neon-purple bg-opacity-10 p-4 border-2 border-neon-purple rounded-lg">
              <h3 className="font-bold text-lg mb-3 text-neon-purple flex items-center">
                <Users className="mr-2" size={20} />
                Soal yang Disertakan
              </h3>
              <div className="max-h-40 overflow-y-auto space-y-2">
                {availableQuestions
                  .filter(q => selectedQuestions.includes(q.id || q._id))
                  .map((question, index) => (
                    <div key={question.id || question._id} className="text-sm p-2 bg-white rounded border">
                      <span className="font-bold text-neon-purple">Q{index + 1}:</span> {
                        (question.content || question.text || '').length > 100 
                          ? `${(question.content || question.text || '').substring(0, 100)}...` 
                          : (question.content || question.text || '')
                      }
                    </div>
                  ))
                }
              </div>
            </div>

            {/* Pro Tip */}
            <div className="bg-neon-cyan bg-opacity-10 p-4 border-2 border-neon-cyan rounded-lg">
              <h3 className="font-bold text-neon-cyan mb-2">💡 Tips Pro</h3>
              <p className="text-sm">
                <strong>Bagikan kode akses di atas kepada siswa Anda</strong> - mereka membutuhkannya untuk bergabung dalam kuis. Anda juga dapat menemukan kuis ini di dashboard Manajemen Kuis di mana siswa akan dapat mengikutinya selama periode waktu yang telah dijadwalkan.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t-2 border-gray-200">
              <Button
                variant="primary"
                onClick={handleClosePreview}
                className="flex-1 sm:flex-none"
              >
                <ExternalLink className="mr-2" size={16} />
                KE MANAJEMEN KUIS
              </Button>
              
              <Button
                variant="secondary"
                onClick={() => setShowPreviewModal(false)}
                className="flex-1 sm:flex-none"
              >
                <Eye className="mr-2" size={16} />
                TUTUP PRATINJAU
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CreateQuiz;
