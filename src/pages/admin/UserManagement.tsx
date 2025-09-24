import React, { useEffect, useState } from 'react';
import { UserX, Calendar, Search, Filter, Eye, Trash2 } from 'lucide-react';
import sweetAlert from '../../utils/sweetAlert';
import { api, endpoints } from '../../utils/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import type { User } from '../../types';

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    total: 0,
    pages: 1,
  });

  useEffect(() => {
    loadUsers();
  }, [searchTerm, roleFilter, pagination.current]);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const queryParams = new URLSearchParams({
        page: pagination.current.toString(),
        limit: '10',
        ...(searchTerm && { search: searchTerm }),
        ...(roleFilter !== 'all' && { role: roleFilter }),
      });

      const response = await api.get(`${endpoints.admin.users}?${queryParams}`);
      
      if (response && response.success) {
        // Backend response structure: { success: true, count: 7, total: 7, page: 1, pages: 1, data: [...] }
        const usersData = response.data || [];
        const total = (response as any).total || 0;
        const page = (response as any).page || 1; 
        const pages = (response as any).pages || 1;
        
        setUsers(Array.isArray(usersData) ? usersData : []);
        setPagination({
          current: page,
          total: total,
          pages: pages,
        });
      } else {
        setUsers([]);
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal memuat pengguna');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      setDeletingUserId(userId);
      await api.delete(endpoints.admin.deleteUser(userId));
      
      sweetAlert.toast.success('Pengguna berhasil dihapus');
      setUsers(prev => (prev || []).filter(u => (u._id || u.id) !== userId));
      setShowDeleteModal(false);
      setSelectedUser(null);
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal menghapus pengguna');
    } finally {
      setDeletingUserId(null);
    }
  };

  const showUserDetails = (user: User) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const confirmDelete = (user: User) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-neon-pink text-brutalist-white';
      case 'teacher':
        return 'bg-neon-green text-brutalist-black';
      case 'student':
        return 'bg-neon-blue text-brutalist-white';
      default:
        return 'bg-gray-200 text-brutalist-black';
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Pengguna',
      render: (_value: any, user: User) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-neon-yellow border-2 border-brutalist-black flex items-center justify-center font-black uppercase mr-3">
            {user.name ? user.name.charAt(0).toUpperCase() : 
             (user.firstName && user.lastName) ? 
              `${user.firstName.charAt(0)}${user.lastName.charAt(0)}` : 'U'
            }
          </div>
          <div>
            <div className="font-black">
              {user.name ? user.name : 
               (user.firstName && user.lastName) ? 
                `${user.firstName} ${user.lastName}` : 
                'Pengguna Tidak Dikenal'
              }
            </div>
            <div className="text-sm font-bold text-gray-600">
              {user.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Peran',
      render: (_value: any, user: User) => (
        <span className={`px-3 py-1 font-black uppercase text-xs border-2 border-brutalist-black ${getRoleBadgeColor(user.role)}`}>
          {user.role}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Bergabung',
      render: (_value: any, user: User) => {
        const joinDate = new Date(user.createdAt);
        const isValidDate = !isNaN(joinDate.getTime());
        return (
          <div className="flex items-center text-sm font-bold">
            <Calendar className="mr-1" size={12} />
            {isValidDate ? joinDate.toLocaleDateString() : 'Tanggal Tidak Valid'}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (_value: any, user: User) => (
        <span className={`px-2 py-1 font-black uppercase text-xs ${
          (user.isActive ?? true) ? 'bg-neon-green text-brutalist-black' : 'bg-gray-200 text-brutalist-black'
        }`}>
          {(user.isActive ?? true) ? 'ACTIVE' : 'INACTIVE'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (_value: any, user: User) => (
        <div className="flex flex-col sm:flex-row space-y-1 sm:space-y-0 sm:space-x-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => showUserDetails(user)}
            className="w-full sm:w-auto"
          >
            <Eye className="mr-1" size={14} />
            LIHAT
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => confirmDelete(user)}
            className="w-full sm:w-auto"
          >
            <Trash2 className="mr-1" size={14} />
            HAPUS
          </Button>
        </div>
      ),
    },
  ];

  const filteredUsers = (users || []).filter(user => {
    const matchesSearch = searchTerm === '' || 
      (user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      (user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      (user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  const roleStats = {
    total: (users || []).length,
    admin: (users || []).filter(u => u.role === 'admin').length,
    teacher: (users || []).filter(u => u.role === 'teacher').length,
    student: (users || []).filter(u => u.role === 'student').length,
    active: (users || []).filter(u => u.isActive ?? true).length,
  };

  return (
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-6 sm:space-y-8">
          {/* Header */}
          <div className="text-center px-4">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase text-shadow-brutalist mb-3 leading-tight">
              MANAJEMEN PENGGUNA
            </h1>
            <p className="text-sm sm:text-base lg:text-lg font-bold">
              Kelola semua pengguna dalam sistem
            </p>
          </div>          {/* Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            <Card variant="accent">
              <div className="text-center p-2 sm:p-0">
                <div className="text-xl sm:text-2xl font-black mb-1">{roleStats.total}</div>
                <div className="font-black uppercase text-xs sm:text-sm leading-tight">Total Pengguna</div>
              </div>
            </Card>
            <Card>
              <div className="text-center p-2 sm:p-0">
                <div className="text-xl sm:text-2xl font-black mb-1 text-neon-pink">{roleStats.admin}</div>
                <div className="font-black uppercase text-xs sm:text-sm leading-tight">Admin</div>
              </div>
            </Card>
            <Card>
              <div className="text-center p-2 sm:p-0">
                <div className="text-xl sm:text-2xl font-black mb-1 text-neon-green">{roleStats.teacher}</div>
                <div className="font-black uppercase text-xs sm:text-sm leading-tight">Guru</div>
              </div>
            </Card>
            <Card>
              <div className="text-center p-2 sm:p-0">
                <div className="text-xl sm:text-2xl font-black mb-1 text-neon-blue">{roleStats.student}</div>
                <div className="font-black uppercase text-xs sm:text-sm leading-tight">Siswa</div>
              </div>
            </Card>
            <Card>
              <div className="text-center p-2 sm:p-0">
                <div className="text-xl sm:text-2xl font-black mb-1 text-neon-yellow">{roleStats.active}</div>
                <div className="font-black uppercase text-xs sm:text-sm leading-tight">Aktif</div>
              </div>
            </Card>
          </div>

        {/* Filters */}
        <Card>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="relative">
              <Input
                type="text"
                label="Cari Pengguna"
                placeholder="Cari berdasarkan nama atau email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute right-3 top-9 text-gray-400" size={20} />
            </div>
            
            <div>
              <label className="label-brutalist">Filter berdasarkan Peran</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="input-brutalist"
              >
                <option value="all">Semua Peran</option>
                <option value="admin">Admin</option>
                <option value="teacher">Guru</option>
                <option value="student">Siswa</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchTerm('');
                  setRoleFilter('all');
                }}
                className="w-full py-3"
              >
                <Filter className="mr-2" size={16} />
                HAPUS FILTER
              </Button>
            </div>
          </div>
        </Card>

        {/* Users Table */}
        <Card title={`Pengguna (${filteredUsers.length})`}>
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <Table
              data={filteredUsers}
              columns={columns}
              isLoading={isLoading}
              emptyMessage="Tidak ada pengguna ditemukan"
              className="w-full min-w-[800px]"
            />
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="loading-brutalist mx-auto mb-4"></div>
                <p className="font-black uppercase">Memuat...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-12">
                <p className="font-bold text-lg">Tidak ada pengguna ditemukan</p>
              </div>
            ) : (
              filteredUsers.map((user) => (
                <div key={user._id || user.id} className="bg-white border-2 border-brutalist-black p-5 shadow-brutalist rounded-lg">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center flex-1">
                      <div className="w-12 h-12 bg-neon-yellow border-2 border-brutalist-black flex items-center justify-center font-black uppercase mr-4 text-base flex-shrink-0 rounded-lg">
                        {user.name ? user.name.charAt(0).toUpperCase() : 
                         (user.firstName && user.lastName) ? 
                          `${user.firstName.charAt(0)}${user.lastName.charAt(0)}` : 'U'
                        }
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-black text-base mb-1 leading-tight">
                          {user.name ? user.name : 
                           (user.firstName && user.lastName) ? 
                            `${user.firstName} ${user.lastName}` : 
                            'Pengguna Tidak Dikenal'
                          }
                        </div>
                        <div className="text-sm font-bold text-gray-600 break-all">
                          {user.email}
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 font-black uppercase text-xs border border-brutalist-black text-center flex-shrink-0 ml-3 rounded ${getRoleBadgeColor(user.role)}`}>
                      {user.role}
                    </span>
                  </div>

                  <div className="space-y-3 mb-5">
                    <div className="flex justify-between items-center py-2 border-b border-gray-200">
                      <span className="text-sm font-black uppercase text-gray-700">Status:</span>
                      <span className={`px-3 py-1 font-black uppercase text-xs rounded ${
                        (user.isActive ?? true) ? 'bg-neon-green text-brutalist-black' : 'bg-gray-200 text-brutalist-black'
                      }`}>
                        {(user.isActive ?? true) ? 'AKTIF' : 'TIDAK AKTIF'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-2">
                      <span className="text-sm font-black uppercase text-gray-700">Bergabung:</span>
                      <div className="flex items-center text-sm font-bold">
                        <Calendar className="mr-2" size={14} />
                        {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => showUserDetails(user)}
                      className="flex-1 py-3 text-sm"
                    >
                      <Eye className="mr-2" size={16} />
                      LIHAT
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => confirmDelete(user)}
                      className="flex-1 py-3 text-sm"
                    >
                      <Trash2 className="mr-2" size={16} />
                      HAPUS
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* User Details Modal */}
        <Modal
          isOpen={showUserModal}
          onClose={() => setShowUserModal(false)}
          title="Detail Pengguna"
          size="md"
        >
          {selectedUser && (
            <div className="space-y-6">
              <Card title="Informasi Pribadi">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-black uppercase text-sm">Nama Depan</label>
                    <p className="font-bold">{selectedUser.name || `${selectedUser.firstName} ${selectedUser.lastName}` || 'Pengguna Tidak Dikenal'}</p>
                  </div>
                  <div>
                    <label className="font-black uppercase text-sm">Nama Belakang</label>
                    <p className="font-bold">{selectedUser.lastName}</p>
                  </div>
                  <div>
                    <label className="font-black uppercase text-sm">Email</label>
                    <p className="font-bold break-all">{selectedUser.email}</p>
                  </div>
                  <div>
                    <label className="font-black uppercase text-sm">Peran</label>
                    <span className={`inline-block px-3 py-1 font-black uppercase text-xs border-2 border-brutalist-black ${getRoleBadgeColor(selectedUser.role)}`}>
                      {selectedUser.role}
                    </span>
                  </div>
                  <div>
                    <label className="font-black uppercase text-sm">Status</label>
                    <p className={`font-bold ${(selectedUser.isActive ?? true) ? 'text-neon-green' : 'text-gray-500'}`}>
                      {(selectedUser.isActive ?? true) ? 'AKTIF' : 'TIDAK AKTIF'}
                    </p>
                  </div>
                  <div>
                    <label className="font-black uppercase text-sm">Bergabung</label>
                    <p className="font-bold">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </Card>

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
                <Button
                  variant="secondary"
                  onClick={() => setShowUserModal(false)}
                  className="w-full sm:w-auto"
                >
                  TUTUP
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    setShowUserModal(false);
                    confirmDelete(selectedUser);
                  }}
                  className="w-full sm:w-auto"
                >
                  <Trash2 className="mr-2" size={16} />
                  HAPUS PENGGUNA
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Konfirmasi Penghapusan"
          size="sm"
        >
          {selectedUser && (
            <div className="text-center space-y-6">
              <div>
                <UserX className="mx-auto mb-4 text-brutalist-red" size={64} />
                <h3 className="text-xl font-black uppercase mb-2">Hapus Pengguna</h3>
                <p className="font-bold">
                  Apakah Anda yakin ingin menghapus{' '}
                  <span className="text-brutalist-red">
                    {selectedUser.name || `${selectedUser.firstName} ${selectedUser.lastName}` || 'Pengguna Tidak Dikenal'}
                  </span>
                  ?
                </p>
                <p className="text-sm font-bold text-gray-600 mt-2">
                  Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row justify-center space-y-2 sm:space-y-0 sm:space-x-4">
                <Button
                  variant="secondary"
                  onClick={() => setShowDeleteModal(false)}
                  className="w-full sm:w-auto"
                >
                  BATAL
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDeleteUser(selectedUser._id || selectedUser.id)}
                  isLoading={deletingUserId === (selectedUser._id || selectedUser.id)}
                  className="w-full sm:w-auto"
                >
                  <Trash2 className="mr-2" size={16} />
                  HAPUS PENGGUNA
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

export default UserManagement;