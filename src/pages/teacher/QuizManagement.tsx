import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import { api, endpoints } from '../../utils/api';
import sweetAlert from '../../utils/sweetAlert';
import type { Quiz, User, QuizResult } from '../../types';

interface QuizParticipant {
  user: User;
  result?: QuizResult;
  joinedAt: string;
  submittedAt?: string;
  status: 'joined' | 'in_progress' | 'completed' | 'abandoned' | 'expired' | string;
}

const QuizManagement: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [participants, setParticipants] = useState<QuizParticipant[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAccessCodeModal, setShowAccessCodeModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  useEffect(() => {
    if (quizId) {
      fetchQuizData();
      fetchParticipants();
    }
  }, [quizId]);

  const fetchQuizData = async () => {
    try {
      const response = await api.get<Quiz>(endpoints.quizzes.byId(quizId!));
      if (response.success && response.data) {
        setQuiz(response.data);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Failed to load quiz data');
      console.error('Error fetching quiz:', error);
    }
  };

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      const response = await api.get<QuizParticipant[]>(endpoints.quizzes.participants(quizId!));
      if (response.success && response.data) {
        setParticipants(response.data);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Failed to load participants');
      console.error('Error fetching participants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAccessCode = async () => {
    try {
      setGeneratingCode(true);
      const response = await api.post(endpoints.quizzes.generateCode(quizId!));
      if (response.success && response.data) {
        setQuiz(prev => prev ? { ...prev, accessCode: response.data.accessCode } : null);
        sweetAlert.toast.success('Kode akses baru berhasil dibuat!');
        setShowAccessCodeModal(true);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Gagal membuat kode akses');
      console.error('Error generating access code:', error);
    } finally {
      setGeneratingCode(false);
    }
  };

  const handleDeactivateQuiz = async () => {
    try {
      setDeactivating(true);
      const response = await api.put(endpoints.quizzes.deactivate(quizId!));
      if (response.success) {
        setQuiz(prev => prev ? { ...prev, isActive: false } : null);
        sweetAlert.toast.success('Quiz deactivated successfully');
        setShowDeactivateModal(false);
      }
    } catch (error: any) {
      sweetAlert.toast.error('Failed to deactivate quiz');
      console.error('Error deactivating quiz:', error);
    } finally {
      setDeactivating(false);
    }
  };

  const handleExportResults = async (format: 'csv' | 'pdf') => {
    try {
      const url = `${endpoints.quizzes.export(quizId!)}?format=${format}`;
      await api.download(url, `${quiz?.title || 'quiz'}_results.${format}`);
      sweetAlert.toast.success(`Results exported as ${format.toUpperCase()}`);
    } catch (error: any) {
      sweetAlert.toast.error('Failed to export results');
      console.error('Error exporting results:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'joined':
        return 'bg-blue-100 text-blue-800';
      case 'abandoned':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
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

  const getStatistics = () => {
    const total = participants.length;
    const completed = participants.filter(p => p.status === 'completed').length;
    const inProgress = participants.filter(p => p.status === 'in_progress').length;
    const joined = participants.filter(p => p.status === 'joined').length;
    const abandoned = participants.filter(p => p.status === 'abandoned').length;
    const expired = participants.filter(p => p.status === 'expired').length;
    
    const completedResults = participants
      .filter(p => p.result)
      .map(p => p.result!);
    
    const averageScore = completedResults.length > 0
      ? completedResults.reduce((sum, result) => sum + result.score, 0) / completedResults.length
      : 0;

    return { total, completed, inProgress, joined, abandoned, expired, averageScore };
  };

  const copyAccessCode = () => {
    if (quiz?.accessCode) {
      navigator.clipboard.writeText(quiz.accessCode);
      sweetAlert.toast.success('Access code copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading quiz management...</div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Quiz Not Found</h2>
        <p className="text-gray-600 mb-4">
          Kuis yang Anda cari tidak ada atau Anda tidak memiliki izin untuk melihatnya.
        </p>
        <Link to="/teacher/my-quizzes">
          <Button>Kembali ke Kuis Saya</Button>
        </Link>
      </Card>
    );
  }

  const stats = getStatistics();

  const participantColumns = [
    {
      key: 'user.name',
      header: 'Nama Siswa',
      render: (_: any, participant: QuizParticipant) => (
        <div>
          <div className="font-medium">{participant.user.name}</div>
          <div className="text-sm text-gray-500">{participant.user.email}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (_: any, participant: QuizParticipant) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(participant.status)}`}>
          {participant.status === 'completed' ? 'Completed' : 
           participant.status === 'in_progress' ? 'In Progress' : 
           participant.status === 'joined' ? 'Joined' : 
           participant.status === 'abandoned' ? 'Abandoned' : 
           participant.status === 'expired' ? 'Expired' : 
           participant.status && participant.status.includes('_') ? participant.status.replace(/_/g, ' ') : participant.status}
        </span>
      ),
    },
    {
      key: 'joinedAt',
      header: 'Joined At',
      render: (_: any, participant: QuizParticipant) => formatDate(participant.joinedAt),
    },
    {
      key: 'submittedAt',
      header: 'Dikumpulkan Pada',
      render: (_: any, participant: QuizParticipant) => 
        participant.submittedAt ? formatDate(participant.submittedAt) : '-',
    },
    {
      key: 'score',
      header: 'Score',
      render: (_: any, participant: QuizParticipant) => 
        participant.result ? (
          <span className={`font-bold ${getScoreColor(participant.result.score)}`}>
            {participant.result.score}%
          </span>
        ) : '-',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (_: any, participant: QuizParticipant) => (
        <div className="flex space-x-2">
          {participant.result && (
            <Link to={`/teacher/quiz-result/${quizId}/${participant.user.id || participant.user._id}`}>
              <Button size="sm" variant="secondary">
                Lihat Detail
              </Button>
            </Link>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-6 sm:space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{quiz.title}</h1>
              <p className="text-sm sm:text-base text-gray-600">{quiz.description}</p>
            </div>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
              <Link to={`/teacher/quiz/${quizId}/edit`} className="flex-1 sm:flex-none">
                <Button variant="secondary" className="w-full sm:w-auto">
                  Edit Quiz
                </Button>
              </Link>
              <Button
                onClick={() => setShowAccessCodeModal(true)}
                variant="secondary"
                className="w-full sm:w-auto"
              >
                Lihat Kode Akses
              </Button>
            </div>
          </div>

          {/* Quiz Status */}
          <Card className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 space-y-3 sm:space-y-0">
              <h2 className="text-base sm:text-lg font-semibold">Quiz Status</h2>
              <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium text-center ${
                  quiz.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {quiz.isActive ? 'Active' : 'Inactive'}
                </span>
                {quiz.isActive && (
                  <Button
                    onClick={() => setShowDeactivateModal(true)}
                    variant="secondary"
                    size="sm"
                    className="text-red-600 hover:text-red-700 w-full sm:w-auto"
                  >
                    Deactivate
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-gray-50 p-3 rounded-lg border">
                <span className="text-xs sm:text-sm text-gray-600 block mb-1 font-medium">Chapter:</span>
                <p className="font-semibold text-sm sm:text-base capitalize">{quiz.chapter}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border">
                <span className="text-xs sm:text-sm text-gray-600 block mb-1 font-medium">Duration:</span>
                <p className="font-semibold text-sm sm:text-base">{quiz.duration} minutes</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border">
                <span className="text-xs sm:text-sm text-gray-600 block mb-1 font-medium">Questions:</span>
                <p className="font-semibold text-sm sm:text-base">{Array.isArray(quiz.questions) ? quiz.questions.length : 0}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border">
                <span className="text-xs sm:text-sm text-gray-600 block mb-1 font-medium">Access Code:</span>
                <p className="font-semibold text-sm sm:text-base font-mono text-blue-600 break-all">
                  {quiz.accessCode || 'Belum dibuat'}
                </p>
              </div>
            </div>
          </Card>

          {/* Statistics */}
          <Card className="p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-semibold mb-4">Participation Statistics</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-4">
              <div className="text-center bg-blue-50 p-3 sm:p-4 rounded-lg border">
                <div className="text-xl sm:text-2xl font-bold text-blue-600">{stats.total}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium">Total Participants</div>
              </div>
              <div className="text-center bg-green-50 p-3 sm:p-4 rounded-lg border">
                <div className="text-xl sm:text-2xl font-bold text-green-600">{stats.completed}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium">Completed</div>
              </div>
              <div className="text-center bg-yellow-50 p-3 sm:p-4 rounded-lg border">
                <div className="text-xl sm:text-2xl font-bold text-yellow-600">{stats.inProgress}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium">In Progress</div>
              </div>
              <div className="text-center bg-purple-50 p-3 sm:p-4 rounded-lg border">
                <div className="text-xl sm:text-2xl font-bold text-purple-600">{stats.joined}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium">Joined</div>
              </div>
              <div className="text-center bg-red-50 p-3 sm:p-4 rounded-lg border">
                <div className="text-xl sm:text-2xl font-bold text-red-600">{stats.abandoned}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium">Abandoned</div>
              </div>
              <div className="text-center bg-orange-50 p-3 sm:p-4 rounded-lg border">
                <div className="text-xl sm:text-2xl font-bold text-orange-600">{stats.expired}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium">Expired</div>
              </div>
              <div className="text-center bg-indigo-50 p-3 sm:p-4 rounded-lg border col-span-2 sm:col-span-1">
                <div className="text-xl sm:text-2xl font-bold text-indigo-600">{stats.averageScore.toFixed(1)}%</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium">Average Score</div>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <Card className="p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-semibold mb-4">Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Button
                onClick={handleGenerateAccessCode}
                disabled={generatingCode}
                className="w-full"
              >
                {generatingCode ? 'Membuat...' : 'Buat Kode Akses Baru'}
              </Button>
              <Button
                onClick={() => handleExportResults('csv')}
                variant="secondary"
                className="w-full"
              >
                Export as CSV
              </Button>
              <Button
                onClick={() => handleExportResults('pdf')}
                variant="secondary"
                className="w-full"
              >
                Export as PDF
              </Button>
              <Link to={`/teacher/quiz/${quizId}/results`} className="w-full">
                <Button variant="secondary" className="w-full">
                  View All Results
                </Button>
              </Link>
            </div>
          </Card>

          {/* Participants */}
          <Card className="p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-semibold mb-4">Participants</h2>
            {participants.length === 0 ? (
              <div className="text-center py-6 sm:py-8 text-gray-500">
                <p className="text-sm sm:text-base">No participants yet. Share the access code to invite students.</p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block">
                  <Table
                    data={participants}
                    columns={participantColumns}
                  />
                </div>

                {/* Mobile Card Layout */}
                <div className="md:hidden space-y-3">
                  {participants.map((participant, index) => (
                    <div key={participant.user.id || participant.user._id || index} className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
                      {/* Participant Info */}
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-base">{participant.user.name}</h4>
                          <p className="text-sm text-gray-600">{participant.user.email}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(participant.status)}`}>
                          {participant.status === 'completed' ? 'Completed' : 
                           participant.status === 'in_progress' ? 'In Progress' : 
                           participant.status === 'joined' ? 'Joined' : 
                           participant.status === 'abandoned' ? 'Abandoned' : 
                           participant.status === 'expired' ? 'Expired' : 
                           participant.status && participant.status.includes('_') ? participant.status.replace(/_/g, ' ') : participant.status}
                        </span>
                      </div>

                      {/* Participant Details */}
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500 font-medium">Joined:</span>
                          <p className="font-semibold">{formatDate(participant.joinedAt)}</p>
                        </div>
                        <div>
                          <span className="text-gray-500 font-medium">Submitted:</span>
                          <p className="font-semibold">{participant.submittedAt ? formatDate(participant.submittedAt) : '-'}</p>
                        </div>
                        <div>
                          <span className="text-gray-500 font-medium">Score:</span>
                          <p className={`font-bold ${participant.result ? getScoreColor(participant.result.score) : ''}`}>
                            {participant.result ? `${participant.result.score}%` : '-'}
                          </p>
                        </div>
                        <div className="flex justify-end">
                          {participant.result && (
                            <Link to={`/teacher/quiz-result/${quizId}/${participant.user.id || participant.user._id}`}>
                              <Button size="sm" variant="secondary" className="text-xs">
                                View Details
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>

      {/* Access Code Modal */}
      <Modal
        isOpen={showAccessCodeModal}
        onClose={() => setShowAccessCodeModal(false)}
        title="Quiz Access Code"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Share this access code with students to allow them to join the quiz:
          </p>
          
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold font-mono text-blue-600 mb-2">
              {quiz.accessCode || 'No code generated'}
            </div>
            {quiz.accessCode && (
              <Button
                onClick={copyAccessCode}
                variant="secondary"
                size="sm"
              >
                Copy Code
              </Button>
            )}
          </div>

          {!quiz.accessCode && (
            <div className="text-center">
              <Button
                onClick={handleGenerateAccessCode}
                disabled={generatingCode}
              >
                {generatingCode ? 'Generating...' : 'Generate Access Code'}
              </Button>
            </div>
          )}
        </div>
      </Modal>

      {/* Deactivate Confirmation Modal */}
      <Modal
        isOpen={showDeactivateModal}
        onClose={() => setShowDeactivateModal(false)}
        title="Deactivate Quiz"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to deactivate this quiz? Students will no longer be able to join or complete it.
          </p>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800 text-sm">
              <strong>Warning:</strong> This action cannot be undone. Students currently taking the quiz will be affected.
            </p>
          </div>

          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => setShowDeactivateModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeactivateQuiz}
              disabled={deactivating}
              className="bg-red-600 hover:bg-red-700"
            >
              {deactivating ? 'Deactivating...' : 'Deactivate Quiz'}
            </Button>
          </div>
        </div>        </Modal>
        </div>
      </div>
    </div>
  );
};

export default QuizManagement;
