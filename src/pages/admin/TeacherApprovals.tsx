import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, FileText, User, Calendar, Eye } from 'lucide-react';
import sweetAlert from '../../utils/sweetAlert';
import { api, endpoints } from '../../utils/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';

interface PendingTeacher {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  status: string;
  teacherInfo?: {
    institution?: string;
    expertise?: string;
    experience?: number;
    verificationDocuments?: Array<{
      documentType: 'degree' | 'certification' | 'reference_letter' | 'other';
      documentUrl: string;
      uploadedAt: string;
      description?: string;
    }>;
  };
}

const TeacherApprovals: React.FC = () => {
  const [pendingTeachers, setPendingTeachers] = useState<PendingTeacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTeacher, setSelectedTeacher] = useState<PendingTeacher | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadPendingTeachers();
  }, []);

  // Helper function to get document by type
  const getDocumentByType = (teacher: PendingTeacher, type: string) => {
    return teacher?.teacherInfo?.verificationDocuments?.find(doc => doc.documentType === type);
  };

  // Helper function to check if teacher has specific document
  const hasDocument = (teacher: PendingTeacher, type: string) => {
    return Boolean(getDocumentByType(teacher, type));
  };

  // Helper function to open document
  const openDocument = (documentUrl: string) => {
    if (!documentUrl) {
      sweetAlert.toast.error('Document not found');
      return;
    }
    // Remove /uploads from documentUrl since VITE_API_BASE_UPLOAD already includes it
    const cleanUrl = documentUrl.replace('/uploads', '');
    window.open(`${import.meta.env.VITE_API_BASE_UPLOAD}${cleanUrl}`, '_blank');
  };

  // Helper function to download document
  const downloadDocument = (documentUrl: string, filename: string) => {
    if (!documentUrl) {
      sweetAlert.toast.error('Document not found');
      return;
    }
    // Remove /uploads from documentUrl since VITE_API_BASE_UPLOAD already includes it
    const cleanUrl = documentUrl.replace('/uploads', '');
    const link = document.createElement('a');
    link.href = `${import.meta.env.VITE_API_BASE_UPLOAD}${cleanUrl}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const loadPendingTeachers = async () => {
    try {
      setIsLoading(true);
      const response = await api.get<PendingTeacher[]>(endpoints.admin.pendingTeachers);
      
      if (response.success && response.data) {
        // Filter out any null/undefined teachers and ensure required fields exist
        const validTeachers = response.data.filter(teacher => 
          teacher && 
          teacher._id && 
          teacher.name && 
          teacher.email
        );
        
        setPendingTeachers(validTeachers);
      }
    } catch (error: any) {
      console.error('Error loading pending teachers:', error);
      sweetAlert.toast.error(error.message || 'Failed to load pending teachers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (teacherId: string) => {
    if (!teacherId) {
      sweetAlert.toast.error('Invalid teacher ID');
      return;
    }

    try {
      setProcessingId(teacherId);
      await api.put(endpoints.admin.approveTeacher(teacherId));
      
      sweetAlert.toast.success('Teacher approved successfully!');
      setPendingTeachers(prev => prev.filter(t => t && t._id !== teacherId));
      setShowDetailsModal(false);
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Failed to approve teacher');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (teacherId: string, reason?: string) => {
    if (!teacherId) {
      sweetAlert.toast.error('Invalid teacher ID');
      return;
    }

    const reasonToUse = reason || rejectionReason;
    if (!reasonToUse.trim()) {
      sweetAlert.toast.error('Please provide a reason for rejection');
      return;
    }

    try {
      setProcessingId(teacherId);
      await api.put(endpoints.admin.rejectTeacher(teacherId), {
        reason: reasonToUse
      });
      
      sweetAlert.toast.success('Teacher application rejected');
      setPendingTeachers(prev => prev.filter(t => t && t._id !== teacherId));
      setShowDetailsModal(false);
      setShowRejectModal(false);
      setRejectionReason('');
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Failed to reject teacher');
    } finally {
      setProcessingId(null);
    }
  };

  const openRejectModal = (teacher: PendingTeacher) => {
    setSelectedTeacher(teacher);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  const confirmReject = () => {
    if (selectedTeacher && rejectionReason.trim()) {
      handleReject(selectedTeacher._id, rejectionReason);
    }
  };

  const showTeacherDetails = (teacher: PendingTeacher) => {
    if (!teacher) {
      sweetAlert.toast.error('Invalid teacher data');
      return;
    }
    setSelectedTeacher(teacher);
    setShowDetailsModal(true);
  };

  const columns = [
    {
      key: 'name',
      header: 'Nama Guru',
      render: (_value: any, teacher: PendingTeacher) => (
        <div className="flex items-center">
          <User className="mr-2" size={16} />
          <div>
            <div className="font-black">
              {teacher?.name || 'Tidak Diketahui'}
            </div>
            <div className="text-sm font-bold text-gray-600">
              {teacher?.email || 'Tidak ada email'}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'experience',
      header: 'Pengalaman',
      render: (_value: any, teacher: PendingTeacher) => (
        <span className="font-bold">
          {teacher?.teacherInfo?.experience ? `${teacher.teacherInfo.experience} tahun` : 'Tidak ditentukan'}
        </span>
      ),
    },
    {
      key: 'expertise',
      header: 'Keahlian & Institusi',
      render: (_value: any, teacher: PendingTeacher) => (
        <div className="flex flex-col space-y-1">
          {teacher?.teacherInfo?.expertise && (
            <span className="bg-neon-blue text-brutalist-white px-2 py-1 text-xs font-black uppercase">
              {teacher.teacherInfo.expertise}
            </span>
          )}
          {teacher?.teacherInfo?.institution && (
            <span className="text-xs font-bold text-gray-600 break-words">
              {teacher.teacherInfo.institution}
            </span>
          )}
          {!teacher?.teacherInfo?.expertise && !teacher?.teacherInfo?.institution && (
            <span className="text-gray-500 text-sm">Tidak ditentukan</span>
          )}
        </div>
      ),
    },
    {
      key: 'submittedAt',
      header: 'Dikirim',
      render: (_value: any, teacher: PendingTeacher) => (
        <div className="flex items-center text-sm font-bold">
          <Calendar className="mr-1" size={12} />
          {teacher?.createdAt ? new Date(teacher.createdAt).toLocaleDateString() : 'Tidak Diketahui'}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (_value: any, teacher: PendingTeacher) => (
        <div className="flex flex-col sm:flex-row space-y-1 sm:space-y-0 sm:space-x-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => showTeacherDetails(teacher)}
            disabled={!teacher?._id}
            className="w-full sm:w-auto"
          >
            <Eye className="mr-1" size={14} />
            TINJAU
          </Button>
          <Button
            variant="success"
            size="sm"
            onClick={() => handleApprove(teacher?._id || '')}
            isLoading={processingId === teacher?._id}
            disabled={!teacher?._id}
            className="w-full sm:w-auto"
          >
            <CheckCircle className="mr-1" size={14} />
            SETUJUI
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => openRejectModal(teacher)}
            isLoading={processingId === teacher?._id}
            disabled={!teacher?._id}
            className="w-full sm:w-auto"
          >
            <XCircle className="mr-1" size={14} />
            TOLAK
          </Button>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="loading-brutalist mx-auto mb-4"></div>
          <p className="font-black uppercase">Memuat Aplikasi Guru...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-6 sm:space-y-8">
          {/* Header */}
          <div className="text-center px-4">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase text-shadow-brutalist mb-2 leading-tight">
              PERSETUJUAN GURU
            </h1>
            <p className="text-sm sm:text-base lg:text-lg font-bold">
              Tinjau dan setujui aplikasi guru
            </p>
          </div>          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card variant="accent">
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-black mb-2">{pendingTeachers.length}</div>
                <div className="font-black uppercase text-sm">Aplikasi Menunggu</div>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-black mb-2 text-neon-green">
                  {pendingTeachers.filter(t => t && hasDocument(t, 'degree')).length}
                </div>
                <div className="font-black uppercase text-sm">Dengan Gelar</div>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-black mb-2 text-neon-blue">
                  {pendingTeachers.filter(t => t && hasDocument(t, 'certification')).length}
                </div>
                <div className="font-black uppercase text-sm">Dengan Sertifikat</div>
              </div>
            </Card>
          </div>

        {/* Teacher Applications Table */}
        <Card title="Aplikasi Menunggu">
          {pendingTeachers.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="mx-auto mb-4 text-neon-green" size={64} />
              <h3 className="text-2xl font-black uppercase mb-2">Semua Sudah Selesai!</h3>
              <p className="font-bold">Tidak ada aplikasi guru yang menunggu untuk ditinjau.</p>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden lg:block overflow-x-auto">
                <Table
                  data={pendingTeachers}
                  columns={columns}
                  className="w-full min-w-[800px]"
                />
              </div>

              {/* Mobile Card View */}
              <div className="lg:hidden space-y-4">
                {pendingTeachers.map((teacher) => (
                  <div key={teacher._id} className="bg-white border-2 border-brutalist-black p-4 shadow-brutalist">
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black uppercase text-gray-500">Pengalaman:</span>
                        <span className="text-xs font-bold">
                          {teacher?.teacherInfo?.experience ? `${teacher.teacherInfo.experience} tahun` : 'Tidak ditentukan'}
                        </span>
                      </div>

                      {teacher?.teacherInfo?.expertise && (
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black uppercase text-gray-500">Keahlian:</span>
                          <span className="bg-neon-blue text-brutalist-white px-2 py-1 text-xs font-black uppercase">
                            {teacher.teacherInfo.expertise}
                          </span>
                        </div>
                      )}

                      {teacher?.teacherInfo?.institution && (
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black uppercase text-gray-500">Institusi:</span>
                          <span className="text-xs font-bold text-right max-w-[150px] truncate">
                            {teacher.teacherInfo.institution}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black uppercase text-gray-500">Dikirim:</span>
                        <div className="flex items-center text-xs font-bold">
                          <Calendar className="mr-1" size={10} />
                          {teacher?.createdAt ? new Date(teacher.createdAt).toLocaleDateString() : 'Tidak Diketahui'}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col space-y-3">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => showTeacherDetails(teacher)}
                        disabled={!teacher?._id}
                        className="w-full py-3"
                      >
                        <Eye className="mr-2" size={16} />
                        TINJAU APLIKASI
                      </Button>
                      <div className="flex space-x-2">
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleApprove(teacher?._id || '')}
                          isLoading={processingId === teacher?._id}
                          disabled={!teacher?._id}
                          className="flex-1 py-3"
                        >
                          <CheckCircle className="mr-1" size={14} />
                          SETUJUI
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => openRejectModal(teacher)}
                          isLoading={processingId === teacher?._id}
                          disabled={!teacher?._id}
                          className="flex-1 py-3"
                        >
                          <XCircle className="mr-1" size={14} />
                          TOLAK
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>

        {/* Teacher Details Modal */}
        <Modal
          isOpen={showDetailsModal}
          onClose={() => setShowDetailsModal(false)}
          title="Detail Aplikasi Guru"
          size="lg"
        >
          {selectedTeacher && (
            <div className="space-y-6">
              {/* Personal Information */}
              <Card title="Informasi Pribadi">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-black uppercase text-sm">Nama Lengkap</label>
                    <p className="font-bold">{selectedTeacher.name}</p>
                  </div>
                  <div>
                    <label className="font-black uppercase text-sm">Email</label>
                    <p className="font-bold break-all">{selectedTeacher.email}</p>
                  </div>
                  <div>
                    <label className="font-black uppercase text-sm">Pengalaman</label>
                    <p className="font-bold">
                      {selectedTeacher.teacherInfo?.experience 
                        ? `${selectedTeacher.teacherInfo.experience} tahun` 
                        : 'Tidak ditentukan'
                      }
                    </p>
                  </div>
                  <div>
                    <label className="font-black uppercase text-sm">Institusi</label>
                    <p className="font-bold">
                      {selectedTeacher.teacherInfo?.institution || 'Tidak ditentukan'}
                    </p>
                  </div>
                </div>
              </Card>

              {/* Expertise */}
              <Card title="Keahlian Mengajar">
                <div className="flex flex-wrap gap-2">
                  {selectedTeacher.teacherInfo?.expertise ? (
                    <span className="bg-neon-yellow text-brutalist-black px-3 py-1 font-black uppercase border-2 border-brutalist-black">
                      {selectedTeacher.teacherInfo.expertise}
                    </span>
                  ) : (
                    <span className="text-gray-500">Tidak ada keahlian yang ditentukan</span>
                  )}
                </div>
              </Card>

              {/* Documents */}
              <Card title="Dokumen yang Dikirim">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {getDocumentByType(selectedTeacher, 'degree') && (
                    <div className="p-3 bg-neon-green border-2 border-brutalist-black">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <FileText className="mr-3" size={20} />
                          <div>
                            <span className="font-black uppercase">Sertifikat Gelar</span>
                            <div className="text-xs text-gray-600">
                              Diunggah: {new Date(getDocumentByType(selectedTeacher, 'degree')?.uploadedAt || '').toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openDocument(getDocumentByType(selectedTeacher, 'degree')?.documentUrl || '')}
                          >
                            LIHAT
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => downloadDocument(getDocumentByType(selectedTeacher, 'degree')?.documentUrl || '', 'degree-certificate')}
                          >
                            UNDUH
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                  {getDocumentByType(selectedTeacher, 'certification') && (
                    <div className="p-3 bg-neon-green border-2 border-brutalist-black">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <FileText className="mr-3" size={20} />
                          <div>
                            <span className="font-black uppercase">Sertifikat Mengajar</span>
                            <div className="text-xs text-gray-600">
                              Diunggah: {new Date(getDocumentByType(selectedTeacher, 'certification')?.uploadedAt || '').toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openDocument(getDocumentByType(selectedTeacher, 'certification')?.documentUrl || '')}
                          >
                            LIHAT
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => downloadDocument(getDocumentByType(selectedTeacher, 'certification')?.documentUrl || '', 'teaching-certification')}
                          >
                            UNDUH
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                  {getDocumentByType(selectedTeacher, 'reference_letter') && (
                    <div className="flex items-center justify-between p-3 bg-neon-green border-2 border-brutalist-black">
                      <div className="flex items-center">
                        <FileText className="mr-3" size={20} />
                        <span className="font-black uppercase">Surat Referensi</span>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openDocument(getDocumentByType(selectedTeacher, 'reference_letter')?.documentUrl || '')}
                        >
                          LIHAT
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => downloadDocument(getDocumentByType(selectedTeacher, 'reference_letter')?.documentUrl || '', 'reference-letter')}
                        >
                          UNDUH
                        </Button>
                      </div>
                    </div>
                  )}
                  {selectedTeacher.teacherInfo?.verificationDocuments?.filter(doc => doc.documentType === 'other').map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-neon-green border-2 border-brutalist-black">
                      <div className="flex items-center">
                        <FileText className="mr-3" size={20} />
                        <span className="font-black uppercase">Dokumen Lain {index + 1}</span>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openDocument(doc.documentUrl)}
                        >
                          LIHAT
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => downloadDocument(doc.documentUrl, `other-document-${index + 1}`)}
                        >
                          UNDUH
                        </Button>
                      </div>
                    </div>
                  ))}
                  {!selectedTeacher.teacherInfo?.verificationDocuments?.length && (
                    <div className="col-span-2 text-center text-gray-500 py-4">
                      Tidak ada dokumen yang diunggah
                    </div>
                  )}
                </div>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
                <Button
                  variant="danger"
                  onClick={() => openRejectModal(selectedTeacher)}
                  isLoading={processingId === selectedTeacher._id}
                  className="w-full sm:w-auto"
                >
                  <XCircle className="mr-2" size={16} />
                  TOLAK APLIKASI
                </Button>
                <Button
                  variant="success"
                  onClick={() => handleApprove(selectedTeacher._id)}
                  isLoading={processingId === selectedTeacher._id}
                  className="w-full sm:w-auto"
                >
                  <CheckCircle className="mr-2" size={16} />
                  SETUJUI GURU
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Reject Modal */}
        <Modal
          isOpen={showRejectModal}
          onClose={() => setShowRejectModal(false)}
          title="Tolak Aplikasi Guru"
          size="md"
        >
          {selectedTeacher && (
            <div className="space-y-6">
              <div className="text-center">
                <XCircle className="mx-auto mb-4 text-red-500" size={48} />
                <h3 className="text-xl font-black uppercase mb-2">
                  Tolak Aplikasi
                </h3>
                <p className="text-gray-600">
                  Anda akan menolak aplikasi dari <strong>{selectedTeacher.name}</strong>
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-black uppercase mb-2">
                    Alasan Penolakan *
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Berikan alasan detail untuk menolak aplikasi ini..."
                    className="w-full p-3 border-2 border-gray-300 rounded-md focus:border-red-500 focus:ring-red-500 min-h-[120px] resize-none"
                    maxLength={500}
                  />
                  <div className="text-sm text-gray-500 mt-1">
                    {rejectionReason.length}/500 karakter
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <p className="text-sm text-red-700">
                    <strong>Catatan:</strong> Alasan ini akan dikirim ke pelamar melalui email. 
                    Berikan umpan balik yang konstruktif untuk membantu mereka memperbaiki aplikasi.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
                <Button
                  variant="secondary"
                  onClick={() => setShowRejectModal(false)}
                  className="w-full sm:w-auto"
                >
                  BATAL
                </Button>
                <Button
                  variant="danger"
                  onClick={confirmReject}
                  disabled={!rejectionReason.trim() || rejectionReason.length < 10}
                  isLoading={processingId === selectedTeacher._id}
                  className="w-full sm:w-auto"
                >
                  <XCircle className="mr-2" size={16} />
                  KONFIRMASI PENOLAKAN
                </Button>
              </div>
            </div>
          )}
        </Modal>
        </div>
      </div>
    </div>
  );
};

export default TeacherApprovals;
