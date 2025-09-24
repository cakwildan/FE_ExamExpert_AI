import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { ArrowLeft, Save, Trash2, Plus } from 'lucide-react';
import { api } from '../../utils/api';
import type { Quiz, Question } from '../../types';

const EditQuiz: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    topic: '',
    duration: 30,
    allowMultipleAttempts: false,
    showResults: true,
    startTime: '',
    endTime: ''
  });

  useEffect(() => {
    if (id) {
      loadQuizData();
      loadAvailableQuestions();
    }
  }, [id]);

  const loadQuizData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/quizzes/${id}`);
      const quizData = response.data.data;
      
      setQuiz(quizData);
      setFormData({
        title: quizData.title || '',
        description: quizData.description || '',
        subject: quizData.subject || '',
        topic: quizData.topic || '',
        duration: quizData.duration || 30,
        allowMultipleAttempts: quizData.allowMultipleAttempts || false,
        showResults: quizData.showResults || true,
        startTime: quizData.startTime ? new Date(quizData.startTime).toISOString().slice(0, 16) : '',
        endTime: quizData.endTime ? new Date(quizData.endTime).toISOString().slice(0, 16) : ''
      });

      // Load quiz questions if they are Question objects
      if (Array.isArray(quizData.questions) && quizData.questions.length > 0) {
        if (typeof quizData.questions[0] === 'object') {
          setQuestions(quizData.questions);
        } else {
          // Load question details by IDs
          const questionPromises = quizData.questions.map((qId: string) => 
            api.get(`/questions/${qId}`).catch(() => null)
          );
          const questionResponses = await Promise.all(questionPromises);
          const loadedQuestions = questionResponses
            .filter(res => res !== null)
            .map(res => res.data.data);
          setQuestions(loadedQuestions);
        }
      }
    } catch (error) {
      console.error('Error loading quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableQuestions = async () => {
    try {
      const response = await api.get('/questions');
      const approvedQuestions = response.data.data.filter(
        (q: Question) => q.status === 'approved'
      );
      setAllQuestions(approvedQuestions);
    } catch (error) {
      console.error('Error loading questions:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleAddQuestion = (question: Question) => {
    const questionId = question.id || question._id;
    if (!questions.find(q => (q.id || q._id) === questionId)) {
      setQuestions(prev => [...prev, question]);
    }
  };

  const handleRemoveQuestion = (questionId: string) => {
    setQuestions(prev => prev.filter(q => (q.id || q._id) !== questionId));
  };

  const handleSave = async () => {
    if (!id) return;

    try {
      setSaving(true);
      
      const updateData = {
        ...formData,
        questions: questions.map(q => q.id || q._id),
        startTime: formData.startTime ? new Date(formData.startTime).toISOString() : undefined,
        endTime: formData.endTime ? new Date(formData.endTime).toISOString() : undefined
      };

      await api.put(`/quizzes/${id}`, updateData);
      navigate('/teacher/quiz-management');
    } catch (error) {
      console.error('Error updating quiz:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !confirm('Are you sure you want to delete this quiz?')) return;

    try {
      await api.delete(`/quizzes/${id}`);
      navigate('/teacher/quiz-management');
    } catch (error) {
      console.error('Error deleting quiz:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl font-black text-brutalist-black">Memuat kuis...</div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-8">
        <div className="text-xl font-black text-brutalist-black mb-4">Kuis tidak ditemukan</div>
        <Button onClick={() => navigate('/teacher/quiz-management')}>
          Kembali ke Kuis Saya
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => navigate('/teacher/quiz-management')}
            variant="secondary"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Kuis
          </Button>
          <h1 className="text-3xl font-black text-brutalist-black uppercase">
            Edit Kuis
          </h1>
        </div>
        
        <div className="flex space-x-2">
          <Button
            onClick={handleDelete}
            variant="danger"
            className="bg-red-500 hover:bg-red-600"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Hapus Kuis
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-neon-green hover:bg-green-400"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </Button>
        </div>
      </div>

      {/* Quiz Form */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-black text-brutalist-black uppercase mb-4">Detail Kuis</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-brutalist-black uppercase mb-2">
                Judul Kuis
              </label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Masukkan judul kuis"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-brutalist-black uppercase mb-2">
                Durasi (menit)
              </label>
              <Input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                min="1"
                max="300"
                required
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-brutalist-black uppercase mb-2">
                Deskripsi
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-4 border-brutalist-black font-bold text-brutalist-black bg-white focus:bg-neon-yellow focus:outline-none transition-colors"
                rows={3}
                placeholder="Masukkan deskripsi kuis"
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-brutalist-black uppercase mb-2">
                Mata Pelajaran
              </label>
              <Input
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="cth. Matematika"
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-brutalist-black uppercase mb-2">
                Topik
              </label>
              <Input
                name="topic"
                value={formData.topic}
                onChange={handleInputChange}
                placeholder="cth. Aljabar"
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-brutalist-black uppercase mb-2">
                Waktu Mulai
              </label>
              <Input
                type="datetime-local"
                name="startTime"
                value={formData.startTime}
                onChange={handleInputChange}
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-brutalist-black uppercase mb-2">
                Waktu Selesai
              </label>
              <Input
                type="datetime-local"
                name="endTime"
                value={formData.endTime}
                onChange={handleInputChange}
              />
            </div>
            
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="allowMultipleAttempts"
                  checked={formData.allowMultipleAttempts}
                  onChange={handleInputChange}
                  className="mr-3 scale-125"
                />
                <label className="text-sm font-bold text-brutalist-black uppercase">
                  Allow Multiple Attempts
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="showResults"
                  checked={formData.showResults}
                  onChange={handleInputChange}
                  className="mr-3 scale-125"
                />
                <label className="text-sm font-bold text-brutalist-black uppercase">
                  Show Results to Students
                </label>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Questions Section */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-black text-brutalist-black uppercase mb-4">
            Soal Kuis ({questions.length})
          </h2>
          
          {/* Current Questions */}
          {questions.length > 0 && (
            <div className="space-y-3 mb-6">
              {questions.map((question, index) => (
                <div
                  key={question.id || question._id}
                  className="flex items-center justify-between p-4 bg-gray-50 border-2 border-gray-200 rounded"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-sm font-bold text-brutalist-black">#{index + 1}</span>
                      <span className="px-2 py-1 text-xs font-bold bg-neon-yellow text-brutalist-black rounded">
                        {question.type}
                      </span>
                      <span className="px-2 py-1 text-xs font-bold bg-neon-blue text-brutalist-black rounded">
                        {question.difficulty}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-brutalist-black">
                      {question.content || question.text}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleRemoveQuestion(question.id || question._id)}
                    variant="danger"
                    size="sm"
                    className="ml-4"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          
          {/* Add Questions */}
          <div>
            <h3 className="text-lg font-black text-brutalist-black uppercase mb-3">
              Tambah Soal
            </h3>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {allQuestions
                .filter(q => !questions.find(existingQ => (existingQ.id || existingQ._id) === (q.id || q._id)))
                .map(question => (
                  <div
                    key={question.id || question._id}
                    className="flex items-center justify-between p-3 bg-white border-2 border-gray-200 rounded hover:border-neon-yellow transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="px-2 py-1 text-xs font-bold bg-neon-yellow text-brutalist-black rounded">
                          {question.type}
                        </span>
                        <span className="px-2 py-1 text-xs font-bold bg-neon-blue text-brutalist-black rounded">
                          {question.difficulty}
                        </span>
                        <span className="text-xs text-gray-600">{question.subject}</span>
                      </div>
                      <p className="text-sm text-brutalist-black">
                        {question.content || question.text}
                      </p>
                    </div>
                    <Button
                      onClick={() => handleAddQuestion(question)}
                      variant="primary"
                      size="sm"
                      className="ml-4"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default EditQuiz;
