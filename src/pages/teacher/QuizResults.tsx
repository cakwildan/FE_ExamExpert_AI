import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import { 
  Download, 
  Eye, 
  BarChart3, 
  Users, 
  Trophy,
  ArrowLeft,
  FileText
} from 'lucide-react';
import { api, endpoints } from '../../utils/api';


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
}

interface QuizStatistics {
  totalParticipants: number;
  completedParticipants: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
}

interface QuizData {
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

interface QuizResultsData {
  quiz: QuizData;
  statistics: QuizStatistics;
  results: StudentResult[];
}

const QuizResults: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<QuizResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState<StudentResult | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (id) {
      loadQuizData();
    }
  }, [id]);

  const loadQuizData = async () => {
    try {
      setLoading(true);
      const response = await api.get<QuizResultsData>(endpoints.teachers.quizResults(id!));
      
      if (response.success && response.data) {
        setData(response.data);
      }
    } catch (error) {
      console.error('Error loading quiz data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportResults = async () => {
    if (!id || !data) return;
    
    try {
      setExporting(true);
      
      // Create CSV content
      const csvContent = [
        ['Nama Siswa', 'Email', 'Skor (%)', 'Jawaban Benar', 'Total Soal', 'Selesai Pada', 'Waktu (menit)'],
        ...data.results.map(result => [
          result.studentName,
          result.studentEmail,
          result.score.toString(),
          result.correctAnswers.toString(),
          result.totalQuestions.toString(),
          new Date(result.completedAt).toLocaleDateString(),
          result.timeSpent?.toString() || 'N/A'
        ])
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `quiz-results-${data.quiz.title || id}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting results:', error);
    } finally {
      setExporting(false);
    }
  };

  const handleViewDetail = (result: StudentResult) => {
    setSelectedResult(result);
    setShowDetailModal(true);
  };

  const resultColumns = [
    {
      key: 'studentName',
      header: 'Nama Siswa',
      render: (result: StudentResult) => (
        <div className="font-semibold text-brutalist-black">
          {result.studentName || 'Unknown Student'}
        </div>
      )
    },
    {
      key: 'score',
      header: 'Score',
      render: (result: StudentResult) => (
        <div className={`font-bold text-lg ${
          result.score >= 80 ? 'text-green-600' :
          result.score >= 60 ? 'text-yellow-600' : 'text-red-600'
        }`}>
          {result.score}%
        </div>
      )
    },
    {
      key: 'completedAt',
      header: 'Dikumpulkan Pada',
      render: (result: StudentResult) => (
        <div className="text-sm text-gray-600">
          {new Date(result.completedAt).toLocaleString()}
        </div>
      )
    },
    {
      key: 'timeSpent',
      header: 'Time Taken',
      render: (result: StudentResult) => (
        <div className="text-sm">
          {result.timeSpent ? `${result.timeSpent} min` : 'N/A'}
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (result: StudentResult) => (
        <Button
          onClick={() => handleViewDetail(result)}
          variant="secondary"
          size="sm"
          className="text-xs"
        >
          <Eye className="w-4 h-4 mr-1" />
          Lihat Detail
        </Button>
      )
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl font-black text-brutalist-black">Loading quiz results...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <div className="text-xl font-black text-brutalist-black mb-4">Kuis tidak ditemukan</div>
        <Button onClick={() => navigate('/teacher/quizzes')}>
          Kembali ke Kuis Saya
        </Button>
      </div>
    );
  }

  const { quiz, results } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => navigate('/teacher/quizzes')}
            variant="secondary"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Kuis
          </Button>
          <div>
            <h1 className="text-3xl font-black text-brutalist-black uppercase">
              Quiz Results
            </h1>
            <p className="text-lg font-bold text-gray-600">{quiz.title}</p>
          </div>
        </div>
        
        <Button
          onClick={handleExportResults}
          disabled={exporting || results.length === 0}
          className="bg-neon-green hover:bg-green-400"
        >
          <Download className="w-4 h-4 mr-2" />
          {exporting ? 'Mengekspor...' : 'Ekspor Hasil'}
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-neon-blue border-brutalist-black">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-brutalist-black uppercase">Total Participants</p>
                <p className="text-3xl font-black text-brutalist-black">{data.statistics.totalParticipants}</p>
              </div>
              <Users className="w-8 h-8 text-brutalist-black" />
            </div>
          </div>
        </Card>

        <Card className="bg-neon-yellow border-brutalist-black">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-brutalist-black uppercase">Completed</p>
                <p className="text-3xl font-black text-brutalist-black">{results.length}</p>
              </div>
              <Trophy className="w-8 h-8 text-brutalist-black" />
            </div>
          </div>
        </Card>

        <Card className="bg-neon-pink border-brutalist-black">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-brutalist-black uppercase">Average Score</p>
                <p className="text-3xl font-black text-brutalist-black">{data.statistics.averageScore.toFixed(1)}%</p>
              </div>
              <BarChart3 className="w-8 h-8 text-brutalist-black" />
            </div>
          </div>
        </Card>

        <Card className="bg-neon-green border-brutalist-black">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-brutalist-black uppercase">Pass Rate</p>
                <p className="text-3xl font-black text-brutalist-black">{data.statistics.passRate.toFixed(1)}%</p>
              </div>
              <Trophy className="w-8 h-8 text-brutalist-black" />
            </div>
          </div>
        </Card>
      </div>

      {/* Quiz Information */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-black text-brutalist-black uppercase mb-4">Quiz Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-bold text-gray-600 uppercase">Duration</p>
              <p className="text-lg font-black text-brutalist-black">{quiz?.duration || 0} minutes</p>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600 uppercase">Questions</p>
              <p className="text-lg font-black text-brutalist-black">{quiz.totalQuestions}</p>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600 uppercase">Status</p>
              <p className="text-lg font-black text-brutalist-black capitalize">Active</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Results Table */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-black text-brutalist-black uppercase mb-4">
            Student Results ({results.length})
          </h2>
          
          {results.length > 0 ? (
            <Table 
              data={results} 
              columns={resultColumns}
              className="w-full"
            />
          ) : (
            <div className="text-center py-8">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-bold text-gray-600">No results yet</p>
              <p className="text-sm text-gray-500">Students haven't completed this quiz yet.</p>
            </div>
          )}
        </div>
      </Card>

      {/* Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Quiz Result Details"
      >
        {selectedResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase">Student</p>
                <p className="text-lg font-black text-brutalist-black">
                  {selectedResult.studentName || 'Unknown Student'}
                </p>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase">Final Score</p>
                <p className={`text-2xl font-black ${
                  selectedResult.score >= 80 ? 'text-green-600' :
                  selectedResult.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {selectedResult.score}%
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase">Time Spent</p>
                <p className="text-lg font-black text-brutalist-black">
                  {selectedResult.timeSpent ? 
                    `${Math.floor(selectedResult.timeSpent / 60)}m ${selectedResult.timeSpent % 60}s` : 
                    'N/A'
                  }
                </p>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase">Dikumpulkan Pada</p>
                <p className="text-lg font-black text-brutalist-black">
                  {new Date(selectedResult.completedAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 rounded p-4">
              <p className="text-sm">
                Score: {selectedResult.correctAnswers} / {selectedResult.totalQuestions} correct
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default QuizResults;
