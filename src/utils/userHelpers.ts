import type { User } from '../types';
import { ROLE_BADGE_COLORS, STATUS_BADGE_COLORS } from '../constants/userManagement';

/**
 * Get user display name with fallback logic
 */
export const getUserDisplayName = (user: User): string => {
  if (user.name) return user.name;
  if (user.firstName && user.lastName) return `${user.firstName} ${user.lastName}`;
  if (user.firstName) return user.firstName;
  if (user.lastName) return user.lastName;
  return 'Unknown User';
};

/**
 * Get user initials for avatar display
 */
export const getUserInitials = (user: User): string => {
  if (user.name) return user.name.charAt(0).toUpperCase();
  if (user.firstName && user.lastName) {
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  }
  if (user.firstName) return user.firstName.charAt(0).toUpperCase();
  if (user.lastName) return user.lastName.charAt(0).toUpperCase();
  return 'U';
};

/**
 * Get role badge color classes
 */
export const getRoleBadgeColor = (role: string): string => {
  return ROLE_BADGE_COLORS[role as keyof typeof ROLE_BADGE_COLORS] || ROLE_BADGE_COLORS.default;
};

/**
 * Get status badge color classes
 */
export const getStatusBadgeColor = (isActive: boolean): string => {
  return isActive ? STATUS_BADGE_COLORS.active : STATUS_BADGE_COLORS.inactive;
};

/**
 * Format date for display
 */
export const formatUserDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    return date.toLocaleDateString();
  } catch {
    return 'Invalid Date';
  }
};

/**
 * Validate search term
 */
export const isValidSearchTerm = (searchTerm: string): boolean => {
  return searchTerm.length === 0 || 
         (searchTerm.length >= 2 && searchTerm.length <= 50);
};

/**
 * Get user status text
 */
export const getUserStatusText = (isActive: boolean): string => {
  return isActive ? 'ACTIVE' : 'INACTIVE';
};

/**
 * Check if user can be deleted (business logic)
 */
export const canDeleteUser = (user: User, currentUserId?: string): boolean => {
  // Prevent self-deletion
  if (currentUserId && (user._id === currentUserId || user.id === currentUserId)) {
    return false;
  }
  
  // Add other business rules here
  return true;
};

/**
 * Generate user search keywords for better filtering
 */
export const getUserSearchKeywords = (user: User): string[] => {
  const keywords: string[] = [];
  
  if (user.name) keywords.push(user.name.toLowerCase());
  if (user.firstName) keywords.push(user.firstName.toLowerCase());
  if (user.lastName) keywords.push(user.lastName.toLowerCase());
  if (user.email) keywords.push(user.email.toLowerCase());
  if (user.role) keywords.push(user.role.toLowerCase());
  
  return keywords;
};