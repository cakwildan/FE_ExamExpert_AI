import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import QuizTimer from '../../components/QuizTimer';
import { api, endpoints } from '../../utils/api';
import sweetAlert from '../../utils/sweetAlert';
import type { Quiz, Question, QuizAnswer } from '../../types';

interface QuizState {
  quiz: Quiz | null;
  questions: Question[];
  answers: Record<string, any>;
  currentQuestionIndex: number;
  startTime: string | null;
  isSubmitted: boolean;
  showSubmitModal: boolean;
}

const TakeQuiz: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  
  const [state, setState] = useState<QuizState>({
    quiz: null,
    questions: [],
    answers: {},
    currentQuestionIndex: 0,
    startTime: null,
    isSubmitted: false,
    showSubmitModal: false,
  });
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch quiz data
  useEffect(() => {
    if (quizId) {
      fetchQuiz();
    }
  }, [quizId]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const response = await api.get<Quiz>(endpoints.students.getQuiz(quizId!));
      
      if (response.success && response.data) {
        const quiz = response.data;
        
        // Ensure questions are properly populated objects, not just IDs
        let questions: Question[] = [];
        
        if (Array.isArray(quiz.questions) && quiz.questions.length > 0) {
          // Check if questions are populated objects or just IDs
          if (typeof quiz.questions[0] === 'object' && quiz.questions[0] !== null && 'content' in quiz.questions[0]) {
            questions = quiz.questions as Question[];
          } else {
            // Questions are still IDs - this shouldn't happen with the fixed backend
            console.warn('Questions are not populated, received IDs:', quiz.questions);
            sweetAlert.toast.error('Pertanyaan kuis tidak dimuat dengan benar. Silakan hubungi guru Anda.');
            navigate('/student/dashboard');
            return;
          }
        }

        if (questions.length === 0) {
          sweetAlert.toast.error('Kuis ini tidak memiliki pertanyaan yang tersedia.');
          navigate('/student/dashboard');
          return;
        }

        setState(prev => ({
          ...prev,
          quiz,
          questions,
        }));

        // Start the quiz and get the official start time
        const quizIdToUse = quiz._id || quiz.id;
        if (quizIdToUse) {
          startQuizTimer(quizIdToUse);
        }
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal memuat kuis');
      console.error('Error fetching quiz:', error);
      navigate('/student/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const startQuizTimer = async (quizId: string) => {
    try {
      const response = await api.post(endpoints.students.startQuiz(quizId));
      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          startTime: response.data.startedAt,
        }));
      }
    } catch (error: any) {
      console.error('Error starting quiz timer:', error);
      // Fallback to current time if start quiz endpoint fails
      setState(prev => ({
        ...prev,
        startTime: new Date().toISOString(),
      }));
    }
  };

  const handleAnswerChange = (questionId: string, answer: any) => {
    setState(prev => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: answer,
      },
    }));
  };

  const handleNextQuestion = () => {
    setState(prev => ({
      ...prev,
      currentQuestionIndex: Math.min(prev.currentQuestionIndex + 1, prev.questions.length - 1),
    }));
  };

  const handlePreviousQuestion = () => {
    setState(prev => ({
      ...prev,
      currentQuestionIndex: Math.max(prev.currentQuestionIndex - 1, 0),
    }));
  };

  const handleQuestionNavigation = (index: number) => {
    setState(prev => ({
      ...prev,
      currentQuestionIndex: index,
    }));
  };

  const handleSubmitQuiz = useCallback(async () => {
    if (submitting) return;

    try {
      setSubmitting(true);
      
      // Prepare answers in the format expected by the API
      const formattedAnswers: QuizAnswer[] = Object.entries(state.answers).map(([questionId, answer]) => ({
        questionId,
        answer,
      }));

      // Calculate time spent based on actual start time
      let timeSpentMinutes = 0;
      if (state.startTime) {
        const startTime = new Date(state.startTime);
        const endTime = new Date();
        const timeSpentSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
        timeSpentMinutes = Math.round(timeSpentSeconds / 60);
      }

      const response = await api.post(endpoints.students.submitAnswers, {
        quizId: quizId!,
        answers: formattedAnswers,
        timeSpent: timeSpentMinutes, // Add timeSpent in minutes
      });

      if (response.success) {
        setState(prev => ({ ...prev, isSubmitted: true, showSubmitModal: false }));
        sweetAlert.toast.success('Kuis berhasil dikirimkan!');
        navigate(`/student/quiz-results/${quizId}`);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal mengirimkan kuis');
      console.error('Error submitting quiz:', error);
    } finally {
      setSubmitting(false);
    }
  }, [state.answers, quizId, navigate, submitting]);

  const handleAutoSubmit = useCallback(() => {
    sweetAlert.toast.info('Waktu habis! Mengirimkan kuis secara otomatis...');
    handleSubmitQuiz();
  }, [handleSubmitQuiz]);

  const getAnsweredCount = () => {
    return Object.keys(state.answers).length;
  };

  const renderQuestion = (question: Question) => {
    const currentAnswer = state.answers[question.id || question._id];

    switch (question.type) {
      case 'multiple_choice':
        return (
          <div className="space-y-3">
            {question.options?.map((option, index) => {
              const optionText = typeof option === 'object' ? option.text : option;
              const optionValue = typeof option === 'object' ? option.text : option;
              
              return (
                <label
                  key={index}
                  className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="radio"
                    name={question.id || question._id}
                    value={optionValue}
                    checked={currentAnswer === optionValue}
                    onChange={(e) => handleAnswerChange(question.id || question._id, e.target.value)}
                    className="text-blue-600"
                  />
                  <span>{optionText}</span>
                </label>
              );
            })}
          </div>
        );

      case 'true_false':
        return (
          <div className="space-y-3">
            {['Benar', 'Salah'].map((option) => (
              <label
                key={option}
                className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="radio"
                  name={question.id || question._id}
                  value={option === 'Benar' ? 'true' : 'false'} // Send lowercase value to backend
                  checked={currentAnswer === (option === 'Benar' ? 'true' : 'false')} // Check against lowercase value
                  onChange={(e) => handleAnswerChange(question.id || question._id, e.target.value)}
                  className="text-blue-600"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        );

      case 'essay':
        return (
          <textarea
            value={currentAnswer || ''}
            onChange={(e) => handleAnswerChange(question.id || question._id, e.target.value)}
            placeholder="Ketik jawaban Anda di sini..."
            className="w-full p-3 border rounded-lg min-h-32 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        );

      default:
        return <div>Tipe pertanyaan tidak didukung</div>;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Memuat kuis...</div>
      </div>
    );
  }

  if (!state.quiz || state.questions.length === 0) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Kuis Tidak Ditemukan</h2>
        <p className="text-gray-600 mb-4">Kuis yang Anda cari tidak ada atau tidak lagi tersedia.</p>
        <Button onClick={() => navigate('/student/dashboard')}>
          Kembali ke Dasbor
        </Button>
      </Card>
    );
  }

  const currentQuestion = state.questions[state.currentQuestionIndex];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Quiz Timer - Fixed position at top right */}
      {state.quiz && state.startTime && (
        <QuizTimer
          duration={state.quiz.duration}
          startTime={state.startTime}
          onTimeUp={handleAutoSubmit}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{state.quiz.title}</h1>
          <p className="text-gray-600">{state.quiz.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Question Navigation */}
        <Card className="p-4 h-fit">
          <h3 className="font-semibold mb-3">Pertanyaan</h3>
          <div className="grid grid-cols-5 lg:grid-cols-3 gap-2">
            {state.questions.map((_, index) => {
              const isAnswered = state.answers[state.questions[index].id || state.questions[index]._id] !== undefined;
              const isCurrent = index === state.currentQuestionIndex;
              
              return (
                <button
                  key={index}
                  onClick={() => handleQuestionNavigation(index)}
                  className={`p-2 text-sm font-medium rounded transition-colors ${
                    isCurrent
                      ? 'bg-blue-600 text-white'
                      : isAnswered
                      ? 'bg-green-100 text-green-800 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-4 text-sm text-gray-600">
            Terjawab: {getAnsweredCount()} / {state.questions.length}
          </div>
        </Card>

        {/* Question Content */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="p-6">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-500">
                  Pertanyaan {state.currentQuestionIndex + 1} dari {state.questions.length}
                </span>
                <span className="text-sm font-medium text-gray-500 capitalize">
                  {currentQuestion.type?.replace('_', ' ')} • {currentQuestion.difficulty}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {currentQuestion.content || currentQuestion.text}
              </h2>
            </div>

            {renderQuestion(currentQuestion)}
          </Card>

          {/* Navigation */}
          <div className="flex justify-between items-center">
            <Button
              variant="secondary"
              onClick={handlePreviousQuestion}
              disabled={state.currentQuestionIndex === 0}
            >
              Sebelumnya
            </Button>

            <div className="flex space-x-3">
              {state.currentQuestionIndex === state.questions.length - 1 ? (
                <Button
                  onClick={() => setState(prev => ({ ...prev, showSubmitModal: true }))}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Kirim Kuis
                </Button>
              ) : (
                <Button onClick={handleNextQuestion}>
                  Selanjutnya
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      <Modal
        isOpen={state.showSubmitModal}
        onClose={() => setState(prev => ({ ...prev, showSubmitModal: false }))}
        title="Kirim Kuis"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Apakah Anda yakin ingin mengirimkan kuis Anda? Anda telah menjawab{' '}
            <strong>{getAnsweredCount()}</strong> dari{' '}
            <strong>{state.questions.length}</strong> pertanyaan.
          </p>
          
          {getAnsweredCount() < state.questions.length && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800 text-sm">
                <strong>Peringatan:</strong> Anda belum menjawab semua pertanyaan. 
                Pertanyaan yang tidak dijawab akan ditandai sebagai salah.
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => setState(prev => ({ ...prev, showSubmitModal: false }))}
            >
              Lanjutkan Kuis
            </Button>
            <Button
              onClick={handleSubmitQuiz}
              disabled={submitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {submitting ? 'Mengirim...' : 'Kirim Kuis'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TakeQuiz;
