import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { api, endpoints } from '../../utils/api';
import sweetAlert from '../../utils/sweetAlert';
import type { QuizResult, Quiz, Question } from '../../types';

interface QuizResultsData {
  quiz: Quiz;
  result: QuizResult;
  questions: Question[];
  userAnswers: Record<string, any>;
}

const QuizResults: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const [data, setData] = useState<QuizResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAnswers, setShowAnswers] = useState(false);

  useEffect(() => {
    if (quizId) {
      fetchQuizResults();
    }
  }, [quizId]);

  const fetchQuizResults = async () => {
    try {
      setLoading(true);
      const response = await api.get<QuizResultsData>(endpoints.students.quizResults(quizId!));
      
      if (response.success && response.data) {
        setData(response.data);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal memuat hasil kuis');
      console.error('Error fetching quiz results:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getGradeText = (score: number) => {
    if (score >= 90) return 'Sangat Baik';
    if (score >= 80) return 'Baik';
    if (score >= 70) return 'Memuaskan';
    if (score >= 60) return 'Perlu Perbaikan';
    return 'Tidak Memuaskan';
  };

  const calculateTimeSpent = (result: QuizResult) => {
    // Priority 1: If backend provides timeSpent, use it
    if (result.timeSpent && result.timeSpent > 0) {
      return result.timeSpent; // Don't round here, preserve decimal value
    }
    
    // Priority 2: Try to calculate from completedAt and quiz startTime
    if (result.completedAt && data?.quiz.startTime) {
      const startTime = new Date(data.quiz.startTime);
      const completedTime = new Date(result.completedAt);
      const diffInMinutes = (completedTime.getTime() - startTime.getTime()) / (1000 * 60);
      return diffInMinutes > 0 ? diffInMinutes : null;
    }
    
    // Priority 3: If result has submittedAt, try to estimate
    if (result.submittedAt && data?.quiz.startTime) {
      const startTime = new Date(data.quiz.startTime);
      const submittedTime = new Date(result.submittedAt);
      const diffInMinutes = (submittedTime.getTime() - startTime.getTime()) / (1000 * 60);
      return diffInMinutes > 0 ? diffInMinutes : null;
    }
    
    // If no time data available, return null
    return null;
  };

  const formatDuration = (quiz: Quiz) => {
    // Check multiple possible duration fields
    const duration = quiz.duration || quiz.timeLimit;
    if (duration && duration > 0) {
      return duration;
    }
    return null;
  };

  const formatTimeSpent = (timeSpent: number | null) => {
    if (!timeSpent || timeSpent <= 0) return 'N/A';
    
    if (timeSpent >= 1) {
      // 1 minute or more
      return `${Math.round(timeSpent)} min${Math.round(timeSpent) !== 1 ? 's' : ''}`;
    } else {
      // Less than 1 minute, show in seconds
      const seconds = Math.round(timeSpent * 60);
      return `${seconds} sec${seconds !== 1 ? 's' : ''}`;
    }
  };

  const formatDurationDisplay = (duration: number | null) => {
    if (!duration || duration <= 0) return 'Tidak ada batas waktu';
    return `${duration} min${duration !== 1 ? 's' : ''}`;
  };

  const isAnswerCorrect = (question: Question, userAnswer: any) => {
    if (question.type === 'multiple_choice') {
      // Handle both string array and object array options
      if (question.options.length > 0 && typeof question.options[0] === 'object') {
        const correctOption = (question.options as any[]).find((opt: any) => opt.isCorrect);
        return userAnswer === correctOption?.text;
      } else {
        return userAnswer === question.options[question.correctAnswer as number];
      }
    }
    if (question.type === 'true_false') {
      // Case-insensitive comparison for true/false questions
      return userAnswer && question.correctAnswer && 
             userAnswer.toString().toLowerCase() === question.correctAnswer.toString().toLowerCase();
    }
    // For essay questions, manual grading would be needed
    return false;
  };

  const getCorrectAnswer = (question: Question) => {
    if (question.type === 'multiple_choice') {
      // Handle both string array and object array options
      if (question.options.length > 0 && typeof question.options[0] === 'object') {
        const correctOption = (question.options as any[]).find((opt: any) => opt.isCorrect);
        return correctOption?.text || '';
      } else {
        return question.options[question.correctAnswer as number];
      }
    }
    if (question.type === 'true_false') {
      // Capitalize for display
      const answer = question.correctAnswer ? question.correctAnswer.toString() : '';
      return answer.charAt(0).toUpperCase() + answer.slice(1).toLowerCase();
    }
    return 'Penilaian manual diperlukan';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Memuat hasil...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Hasil Tidak Ditemukan</h2>
        <p className="text-gray-600 mb-4">
          Hasil kuis tidak tersedia atau Anda belum mengerjakan kuis ini.
        </p>
        <Link to="/student/dashboard">
          <Button>Kembali ke Dasbor</Button>
        </Link>
      </Card>
    );
  }

  const { quiz, result, questions, userAnswers } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Hasil Kuis</h1>
        <h2 className="text-xl text-gray-600">{quiz.title}</h2>
      </div>

      {/* Score Card */}
      <Card className={`p-8 text-center border-2 ${getScoreColor(result.score)}`}>
        <div className="space-y-4">
          <div className={`text-6xl font-bold ${getScoreColor(result.score).split(' ')[0]}`}>
            {result.score}%
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-semibold">{getGradeText(result.score)}</h3>
            <p className="text-lg">
              Anda menjawab <strong>{result.correctAnswers}</strong> dari{' '}
              <strong>{result.totalQuestions}</strong> pertanyaan dengan benar
            </p>
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-blue-600">{result.totalQuestions}</div>
          <div className="text-gray-600">Total Pertanyaan</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-green-600">{result.correctAnswers}</div>
          <div className="text-gray-600">Jawaban Benar</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {formatTimeSpent(calculateTimeSpent(result))}
          </div>
          <div className="text-gray-600">Waktu Digunakan</div>
        </Card>
      </div>

      {/* Quiz Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Informasi Kuis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-gray-600">Bab:</span>
            <p className="font-medium capitalize">{quiz.chapter}</p>
          </div>
          <div>
            <span className="text-gray-600">Durasi:</span>
            <p className="font-medium">{formatDurationDisplay(formatDuration(quiz))}</p>
          </div>
          <div>
            <span className="text-gray-600">Selesai Pada:</span>
            <p className="font-medium">
              {result.completedAt 
                ? new Date(result.completedAt).toLocaleString()
                : 'Tidak tersedia'
              }
            </p>
          </div>
        </div>
      </Card>

      {/* Question Review Toggle */}
      <div className="flex justify-center">
        <Button
          variant="secondary"
          onClick={() => setShowAnswers(!showAnswers)}
          className="flex items-center space-x-2"
        >
          <span>{showAnswers ? 'Sembunyikan' : 'Tampilkan'} Ulasan Jawaban</span>
          <svg
            className={`w-4 h-4 transition-transform ${showAnswers ? 'rotate-180' : ''}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </Button>
      </div>

      {/* Question Review */}
      {showAnswers && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Ulasan Pertanyaan</h3>
          {questions.map((question, index) => {
            const userAnswer = userAnswers[question.id || question._id];
            const isCorrect = isAnswerCorrect(question, userAnswer);
            const correctAnswer = getCorrectAnswer(question);

            return (
              <Card key={question.id || question._id} className="p-6">
                <div className="space-y-4">
                  {/* Question Header */}
                  <div className="flex items-start justify-between">
                    <h4 className="text-lg font-medium flex-1">
                      <span className="text-gray-500">Q{index + 1}.</span>{' '}
                      {question.content || question.text}
                    </h4>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                      isCorrect 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {isCorrect ? 'Benar' : 'Salah'}
                    </div>
                  </div>

                  {/* Question Info */}
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="capitalize">{question.type?.replace('_', ' ') || 'Unknown'}</span>
                    <span>•</span>
                    <span className="capitalize">{question.difficulty || 'Not specified'}</span>
                    <span>•</span>
                    <span className="capitalize">{question.chapter || quiz.chapter || 'Not specified'}</span>
                  </div>

                  {/* Answers */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm font-medium text-gray-600">Jawaban Anda:</span>
                        <p className={`font-medium ${
                          isCorrect ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {userAnswer || 'Tidak ada jawaban'}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-600">Jawaban Benar:</span>
                        <p className="font-medium text-green-600">{correctAnswer}</p>
                      </div>
                    </div>

                    {/* Options for multiple choice */}
                    {question.type === 'multiple_choice' && question.options && (
                      <div className="mt-4">
                        <span className="text-sm font-medium text-gray-600">Pilihan:</span>
                        <div className="mt-2 space-y-2">
                          {question.options.map((option, optionIndex) => {
                            const optionText = typeof option === 'object' ? option.text : option;
                            const isUserChoice = userAnswer === optionText;
                            const isCorrectOption = correctAnswer === optionText;
                            
                            return (
                              <div
                                key={optionIndex}
                                className={`p-2 rounded border ${
                                  isCorrectOption
                                    ? 'bg-green-50 border-green-200'
                                    : isUserChoice
                                    ? 'bg-red-50 border-red-200'
                                    : 'bg-gray-50 border-gray-200'
                                }`}
                              >
                                <div className="flex items-center space-x-2">
                                  <span className="font-mono text-sm">
                                    {String.fromCharCode(65 + optionIndex)}.
                                  </span>
                                  <span>{optionText}</span>
                                  {isCorrectOption && (
                                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                  {isUserChoice && !isCorrectOption && (
                                    <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Explanation */}
                    {question.explanation && (
                      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <span className="text-sm font-medium text-blue-800">Penjelasan:</span>
                        <p className="text-sm text-blue-700 mt-1">{question.explanation}</p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-center space-x-4 pt-6">
        <Link to="/student/dashboard">
          <Button variant="secondary">
            Kembali ke Dasbor
          </Button>
        </Link>
        {quiz.allowMultipleAttempts && (
          <Link to={`/student/quiz/${quiz.id || quiz._id}`}>
            <Button>
              Ulangi Kuis
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default QuizResults;
