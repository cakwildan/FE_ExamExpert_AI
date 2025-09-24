import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, FileText, Mail } from 'lucide-react';
import { api, endpoints } from '../../utils/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

interface ApplicationStatus {
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  documents: {
    degree?: string;
    certification?: string;
    reference_letter?: string;
    other?: string[];
  };
}

const TeacherStatus: React.FC = () => {
  const [status, setStatus] = useState<ApplicationStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      setIsLoading(true);
      const response = await api.get(endpoints.teachers.status);
      
      if (response.success && response.data) {
        setStatus(response.data);
      } else {
        setError('Tidak ada aplikasi yang ditemukan');
      }
    } catch (error: any) {
      setError(error.message || 'Gagal memuat status aplikasi');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="text-neon-yellow" size={32} />;
      case 'approved':
        return <CheckCircle className="text-neon-green" size={32} />;
      case 'rejected':
        return <XCircle className="text-neon-pink" size={32} />;
      default:
        return <Clock className="text-gray-400" size={32} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'border-neon-yellow bg-neon-yellow';
      case 'approved':
        return 'border-neon-green bg-neon-green';
      case 'rejected':
        return 'border-neon-pink bg-neon-pink text-brutalist-white';
      default:
        return 'border-gray-400 bg-gray-100';
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Aplikasi Anda sedang ditinjau. Kami akan memberi tahu Anda setelah diproses.';
      case 'approved':
        return 'Selamat! Aplikasi guru Anda telah disetujui. Anda sekarang dapat mengakses fitur guru.';
      case 'rejected':
        return 'Maaf, aplikasi Anda telah ditolak. Anda dapat mengajukan aplikasi baru dengan informasi yang diperbarui.';
      default:
        return 'Status tidak diketahui';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading-brutalist mx-auto mb-4"></div>
          <p className="font-black uppercase">Memuat Status Aplikasi...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-pattern-grid flex items-center justify-center p-4">
        <Card variant="accent" className="max-w-md mx-auto text-center">
          <FileText className="mx-auto mb-4" size={48} />
          <h1 className="text-2xl font-black uppercase mb-4">Tidak Ditemukan Aplikasi</h1>
          <p className="font-bold mb-6">
            Anda belum mengajukan aplikasi guru.
          </p>
          <Link to="/teacher/register">
            <Button variant="primary" size="lg">
              DAFTAR SEKARANG
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brutalist-gray py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black uppercase text-shadow-brutalist mb-4">
              STATUS APLIKASI
            </h1>
            <p className="text-lg font-bold">
              Lacak kemajuan aplikasi guru Anda
            </p>
          </div>

          {/* Status Card */}
          <Card title="Application Status" className="mb-8">
            <div className="text-center">
              <div className="mb-6">
                {getStatusIcon(status?.status || '')}
              </div>
              
              <div className={`inline-block px-8 py-4 border-4 ${getStatusColor(status?.status || '')} font-black uppercase text-2xl mb-6`}>
                {status?.status}
              </div>
              
              <p className="text-lg font-bold mb-6">
                {getStatusMessage(status?.status || '')}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div className="p-4 bg-gray-100 border-2 border-brutalist-black">
                  <h3 className="font-black uppercase mb-2">Submitted</h3>
                  <p className="font-bold">
                    {status?.submittedAt ? new Date(status.submittedAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>

                {status?.reviewedAt && (
                  <div className="p-4 bg-gray-100 border-2 border-brutalist-black">
                    <h3 className="font-black uppercase mb-2">Reviewed</h3>
                    <p className="font-bold">
                      {new Date(status.reviewedAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Documents Section */}
          {status?.documents && (
            <Card title="Submitted Documents">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {status.documents.degree && (
                  <div className="flex items-center p-3 bg-neon-green border-2 border-brutalist-black">
                    <FileText className="mr-3" size={20} />
                    <span className="font-black uppercase">Degree Certificate</span>
                    <CheckCircle className="ml-auto text-brutalist-black" size={20} />
                  </div>
                )}

                {status.documents.certification && (
                  <div className="flex items-center p-3 bg-neon-green border-2 border-brutalist-black">
                    <FileText className="mr-3" size={20} />
                    <span className="font-black uppercase">Teaching Certification</span>
                    <CheckCircle className="ml-auto text-brutalist-black" size={20} />
                  </div>
                )}

                {status.documents.reference_letter && (
                  <div className="flex items-center p-3 bg-neon-green border-2 border-brutalist-black">
                    <FileText className="mr-3" size={20} />
                    <span className="font-black uppercase">Reference Letter</span>
                    <CheckCircle className="ml-auto text-brutalist-black" size={20} />
                  </div>
                )}

                {status.documents.other && status.documents.other.length > 0 && (
                  <div className="flex items-center p-3 bg-neon-green border-2 border-brutalist-black">
                    <FileText className="mr-3" size={20} />
                    <span className="font-black uppercase">Other Documents ({status.documents.other.length})</span>
                    <CheckCircle className="ml-auto text-brutalist-black" size={20} />
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="text-center mt-8 space-y-4">
            {status?.status === 'pending' && (
              <Card variant="accent">
                <div className="text-center">
                  <Mail className="mx-auto mb-3" size={32} />
                  <h3 className="font-black uppercase mb-2">Next Steps</h3>
                  <p className="font-bold mb-4">
                    Our admin team will review your application. You will receive an email notification once the review is complete.
                  </p>
                  <p className="text-sm font-bold">
                    Typical review time: 2-5 business days
                  </p>
                </div>
              </Card>
            )}

            {status?.status === 'approved' && (
              <div className="space-x-4">
                <Link to="/dashboard">
                  <Button variant="success" size="lg">
                    GO TO DASHBOARD
                  </Button>
                </Link>
                <Link to="/teacher/generate-questions">
                  <Button variant="primary" size="lg">
                    START TEACHING
                  </Button>
                </Link>
              </div>
            )}

            {status?.status === 'rejected' && (
              <div className="space-x-4">
                <Link to="/teacher/register">
                  <Button variant="danger" size="lg">
                    SUBMIT NEW APPLICATION
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" size="lg">
                    BACK TO LOGIN
                  </Button>
                </Link>
              </div>
            )}

            <div className="pt-4">
              <Link to="/" className="text-brutalist-black hover:text-neon-pink font-black uppercase tracking-wide">
                ← BACK TO HOME
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherStatus;
