// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    message: string;
    code?: string;
    details?: any;
  };
}

// User Types
export type UserRole = 'student' | 'teacher' | 'admin';

export interface User {
  _id?: string;
  id: string;
  username: string;
  email: string;
  role: UserRole;
  name?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  status: string;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Teacher Types
export interface TeacherRegistration {
  name: string;
  email: string;
  password: string;
  education: string;
  experience: string;
  subjects: string;
  institution: string;
  document_degree?: File;
  document_certification?: File;
  document_reference_letter?: File;
  document_other?: File[];
}

export interface TeacherApplication {
  _id: string;
  user: User;
  education: string;
  experience: string;
  subjects: string;
  institution: string;
  documents: {
    degree?: string;
    certification?: string;
    reference_letter?: string;
    other?: string[];
  };
  status: 'pending' | 'active' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

// Question Types
export interface QuestionOption {
  text: string;
  isCorrect: boolean;
  _id: string;
}

export interface Question {
  _id: string;
  id?: string; // for API compatibility
  content: string;
  text?: string; // legacy support
  options: string[] | QuestionOption[];
  correctAnswer: number | string;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  subject: string;
  grade: 'SMA Kelas 1' | 'SMA Kelas 2' | 'SMA Kelas 3';
  chapter: string;
  type: 'multiple_choice' | 'true_false' | 'essay';
  createdBy: string | User;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'pending_review';
  aiGenerated: boolean;
  rejectionReason?: string;
  approvedAt?: string;
  approvedBy?: string;
  isApproved?: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface QuestionGenerationRequest {
  subject: string;
  grade: 'SMA Kelas 1' | 'SMA Kelas 2' | 'SMA Kelas 3';
  chapter: string;
  difficulty: 'easy' | 'medium' | 'hard';
  count: number;
  type: 'multiple_choice' | 'true_false' | 'essay';
  numberOfQuestions?: number; // legacy support
  questionType?: 'multiple_choice' | 'true_false' | 'essay'; // legacy support
  additionalInstructions?: string;
}

// Quiz Types
export interface Quiz {
  _id: string;
  id?: string; // Alternative ID field from API response
  title: string;
  description: string;
  subject: string;
  grade: 'SMA Kelas 1' | 'SMA Kelas 2' | 'SMA Kelas 3';
  chapter: string;
  questions: Question[] | string[];
  duration: number; // in minutes
  timeLimit?: number; // in minutes (legacy support)
  accessCode?: string;
  isActive: boolean;
  status?: 'draft' | 'active' | 'inactive' | 'completed';
  allowMultipleAttempts?: boolean;
  showResults?: boolean;
  startTime?: string;
  endTime?: string;
  startDate?: string; // legacy support
  endDate?: string; // legacy support
  createdBy: User | string;
  participants?: User[];
  createdAt: string;
  updatedAt: string;
}

export interface QuizJoinRequest {
  accessCode: string;
}

export interface QuizSubmission {
  answers: QuizAnswer[];
}

export interface QuizAnswer {
  questionId: string;
  answer: string | number | string[];
  selectedAnswer?: string | number; // legacy support
}

export interface QuizAttempt {
  _id: string;
  quiz: string;
  student: User;
  answers: {
    question: string;
    selectedAnswer: number;
    isCorrect: boolean;
  }[];
  score: number;
  totalQuestions: number;
  startTime: string;
  endTime: string;
  timeSpent: number; // in seconds
}

export interface QuizResult {
  _id?: string;
  quiz?: Quiz;
  student?: User;
  studentName?: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  percentage?: number;
  timeSpent?: number;
  submittedAt?: string;
  completedAt?: string; // Add completedAt field
  answers?: {
    question: Question;
    selectedAnswer: number;
    correctAnswer: number;
    isCorrect: boolean;
  }[];
}

// Admin Statistics
export interface SystemStatistics {
  users: {
    total: number;
    admins: number;
    teachers: number;
    pendingTeachers: number;
    students: number;
    activeUsers: number;
  };
  quizzes: {
    total: number;
    active: number;
    completed: number;
    totalParticipants: number;
  };
  questions: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
  };
  submissions: {
    total: number;
    thisMonth: number;
    averageScore: number;
  };
}

export interface QuestionStatistics {
  totalQuestions: number;
  approvedQuestions: number;
  pendingQuestions: number;
  rejectedQuestions: number;
  questionsBySubject: {
    subject: string;
    count: number;
  }[];
  questionsByDifficulty: {
    difficulty: string;
    count: number;
  }[];
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name?: string; // Will be generated from firstName + lastName
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword?: string;
  role?: 'student' | 'teacher';
}

export interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword?: string;
}

export interface QuizForm {
  title: string;
  description: string;
  subject: string;
  grade: 'SMA Kelas 1' | 'SMA Kelas 2' | 'SMA Kelas 3';
  chapter: string;
  questions: string[]; // Question IDs
  duration: number;
  timeLimit?: number; // legacy support
  allowMultipleAttempts: boolean;
  showResults: boolean;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
}

// Upload Types
export interface UploadedFile {
  filename: string;
  originalName: string;
  size: number;
  url: string;
  uploadedAt: string;
}

// Navigation Types
export interface NavItem {
  label: string;
  path: string;
  icon?: string;
  roles?: string[];
  children?: NavItem[];
}

// Pagination Types
export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current: number;
    pages: number;
    total: number;
    limit: number;
  };
}

// Filter Types
export interface QuestionFilters {
  subject?: string;
  difficulty?: string;
  status?: string;
  createdBy?: string;
  aiGenerated?: boolean;
}

export interface QuizFilters {
  subject?: string;
  isActive?: boolean;
  createdBy?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

// Email Types
export interface EmailTemplate {
  to: string;
  subject: string;
  message: string;
  template?: string;
  data?: Record<string, any>;
}

// Error Types
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}

// Auth Store Types
export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterForm) => Promise<void>;
  logout: () => void;
  clearAuth: () => void;
  updateUser: (user: User) => void;
  checkAuth: () => Promise<void>;
}

// App Store Types
export interface AppState {
  isLoading: boolean;
  error: string | null;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

// Additional API Types based on Postman Collection

// Teacher Approval/Rejection
export interface TeacherApprovalRequest {
  status: 'active' | 'rejected';
  reason?: string;
}

// Question Approval/Rejection
export interface QuestionApprovalRequest {
  questionIds: string[];
}

export interface QuestionRejectionRequest {
  reason: string;
}

// Quiz Export Options
export interface QuizExportOptions {
  format: 'csv' | 'pdf';
}

// User Management
export interface UserFilters {
  role?: 'admin' | 'teacher' | 'student';
  status?: 'active' | 'pending' | 'rejected' | 'deleted';
  page?: number;
  limit?: number;
}

// Test Email
export interface TestEmailRequest {
  email: string;
  subject: string;
  message: string;
}

// API Status Response
export interface ApiStatusResponse {
  message: string;
  version?: string;
  status?: string;
}
