import { useState, useEffect, useMemo, useCallback } from 'react';
import { api, endpoints } from '../utils/api';
import sweetAlert from '../utils/sweetAlert';
import type { User } from '../types';
import type { 
  UsersListResponse, 
  PaginationState, 
  UserFilters, 
  UserManagementLoadingStates,
  UserRoleStats 
} from '../types/admin';
import { 
  USER_MANAGEMENT_CONSTANTS, 
  ERROR_MESSAGES, 
  SUCCESS_MESSAGES 
} from '../constants/userManagement';

export const useUserManagement = () => {
  // State management
  const [users, setUsers] = useState<User[]>([]);
  const [loadingStates, setLoadingStates] = useState<UserManagementLoadingStates>({
    users: true,
    deleting: false,
  });
  const [filters, setFilters] = useState<UserFilters>({
    searchTerm: '',
    roleFilter: USER_MANAGEMENT_CONSTANTS.FILTERS.ALL_ROLES,
  });
  const [pagination, setPagination] = useState<PaginationState>({
    current: USER_MANAGEMENT_CONSTANTS.PAGINATION.DEFAULT_PAGE,
    total: 0,
    pages: 1,
  });
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  // Load users function
  const loadUsers = useCallback(async () => {
    try {
      setLoadingStates(prev => ({ ...prev, users: true }));
      
      const queryParams = new URLSearchParams({
        page: pagination.current.toString(),
        limit: USER_MANAGEMENT_CONSTANTS.PAGINATION.DEFAULT_LIMIT.toString(),
        ...(filters.searchTerm && { search: filters.searchTerm }),
        ...(filters.roleFilter !== USER_MANAGEMENT_CONSTANTS.FILTERS.ALL_ROLES && { 
          role: filters.roleFilter 
        }),
      });

      const response = await api.get(`${endpoints.admin.users}?${queryParams}`) as UsersListResponse;
      
      if (response && response.success) {
        const usersData = response.data || [];
        const total = response.total || 0;
        const page = response.page || USER_MANAGEMENT_CONSTANTS.PAGINATION.DEFAULT_PAGE;
        const pages = response.pages || 1;
        
        setUsers(Array.isArray(usersData) ? usersData : []);
        setPagination({
          current: page,
          total: total,
          pages: pages,
        });
      } else {
        setUsers([]);
        throw new Error(response.message || ERROR_MESSAGES.LOAD_USERS_FAILED);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 
                          error.message || 
                          ERROR_MESSAGES.LOAD_USERS_FAILED;
      sweetAlert.toast.error(errorMessage);
      setUsers([]);
    } finally {
      setLoadingStates(prev => ({ ...prev, users: false }));
    }
  }, [filters.searchTerm, filters.roleFilter, pagination.current]);

  // Delete user function
  const deleteUser = useCallback(async (userId: string): Promise<boolean> => {
    try {
      setDeletingUserId(userId);
      setLoadingStates(prev => ({ ...prev, deleting: true }));
      
      await api.delete(endpoints.admin.deleteUser(userId));
      
      sweetAlert.toast.success(SUCCESS_MESSAGES.USER_DELETED);
      setUsers(prev => prev.filter(u => (u._id || u.id) !== userId));
      
      return true;
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 
                          error.message || 
                          ERROR_MESSAGES.DELETE_USER_FAILED;
      sweetAlert.toast.error(errorMessage);
      return false;
    } finally {
      setDeletingUserId(null);
      setLoadingStates(prev => ({ ...prev, deleting: false }));
    }
  }, []);

  // Update filters
  const updateFilters = useCallback((newFilters: Partial<UserFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    // Reset pagination when filters change
    setPagination(prev => ({ 
      ...prev, 
      current: USER_MANAGEMENT_CONSTANTS.PAGINATION.DEFAULT_PAGE 
    }));
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters({
      searchTerm: '',
      roleFilter: USER_MANAGEMENT_CONSTANTS.FILTERS.ALL_ROLES,
    });
    setPagination(prev => ({ 
      ...prev, 
      current: USER_MANAGEMENT_CONSTANTS.PAGINATION.DEFAULT_PAGE 
    }));
  }, []);

  // Change page
  const changePage = useCallback((page: number) => {
    setPagination(prev => ({ ...prev, current: page }));
  }, []);

  // Filtered users (memoized for performance)
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = filters.searchTerm === '' || 
        (user.firstName?.toLowerCase().includes(filters.searchTerm.toLowerCase()) || false) ||
        (user.lastName?.toLowerCase().includes(filters.searchTerm.toLowerCase()) || false) ||
        (user.name?.toLowerCase().includes(filters.searchTerm.toLowerCase()) || false) ||
        user.email.toLowerCase().includes(filters.searchTerm.toLowerCase());
      
      const matchesRole = filters.roleFilter === USER_MANAGEMENT_CONSTANTS.FILTERS.ALL_ROLES || 
                         user.role === filters.roleFilter;
      
      return matchesSearch && matchesRole;
    });
  }, [users, filters.searchTerm, filters.roleFilter]);

  // Role statistics (memoized for performance)
  const roleStats: UserRoleStats = useMemo(() => ({
    total: users.length,
    admin: users.filter(u => u.role === USER_MANAGEMENT_CONSTANTS.FILTERS.ROLES.ADMIN).length,
    teacher: users.filter(u => u.role === USER_MANAGEMENT_CONSTANTS.FILTERS.ROLES.TEACHER).length,
    student: users.filter(u => u.role === USER_MANAGEMENT_CONSTANTS.FILTERS.ROLES.STUDENT).length,
    active: users.filter(u => u.isActive ?? true).length,
  }), [users]);

  // Load users on mount and when dependencies change
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return {
    // State
    users: filteredUsers,
    loadingStates,
    filters,
    pagination,
    deletingUserId,
    roleStats,
    
    // Actions
    loadUsers,
    deleteUser,
    updateFilters,
    clearFilters,
    changePage,
  };
};