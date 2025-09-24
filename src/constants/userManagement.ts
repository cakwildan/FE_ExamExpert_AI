// User Management Constants
export const USER_MANAGEMENT_CONSTANTS = {
  PAGINATION: {
    DEFAULT_LIMIT: 10,
    DEFAULT_PAGE: 1,
  },
  FILTERS: {
    ALL_ROLES: 'all',
    ROLES: {
      ADMIN: 'admin',
      TEACHER: 'teacher',
      STUDENT: 'student',
    },
  },
  UI: {
    LOADING_DELAY: 300, // ms
    TOAST_DURATION: 4000, // ms
    MODAL_ANIMATION_DURATION: 200, // ms
  },
  VALIDATION: {
    MIN_SEARCH_LENGTH: 2,
    MAX_SEARCH_LENGTH: 50,
  },
} as const;

// Role badge color mapping
export const ROLE_BADGE_COLORS = {
  admin: 'bg-neon-pink text-brutalist-white',
  teacher: 'bg-neon-green text-brutalist-black',
  student: 'bg-neon-blue text-brutalist-white',
  default: 'bg-gray-200 text-brutalist-black',
} as const;

// Status badge color mapping
export const STATUS_BADGE_COLORS = {
  active: 'bg-neon-green text-brutalist-black',
  inactive: 'bg-gray-200 text-brutalist-black',
} as const;

// Error messages
export const ERROR_MESSAGES = {
  LOAD_USERS_FAILED: 'Failed to load users',
  DELETE_USER_FAILED: 'Failed to delete user',
  INVALID_USER_DATA: 'Invalid user data received',
  NETWORK_ERROR: 'Network connection error',
  UNAUTHORIZED: 'Unauthorized access',
} as const;

// Success messages
export const SUCCESS_MESSAGES = {
  USER_DELETED: 'User successfully deleted',
  USERS_LOADED: 'Users loaded successfully',
} as const;