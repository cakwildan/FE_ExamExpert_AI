import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { api, endpoints } from '../../utils/api';
import sweetAlert from '../../utils/sweetAlert';

interface StudentResult {
  studentId: string;
  studentName: string;
  studentEmail: string;
  joinedAt: string;
  completedAt: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  timeSpent?: number;
  answers: Array<{
    question: string;
    selectedAnswer: string;
    isCorrect: boolean;
  }>;
}

interface QuizStatistics {
  totalParticipants: number;
  completedParticipants: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
}

interface Quiz {
  _id: string;
  id: string;
  title: string;
  description: string;
  topic: string;
  duration: number;
  totalQuestions: number;
  createdAt: string;
  startDate?: string;
  endDate?: string;
}

interface Question {
  _id: string;
  id: string;
  content: string;
  type: string;
  options: any[];
  correctAnswer: any;
  explanation?: string;
}

interface QuizResultsData {
  quiz: Quiz;
  statistics: QuizStatistics;
  results: StudentResult[];
  questions: Question[];
}

interface StudentDetail {
  student: {
    _id: string;
    name: string;
    email: string;
  };
  quiz: {
    _id: string;
    title: string;
    topic: string;
  };
  result: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    timeSpent?: number;
    joinedAt: string;
    completedAt: string;
  };
  answers: Array<{
    question: {
      _id: string;
      content: string;
      type: string;
      options: any[];
      correctAnswer: any;
      explanation?: string;
    };
    studentAnswer: string;
    isCorrect: boolean;
    answered: boolean;
  }>;
}

const TeacherQuizResults: React.FC = () => {
  const { quizId, id } = useParams<{ quizId?: string; id?: string }>();
  const actualQuizId = quizId || id; // Support both parameter names
  const [data, setData] = useState<QuizResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<StudentDetail | null>(null);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [loadingStudent, setLoadingStudent] = useState(false);

  useEffect(() => {
    if (actualQuizId) {
      fetchQuizResults();
    }
  }, [actualQuizId]);

  const fetchQuizResults = async () => {
    try {
      setLoading(true);
      const response = await api.get<QuizResultsData>(endpoints.teachers.quizResults(actualQuizId!));
      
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

  const fetchStudentDetails = async (studentId: string) => {
    try {
      setLoadingStudent(true);
      const response = await api.get<StudentDetail>(
        endpoints.teachers.studentQuizDetails(actualQuizId!, studentId)
      );
      
      if (response.success && response.data) {
        setSelectedStudent(response.data);
        setShowStudentModal(true);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal memuat detail siswa');
      console.error('Error fetching student details:', error);
    } finally {
      setLoadingStudent(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getGradeText = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Baik';
    if (score >= 70) return 'Satisfactory';
    if (score >= 60) return 'Needs Improvement';
    return 'Unsatisfactory';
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

  const exportResults = () => {
    if (!data) return;
    
    const csvContent = [
      ['Nama Siswa', 'Email', 'Skor (%)', 'Jawaban Benar', 'Total Soal', 'Selesai Pada', 'Waktu (menit)'],
      ...data.results.map(result => [
        result.studentName,
        result.studentEmail,
        result.score.toString(),
        result.correctAnswers.toString(),
        result.totalQuestions.toString(),
        formatDate(result.completedAt),
        result.timeSpent?.toString() || 'N/A'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `quiz-results-${data.quiz.title}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading quiz results...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Hasil Tidak Ditemukan</h2>
        <p className="text-gray-600 mb-4">
          Hasil kuis tidak tersedia atau Anda tidak memiliki izin untuk melihatnya.
        </p>
        <Link to="/teacher/quiz-management">
          <Button>Kembali ke Kuis Saya</Button>
        </Link>
      </Card>
    );
  }

  const { quiz, statistics, results } = data;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Results</h1>
          <h2 className="text-xl text-gray-600">{quiz.title}</h2>
          <p className="text-gray-500 mt-1">Topic: {quiz.topic}</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={exportResults}>
            Ekspor CSV
          </Button>
          <Link to="/teacher/quiz-management">
            <Button variant="secondary">
              Kembali ke Kuis Saya
            </Button>
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-blue-600">{statistics.totalParticipants}</div>
          <div className="text-gray-600 text-sm">Total Participants</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-green-600">{statistics.completedParticipants}</div>
          <div className="text-gray-600 text-sm">Completed</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-purple-600">{statistics.averageScore}%</div>
          <div className="text-gray-600 text-sm">Average Score</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-green-600">{statistics.highestScore}%</div>
          <div className="text-gray-600 text-sm">Highest Score</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-red-600">{statistics.lowestScore}%</div>
          <div className="text-gray-600 text-sm">Lowest Score</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-2xl font-bold text-yellow-600">{statistics.passRate}%</div>
          <div className="text-gray-600 text-sm">Pass Rate</div>
        </Card>
      </div>

      {/* Results Table */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Student Results</h3>
        {results.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No students have completed this quiz yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Correct Answers
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Completed At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time Spent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.map((result) => (
                  <tr key={result.studentId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {result.studentName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {result.studentEmail}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`text-2xl font-bold ${getScoreColor(result.score)}`}>
                          {result.score}%
                        </span>
                        <span className="ml-2 text-sm text-gray-500">
                          ({getGradeText(result.score)})
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {result.correctAnswers}/{result.totalQuestions}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(result.completedAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {result.timeSpent ? `${result.timeSpent} min` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => fetchStudentDetails(result.studentId)}
                        disabled={loadingStudent}
                      >
                        Lihat Detail
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Student Detail Modal */}
      <Modal
        isOpen={showStudentModal}
        onClose={() => setShowStudentModal(false)}
        title={`${selectedStudent?.student.name} - Detailed Answers`}
        size="lg"
      >
        {selectedStudent && (
          <div className="space-y-6">
            {/* Student Summary */}
            <Card className="p-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Score:</span>
                  <p className={`font-bold text-lg ${getScoreColor(selectedStudent.result.score)}`}>
                    {selectedStudent.result.score}%
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Correct:</span>
                  <p className="font-medium">
                    {selectedStudent.result.correctAnswers}/{selectedStudent.result.totalQuestions}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Time Spent:</span>
                  <p className="font-medium">
                    {selectedStudent.result.timeSpent ? `${selectedStudent.result.timeSpent} min` : 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Completed:</span>
                  <p className="font-medium">
                    {formatDate(selectedStudent.result.completedAt)}
                  </p>
                </div>
              </div>
            </Card>

            {/* Question by Question Review */}
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {selectedStudent.answers.map((answer, index) => (
                <Card key={answer.question._id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <h4 className="font-medium">
                        Q{index + 1}. {answer.question.content}
                      </h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        answer.isCorrect 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {answer.isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Student Answer:</span>
                        <p className={`font-medium ${
                          answer.isCorrect ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {answer.studentAnswer || 'No answer provided'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Correct Answer:</span>
                        <p className="font-medium text-green-600">
                          {typeof answer.question.correctAnswer === 'object' 
                            ? JSON.stringify(answer.question.correctAnswer)
                            : answer.question.correctAnswer}
                        </p>
                      </div>
                    </div>

                    {answer.question.explanation && (
                      <div className="mt-3 p-3 bg-blue-50 rounded">
                        <span className="text-sm font-medium text-blue-800">Explanation:</span>
                        <p className="text-sm text-blue-700 mt-1">
                          {answer.question.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TeacherQuizResults;
