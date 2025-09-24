import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { 
  FileQuestion, 
  BarChart3, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock,
  TrendingUp,
  Users
} from 'lucide-react';
import { api } from '../../utils/api';
import type { Question, QuestionStatistics } from '../../types';

interface DetailedQuestionStats extends QuestionStatistics {
  recentQuestions: Question[];
  popularSubjects: { subject: string; count: number; percentage: number }[];
  topTeachers: { teacherId: string; teacherName: string; questionCount: number }[];
}

const QuestionStatisticsPage: React.FC = () => {
  const [stats, setStats] = useState<DetailedQuestionStats | null>(null);
  const [recentQuestions, setRecentQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [showQuestionModal, setShowQuestionModal] = useState(false);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      const [statsResponse, questionsResponse] = await Promise.all([
        api.get('/admin/statistics'),
        api.get('/questions?limit=10&sort=-createdAt')
      ]);

      // Enhanced statistics with additional data
      const baseStats = statsResponse.data.data;
      const allQuestions = questionsResponse.data.data || [];
      
      // Calculate popular subjects
      const subjectCounts: { [key: string]: number } = {};
      allQuestions.forEach((q: Question) => {
        subjectCounts[q.subject] = (subjectCounts[q.subject] || 0) + 1;
      });
      
      const popularSubjects = Object.entries(subjectCounts)
        .map(([subject, count]) => ({
          subject,
          count,
          percentage: (count / allQuestions.length) * 100
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Calculate top teachers (mock data for now)
      const topTeachers = [
        { teacherId: '1', teacherName: 'Dr. Smith', questionCount: 25 },
        { teacherId: '2', teacherName: 'Prof. Johnson', questionCount: 22 },
        { teacherId: '3', teacherName: 'Ms. Brown', questionCount: 18 },
        { teacherId: '4', teacherName: 'Dr. Wilson', questionCount: 15 },
        { teacherId: '5', teacherName: 'Prof. Davis', questionCount: 12 }
      ];

      setStats({
        ...baseStats,
        recentQuestions: allQuestions.slice(0, 5),
        popularSubjects,
        topTeachers
      });
      
      setRecentQuestions(allQuestions);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewQuestion = (question: Question) => {
    setSelectedQuestion(question);
    setShowQuestionModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'text-green-600';
      case 'pending': return 'text-yellow-600';
      case 'rejected': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const questionColumns = [
    {
      key: 'content',
      header: 'Soal',
      render: (question: Question) => (
        <div className="max-w-md">
          <p className="font-semibold text-sm">{question.content || question.text}</p>
          <div className="flex items-center space-x-2 mt-1">
            <span className="px-2 py-1 text-xs font-bold bg-neon-yellow text-brutalist-black rounded">
              {question.type}
            </span>
            <span className="px-2 py-1 text-xs font-bold bg-neon-blue text-brutalist-black rounded">
              {question.difficulty}
            </span>
          </div>
        </div>
      )
    },
    {
      key: 'subject',
      header: 'Mata Pelajaran',
      render: (question: Question) => (
        <div className="text-sm">
          <div className="font-semibold">{question.subject}</div>
          <div className="text-gray-600">{question.chapter}</div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (question: Question) => (
        <div className={`flex items-center space-x-2 ${getStatusColor(question.status)}`}>
          {getStatusIcon(question.status)}
          <span className="font-semibold capitalize">{question.status}</span>
        </div>
      )
    },
    {
      key: 'createdAt',
      header: 'Dibuat',
      render: (question: Question) => (
        <div className="text-sm text-gray-600">
          {new Date(question.createdAt).toLocaleDateString()}
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (question: Question) => (
        <Button
          onClick={() => handleViewQuestion(question)}
          variant="secondary"
          size="sm"
        >
          <Eye className="w-4 h-4" />
        </Button>
      )
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl font-black text-brutalist-black">Memuat statistik...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-8">
        <div className="text-xl font-black text-brutalist-black">Tidak dapat memuat statistik</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-3xl font-black text-brutalist-black uppercase">
        Statistik Soal
      </h1>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-neon-blue border-brutalist-black">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-brutalist-black uppercase">Total Soal</p>
                <p className="text-3xl font-black text-brutalist-black">{stats.totalQuestions}</p>
              </div>
              <FileQuestion className="w-8 h-8 text-brutalist-black" />
            </div>
          </div>
        </Card>

        <Card className="bg-neon-green border-brutalist-black">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-brutalist-black uppercase">Disetujui</p>
                <p className="text-3xl font-black text-brutalist-black">{stats.approvedQuestions}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-brutalist-black" />
            </div>
          </div>
        </Card>

        <Card className="bg-neon-yellow border-brutalist-black">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-brutalist-black uppercase">Menunggu</p>
                <p className="text-3xl font-black text-brutalist-black">{stats.pendingQuestions}</p>
              </div>
              <Clock className="w-8 h-8 text-brutalist-black" />
            </div>
          </div>
        </Card>

        <Card className="bg-neon-pink border-brutalist-black">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-brutalist-black uppercase">Ditolak</p>
                <p className="text-3xl font-black text-brutalist-black">{stats.rejectedQuestions}</p>
              </div>
              <XCircle className="w-8 h-8 text-brutalist-black" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Subjects */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-black text-brutalist-black uppercase mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Popular Subjects
            </h2>
            <div className="space-y-3">
              {stats.popularSubjects.map((subject, index) => (
                <div key={subject.subject} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg font-black text-brutalist-black">#{index + 1}</span>
                    <span className="font-bold text-brutalist-black">{subject.subject}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold text-gray-600">{subject.count} questions</span>
                    <span className="text-sm font-bold text-neon-pink">
                      {subject.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Top Teachers */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-black text-brutalist-black uppercase mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Top Contributors
            </h2>
            <div className="space-y-3">
              {stats.topTeachers.map((teacher, index) => (
                <div key={teacher.teacherId} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg font-black text-brutalist-black">#{index + 1}</span>
                    <span className="font-bold text-brutalist-black">{teacher.teacherName}</span>
                  </div>
                  <span className="text-sm font-bold text-neon-blue">
                    {teacher.questionCount} questions
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Difficulty Distribution */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-black text-brutalist-black uppercase mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            Questions by Difficulty
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stats.questionsByDifficulty.map((diff) => (
              <div key={diff.difficulty} className="text-center p-4 bg-gray-50 rounded border-2 border-gray-200">
                <div className="text-2xl font-black text-brutalist-black mb-2">{diff.count}</div>
                <div className="text-sm font-bold text-gray-600 uppercase">{diff.difficulty}</div>
                <div className="text-xs text-neon-pink font-bold">
                  {((diff.count / stats.totalQuestions) * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Recent Questions */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-black text-brutalist-black uppercase mb-4">
            Recent Questions
          </h2>
          <Table 
            data={recentQuestions.slice(0, 10)} 
            columns={questionColumns}
            className="w-full"
          />
        </div>
      </Card>

      {/* Question Detail Modal */}
      <Modal
        isOpen={showQuestionModal}
        onClose={() => setShowQuestionModal(false)}
        title="Question Details"
      >
        {selectedQuestion && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-bold text-gray-600 uppercase">Question</p>
              <p className="text-lg font-black text-brutalist-black">
                {selectedQuestion.content || selectedQuestion.text}
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase">Type</p>
                <p className="text-lg font-black text-brutalist-black capitalize">
                  {selectedQuestion.type.replace('_', ' ')}
                </p>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase">Difficulty</p>
                <p className="text-lg font-black text-brutalist-black capitalize">
                  {selectedQuestion.difficulty}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase">Subject</p>
                <p className="text-lg font-black text-brutalist-black">{selectedQuestion.subject}</p>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase">Chapter</p>
                <p className="text-lg font-black text-brutalist-black">{selectedQuestion.chapter}</p>
              </div>
            </div>

            {selectedQuestion.type === 'multiple_choice' && selectedQuestion.options && (
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase mb-2">Options</p>
                <div className="space-y-2">
                  {selectedQuestion.options.map((option, index) => {
                    const optionText = typeof option === 'object' ? option.text : option;
                    const isCorrect = typeof option === 'object' ? option.isCorrect : index === selectedQuestion.correctAnswer;
                    
                    return (
                      <div 
                        key={index}
                        className={`p-2 rounded border ${
                          isCorrect 
                            ? 'bg-green-100 border-green-500 font-bold' 
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        {index + 1}. {optionText}
                        {isCorrect && (
                          <span className="ml-2 text-green-600 font-bold">(Correct)</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedQuestion.explanation && (
              <div>
                <p className="text-sm font-bold text-gray-600 uppercase">Explanation</p>
                <p className="text-sm text-brutalist-black bg-gray-50 p-3 rounded">
                  {selectedQuestion.explanation}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default QuestionStatisticsPage;
