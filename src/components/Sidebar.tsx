import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  BookOpen, 
  Settings, 
  Users, 
  UserCheck,
  BarChart3,
  FileQuestion,
  ClipboardList,
  Calendar,
  Trophy,
  History
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useAuthStore } from '../stores/authStore';

const Sidebar: React.FC = () => {
  const { user } = useAuthStore();
  const role = user?.role || 'student';

  // Animation variants
  const containerVariants: Variants = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30,
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { x: -20, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 20
      }
    }
  };

  // Get full class name based on active state and accent color
  const getNavLinkClasses = (isActive: boolean, accentColor: string): string => {
    const baseClasses = 'flex items-center space-x-3 px-4 py-3 border-2 border-brutalist-black font-extrabold uppercase text-sm tracking-wide transition-all duration-150';
    
    if (isActive) {
      // Map accent colors to their corresponding background classes
      const colorMap: Record<string, string> = {
        'neon-blue': 'bg-neon-blue',
        'neon-pink': 'bg-neon-pink', 
        'neon-yellow': 'bg-neon-yellow',
        'neon-green': 'bg-neon-green',
        'neon-orange': 'bg-neon-orange',
      };
      
      const bgClass = colorMap[accentColor] || 'bg-brutalist-black';
      return `${baseClasses} ${bgClass} text-brutalist-black shadow-brutalist-sm translate-x-1 translate-y-1`;
    }
    
    return `${baseClasses} bg-brutalist-white text-brutalist-black hover:bg-brutalist-black hover:text-brutalist-white hover:shadow-brutalist-sm hover:translate-x-1 hover:translate-y-1`;
  };

  // Get accent color based on section and role
  const getAccentColor = (path: string): string => {
    // Admin routes
    if (path.includes('/admin/dashboard')) return 'neon-blue';
    if (path.includes('/admin/users')) return 'neon-pink';
    if (path.includes('/admin/teacher-approvals')) return 'neon-yellow';
    if (path.includes('/admin/statistics')) return 'neon-green';
    
    // Teacher routes
    if (path.includes('/teacher/dashboard')) return 'neon-blue';
    if (path.includes('/teacher/questions')) return 'neon-pink';
    if (path.includes('/teacher/generate-questions')) return 'neon-yellow';
    if (path.includes('/teacher/quiz-management')) return 'neon-green';
    if (path.includes('/teacher/create-quiz')) return 'neon-orange';
    
    // Student routes
    if (path.includes('/student/dashboard')) return 'neon-blue';
    if (path.includes('/student/quizzes')) return 'neon-pink';
    if (path.includes('/student/join-quiz')) return 'neon-yellow';
    if (path.includes('/student/history')) return 'neon-green';
    
    // Common routes
    if (path.includes('/profile')) return 'neon-orange';
    if (path.includes('/testing')) return 'neon-pink';
    
    return 'brutalist-black';
  };

  // Define all navigation items with roles
  const navigationItems = [
    // Common dashboard for all roles
    {
      label: 'Beranda',
      path: `/${role}/dashboard`,
      icon: Home,
      roles: ['admin', 'teacher', 'student'],
    },
    // Admin specific
    {
      label: 'Manajemen Pengguna',
      path: '/admin/users',
      icon: Users,
      roles: ['admin'],
    },
    {
      label: 'Persetujuan Guru',
      path: '/admin/teacher-approvals',
      icon: UserCheck,
      roles: ['admin'],
    },
    {
      label: 'Statistik Sistem',
      path: '/admin/statistics',
      icon: BarChart3,
      roles: ['admin'],
    },
    // Teacher specific
    {
      label: 'Soal Saya',
      path: '/teacher/questions',
      icon: FileQuestion,
      roles: ['teacher'],
    },
    {
      label: 'Buat Soal',
      path: '/teacher/generate-questions',
      icon: BookOpen,
      roles: ['teacher'],
    },
    {
      label: 'Manajemen Kuis',
      path: '/teacher/quiz-management',
      icon: ClipboardList,
      roles: ['teacher'],
    },
    {
      label: 'Buat Kuis',
      path: '/teacher/create-quiz',
      icon: Calendar,
      roles: ['teacher'],
    },
    // Student specific
    {
      label: 'Kuis Tersedia',
      path: '/student/quizzes',
      icon: ClipboardList,
      roles: ['student'],
    },
    {
      label: 'Gabung Kuis',
      path: '/student/join-quiz',
      icon: Trophy,
      roles: ['student'],
    },
    {
      label: 'Riwayat Kuis',
      path: '/student/history',
      icon: History,
      roles: ['student'],
    },
    // Common
    {
      label: 'Profil',
      path: '/profile',
      icon: Settings,
      roles: ['admin', 'teacher', 'student'],
    },
    {
      label: 'Pengujian & Debug',
      path: '/testing',
      icon: Settings,
      roles: ['admin'],
    },
  ];

  // Filter navigation items based on user role
  const filteredNavItems = navigationItems.filter(item => 
    item.roles.includes(role as string)
  );

  return (
    <motion.div 
      className="fixed top-[84px] left-[24px] h-[calc(100vh-108px)] w-[280px] overflow-y-auto
        bg-brutalist-white border-2 border-brutalist-black shadow-brutalist p-6 rounded-none flex flex-col
        z-50"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="text-center mb-6">
        <h2 className="font-black text-xl uppercase tracking-wide mb-1">
          {role === 'admin' ? 'Admin' : role === 'teacher' ? 'Guru' : 'Siswa'}
        </h2>
        <div className="h-3 w-full bg-brutalist-black"></div>
      </div>

      <div className="flex-1 space-y-3">
        {filteredNavItems.map((item) => {
          const accentColor = getAccentColor(item.path);
          
          return (
            <motion.div key={item.path} variants={itemVariants}>
              <NavLink
                to={item.path}
                className={({ isActive }) => getNavLinkClasses(isActive, accentColor)}
              >
                <span className="w-5 h-5">
                  {React.createElement(item.icon, { strokeWidth: 3 })}
                </span>
                <span>{item.label}</span>
              </NavLink>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default Sidebar;
