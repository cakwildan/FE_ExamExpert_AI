import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Sparkles, BookOpen, RefreshCw, Check, X, Search } from 'lucide-react';
import sweetAlert from '../../utils/sweetAlert';
import { api, endpoints } from '../../utils/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import type { Question } from '../../types';

interface GenerationForm {
  subject: string;
  grade: 'SMA Kelas 1' | 'SMA Kelas 2' | 'SMA Kelas 3';
  chapter: string;
  type: 'multiple_choice' | 'true_false';
  count: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

const GenerateQuestions: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [approvedQuestions, setApprovedQuestions] = useState<Set<string>>(new Set());
  const [rejectedQuestions, setRejectedQuestions] = useState<Set<string>>(new Set());
  const [searchFilter, setSearchFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<GenerationForm>();

  const onSubmit = async (data: GenerationForm) => {
    try {
      setIsGenerating(true);
      
      const response = await api.post<Question[]>(endpoints.questions.generate, data);
      
      if (response.success && response.data) {
        setGeneratedQuestions(response.data);
        setShowResults(true);
        sweetAlert.toast.success(`Berhasil membuat ${response.data.length} soal!`);
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal membuat soal');
    } finally {
      setIsGenerating(false);
    }
  };

  const approveQuestions = async () => {
    try {
      const questionsToApprove = generatedQuestions.filter(q => 
        !approvedQuestions.has(q.id || q._id) && !rejectedQuestions.has(q.id || q._id)
      );
      
      for (const question of questionsToApprove) {
        await api.put(`${endpoints.questions.my}/${question.id || question._id}/approve`);
      }
      
      const allQuestionIds = questionsToApprove.map(q => q.id || q._id);
      setApprovedQuestions(prev => new Set([...prev, ...allQuestionIds]));
      
      sweetAlert.toast.success(`Menyetujui ${questionsToApprove.length} soal!`);
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal menyetujui soal');
    }
  };

  const approveSingleQuestion = async (questionId: string) => {
    try {
      await api.put(`${endpoints.questions.my}/${questionId}/approve`);
      
      setApprovedQuestions(prev => new Set([...prev, questionId]));
      setRejectedQuestions(prev => {
        const newSet = new Set(prev);
        newSet.delete(questionId);
        return newSet;
      });
      
      sweetAlert.toast.success('Soal berhasil disetujui!');
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal menyetujui soal');
    }
  };

  const rejectSingleQuestion = async (questionId: string) => {
    try {
      await api.put(`${endpoints.questions.my}/${questionId}/reject`, {
        reason: 'Soal ditolak oleh guru'
      });
      
      setRejectedQuestions(prev => new Set([...prev, questionId]));
      setApprovedQuestions(prev => {
        const newSet = new Set(prev);
        newSet.delete(questionId);
        return newSet;
      });
      
      sweetAlert.toast.success('Soal berhasil ditolak!');
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal menolak soal');
    }
  };

  const getFilteredQuestions = () => {
    return generatedQuestions.filter(question => {
      const matchesSearch = searchFilter === '' || 
        (question.content || question.text || '').toLowerCase().includes(searchFilter.toLowerCase()) ||
        question.options.some(option => {
          const optionText = typeof option === 'object' ? option.text : option;
          return optionText.toLowerCase().includes(searchFilter.toLowerCase());
        });
      
      const matchesDifficulty = difficultyFilter === '' || question.difficulty === difficultyFilter;
      
      return matchesSearch && matchesDifficulty;
    });
  };

  const regenerateQuestions = async () => {
    setShowResults(false);
    setGeneratedQuestions([]);
    setApprovedQuestions(new Set());
    setRejectedQuestions(new Set());
    reset();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-black uppercase text-brutalist-black text-shadow-brutalist mb-4">
            <Sparkles className="inline mr-2" size={40} />
            GENERATOR SOAL AI
          </h1>
          <p className="text-lg font-bold text-gray-600">
            Buat soal cerdas menggunakan asisten AI kami
          </p>
          <div className="w-24 md:w-32 h-1 bg-gradient-to-r from-neon-cyan to-neon-purple mx-auto mt-4"></div>
        </div>

        {!showResults ? (
          /* Generation Form */
          <Card title="Parameter Pembuatan Soal">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Subject */}
              <div>
                <Input
                  {...register('subject', {
                    required: 'Mata pelajaran wajib diisi',
                    minLength: { value: 3, message: 'Mata pelajaran minimal 3 karakter' },
                  })}
                  label="📚 Mata Pelajaran"
                  placeholder="cth. Matematika, Fisika, Kimia, Biologi"
                  error={errors.subject?.message}
                />
              </div>

              {/* Grade and Chapter */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-extrabold uppercase text-brutalist-black mb-2">
                    🎓 Kelas
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        {...register('grade', { required: 'Kelas wajib dipilih' })}
                        type="radio"
                        value="SMA Kelas 1"
                        className="w-4 h-4 text-neon-cyan border-gray-300 focus:ring-neon-cyan"
                      />
                      <span className="ml-3 font-bold">SMA Kelas 1</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        {...register('grade', { required: 'Kelas wajib dipilih' })}
                        type="radio"
                        value="SMA Kelas 2"
                        className="w-4 h-4 text-neon-cyan border-gray-300 focus:ring-neon-cyan"
                      />
                      <span className="ml-3 font-bold">SMA Kelas 2</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        {...register('grade', { required: 'Kelas wajib dipilih' })}
                        type="radio"
                        value="SMA Kelas 3"
                        className="w-4 h-4 text-neon-cyan border-gray-300 focus:ring-neon-cyan"
                      />
                      <span className="ml-3 font-bold">SMA Kelas 3</span>
                    </label>
                  </div>
                  {errors.grade && (
                    <p className="mt-2 text-sm text-red-600 font-bold">{errors.grade.message}</p>
                  )}
                </div>

                <div>
                  <Input
                    {...register('chapter', {
                      required: 'Bab wajib diisi',
                      minLength: { value: 2, message: 'Bab minimal 2 karakter' },
                    })}
                    label="📖 Bab"
                    placeholder="cth. Aljabar, Geometri, Trigonometri"
                    error={errors.chapter?.message}
                  />
                </div>
              </div>

              {/* Type and Count */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-extrabold uppercase text-brutalist-black mb-2">
                    ❓ Jenis Soal
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        {...register('type', { required: 'Jenis soal wajib dipilih' })}
                        type="radio"
                        value="multiple_choice"
                        className="w-4 h-4 text-neon-cyan border-gray-300 focus:ring-neon-cyan"
                      />
                      <span className="ml-3 font-bold">Pilihan Ganda</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        {...register('type', { required: 'Jenis soal wajib dipilih' })}
                        type="radio"
                        value="true_false"
                        className="w-4 h-4 text-neon-cyan border-gray-300 focus:ring-neon-cyan"
                      />
                      <span className="ml-3 font-bold">Benar/Salah</span>
                    </label>
                  </div>
                  {errors.type && (
                    <p className="mt-2 text-sm text-red-600 font-bold">{errors.type.message}</p>
                  )}
                </div>

                <div>
                  <Input
                    {...register('count', {
                      required: 'Jumlah soal wajib diisi',
                      min: { value: 1, message: 'Harus membuat minimal 1 soal' },
                      max: { value: 20, message: 'Tidak dapat membuat lebih dari 20 soal sekaligus' },
                    })}
                    type="number"
                    label="🔢 Jumlah Soal"
                    placeholder="5"
                    error={errors.count?.message}
                  />
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-extrabold uppercase text-brutalist-black mb-2">
                  🎯 Tingkat Kesulitan
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      {...register('difficulty', { required: 'Tingkat kesulitan wajib dipilih' })}
                      type="radio"
                      value="easy"
                      className="w-4 h-4 text-neon-green border-gray-300 focus:ring-neon-green"
                    />
                    <span className="ml-3 font-bold text-green-700">Mudah</span>
                  </label>
                  <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      {...register('difficulty', { required: 'Tingkat kesulitan wajib dipilih' })}
                      type="radio"
                      value="medium"
                      className="w-4 h-4 text-neon-yellow border-gray-300 focus:ring-neon-yellow"
                    />
                    <span className="ml-3 font-bold text-yellow-700">Sedang</span>
                  </label>
                  <label className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      {...register('difficulty', { required: 'Tingkat kesulitan wajib dipilih' })}
                      type="radio"
                      value="hard"
                      className="w-4 h-4 text-neon-pink border-gray-300 focus:ring-neon-pink"
                    />
                    <span className="ml-3 font-bold text-pink-700">Sulit</span>
                  </label>
                </div>
                {errors.difficulty && (
                  <p className="mt-2 text-sm text-red-600 font-bold">{errors.difficulty.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-center pt-6">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isGenerating}
                  className="w-full md:w-auto px-12 py-4 text-xl font-black transform hover:-translate-y-1 transition-all duration-200"
                >
                  <Sparkles className="mr-3" size={24} />
                  {isGenerating ? (
                    <>
                      <span className="animate-pulse">MEMBUAT SOAL...</span>
                      <div className="ml-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    </>
                  ) : (
                    'BUAT SOAL'
                  )}
                </Button>
              </div>

              {/* Helper Text */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <div className="text-blue-500 mr-2">💡</div>
                  <div>
                    <div className="text-sm font-bold text-blue-800 uppercase">Tips Pro</div>
                    <div className="text-xs font-medium text-blue-700 mt-1">
                      Jadilah spesifik dengan topik untuk kualitas soal yang lebih baik. Misalnya, alih-alih "Matematika," coba "Persamaan Linear" atau "Fotosintesis pada Tumbuhan."
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </Card>
        ) : (
          /* Generated Questions Display */
          <div className="space-y-6">
            <Card title={`Generated Questions (${getFilteredQuestions().length} of ${generatedQuestions.length})`}>
              {/* Filter Controls */}
              <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <h4 className="font-bold uppercase text-sm mb-3 text-gray-700 flex items-center">
                  <Search className="mr-2" size={16} />
                  FILTER QUESTIONS
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-2">Search Text</label>
                    <Input
                      type="text"
                      placeholder="Search in questions or answers..."
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-2">Difficulty Level</label>
                    <select
                      value={difficultyFilter}
                      onChange={(e) => setDifficultyFilter(e.target.value)}
                      className="w-full p-2 border border-gray-300 bg-white text-sm font-medium focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan rounded"
                    >
                      <option value="">All Difficulties</option>
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSearchFilter('');
                        setDifficultyFilter('');
                      }}
                      className="w-full"
                    >
                      CLEAR FILTERS
                    </Button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <p className="font-bold text-gray-700">
                  Review the generated questions and approve them to add to your question bank.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="danger"
                    onClick={regenerateQuestions}
                    size="sm"
                  >
                    <RefreshCw className="mr-2" size={16} />
                    REGENERATE
                  </Button>
                  <Button
                    variant="success"
                    onClick={approveQuestions}
                    size="sm"
                  >
                    <BookOpen className="mr-2" size={16} />
                    APPROVE ALL
                  </Button>
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {getFilteredQuestions().length === 0 ? (
                  <div className="text-center py-8">
                    <p className="font-bold text-gray-500">No questions match your current filters.</p>
                  </div>
                ) : (
                  getFilteredQuestions().map((question) => {
                    const originalIndex = generatedQuestions.findIndex(q => (q.id || q._id) === (question.id || question._id));
                    const isApproved = approvedQuestions.has(question.id || question._id);
                    const isRejected = rejectedQuestions.has(question.id || question._id);

                    return (
                      <Card key={question.id || question._id} className="bg-white shadow-sm border border-gray-200">
                        <div className="space-y-4">
                          {/* Question Header */}
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h3 className="font-bold uppercase text-lg text-gray-800 mb-3 flex items-center">
                                <span className="bg-neon-cyan text-white px-2 py-1 text-sm mr-3 border border-gray-300">
                                  Q{originalIndex + 1}
                                </span>
                                QUESTION {originalIndex + 1}
                              </h3>
                              <div className="text-lg font-medium text-gray-900 leading-relaxed bg-gray-50 p-4 rounded border border-gray-200">
                                {question.content || question.text}
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <span className={`px-3 py-1 text-xs font-bold uppercase border rounded ${
                                question.difficulty === 'easy' ? 'bg-neon-green text-gray-800 border-green-300' :
                                question.difficulty === 'medium' ? 'bg-neon-yellow text-gray-800 border-yellow-300' :
                                'bg-neon-pink text-white border-pink-300'
                              }`}>
                                {question.difficulty}
                              </span>
                              
                              {isApproved && (
                                <span className="px-2 py-1 text-xs font-bold uppercase bg-green-100 text-green-800 border border-green-300 rounded">
                                  ✅ APPROVED
                                </span>
                              )}
                              {isRejected && (
                                <span className="px-2 py-1 text-xs font-bold uppercase bg-red-100 text-red-800 border border-red-300 rounded">
                                  ❌ REJECTED
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Answer Options */}
                          <div className="mt-4">
                            <h4 className="font-bold text-sm text-gray-600 mb-3 uppercase flex items-center">
                              <span className="bg-gray-200 text-gray-700 px-2 py-1 text-xs mr-2 border border-gray-300">
                                OPTIONS
                              </span>
                              Answer Choices:
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {question.options.map((option, optIndex) => {
                                const isOptionObject = typeof option === 'object';
                                const optionText = isOptionObject ? option.text : option;
                                const isCorrect = isOptionObject ? option.isCorrect : optIndex === question.correctAnswer;
                                
                                return (
                                  <div
                                    key={optIndex}
                                    className={`p-3 border rounded font-medium transition-all ${
                                      isCorrect
                                        ? 'bg-green-50 border-green-300 text-green-800 font-bold shadow-sm'
                                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                                    }`}
                                  >
                                    <div className="flex items-center">
                                      <span className={`mr-3 px-2 py-1 text-xs font-bold border rounded ${
                                        isCorrect ? 'bg-green-200 border-green-400 text-green-800' : 'bg-gray-200 border-gray-400 text-gray-600'
                                      }`}>
                                        {String.fromCharCode(65 + optIndex)}
                                      </span>
                                      <span className="flex-1">{optionText}</span>
                                      {isCorrect && <span className="text-green-600 font-bold text-sm">✓ CORRECT</span>}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Explanation */}
                          {question.explanation && (
                            <div className="bg-blue-50 border border-blue-200 rounded p-4">
                              <h4 className="font-bold text-sm text-blue-800 mb-2 uppercase flex items-center">
                                <span className="bg-blue-200 text-blue-800 px-2 py-1 text-xs mr-2 border border-blue-300">
                                  INFO
                                </span>
                                Explanation:
                              </h4>
                              <p className="text-blue-700 leading-relaxed">{question.explanation}</p>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4 border-t border-gray-200">
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => rejectSingleQuestion(question.id || question._id)}
                              disabled={isRejected}
                              className="flex-1 sm:flex-none"
                            >
                              <X className="mr-1" size={16} />
                              {isRejected ? 'REJECTED' : 'REJECT'}
                            </Button>
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => approveSingleQuestion(question.id || question._id)}
                              disabled={isApproved}
                              className="flex-1 sm:flex-none"
                            >
                              <Check className="mr-1" size={16} />
                              {isApproved ? 'APPROVED' : 'APPROVE'}
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default GenerateQuestions;
