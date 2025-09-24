import type { User, ApiResponse } from './index';

// Admin-specific API response types
export interface UsersListResponse extends ApiResponse<User[]> {
  count?: number;
  total: number;
  page: number;
  pages: number;
}

// Pagination state interface
export interface PaginationState {
  current: number;
  total: number;
  pages: number;
}

// User management filters
export interface UserFilters {
  searchTerm: string;
  roleFilter: string;
}

// User management loading states
export interface UserManagementLoadingStates {
  users: boolean;
  deleting: boolean;
}

// User statistics interface
export interface UserRoleStats {
  total: number;
  admin: number;
  teacher: number;
  student: number;
  active: number;
}