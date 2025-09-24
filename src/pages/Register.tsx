import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Mail, User, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../stores/authStore';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import PageTransition from '../components/PageTransition';
import type { RegisterForm } from '../types';
import sweetAlert from '../utils/sweetAlert';
import { 
  staggerContainer, 
  springUp, 
  fadeInUp, 
  formControlAnimation, 
  hoverScale 
} from '../utils/animations';

const Register: React.FC = () => {
  // State declarations
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  // Form setup
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>();

  const password = watch('password');

  // Form submission handler
  const onSubmit = async (data: RegisterForm, e?: React.BaseSyntheticEvent) => {
    // Prevent form from submitting in the traditional way
    e?.preventDefault();
    
    // Prevent double submission while loading
    if (isLoading) return;
    
    try {
      // Combine firstName and lastName into name for API compatibility
      const submitData = {
        ...data,
        name: `${data.firstName} ${data.lastName}`.trim()
      };
      
      await registerUser(submitData);
      sweetAlert.success('Pendaftaran berhasil! Selamat datang di ExamExpert AI.', 'Selamat Datang!');
      navigate('/dashboard');
    } catch (error: any) {
      // Set persistent error message with more specific information
      let errorMessage = 'Pendaftaran gagal. Silakan periksa informasi Anda dan coba lagi.';
      
      if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        // Handle validation errors array
        const errors = error.response.data.errors;
        if (Array.isArray(errors) && errors.length > 0) {
          errorMessage = errors.join(', ');
        }
      } else if (error.response?.status === 409) {
        errorMessage = 'Email sudah terdaftar. Silakan gunakan alamat email yang berbeda.';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Kesalahan server. Silakan coba lagi nanti.';
      }
      
      sweetAlert.error(errorMessage, 'Pendaftaran Gagal');
      console.error('Registration error:', error);
    }
  };

  return (
    <PageTransition>
      <motion.div 
        className="min-h-screen bg-pattern-grid flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div 
          className="w-full max-w-lg"
          variants={staggerContainer(0.2, 0.3)}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <motion.div 
            className="text-center mb-8"
            variants={springUp()}
          >
            <motion.h1 
              className="text-4xl font-black uppercase text-shadow-brutalist mb-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ 
                duration: 1.2,
                ease: "easeInOut"
              }}
            >
              DAFTAR
            </motion.h1>
            <motion.p 
              className="text-lg font-bold"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                delay: 0.5,
                duration: 0.8
              }}
            >
              Bergabunglah dengan ExamExpert AI sebagai Siswa!
            </motion.p>
          </motion.div>

          {/* Register Form */}
          <motion.div variants={springUp(0.2)}>
            <Card>
              <form 
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-6"
                noValidate
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.target as HTMLElement)?.tagName !== 'BUTTON') {
                    e.preventDefault();
                  }
                }}
              >
                {/* Role Selection */}
                <motion.div
                  variants={formControlAnimation}
                  animate={focusedInput === 'role' ? 'focus' : 'blur'}
                >
                  <label className="label-brutalist">Tipe Akun</label>
                  <div className="grid grid-cols-1 gap-3">
                    <motion.label 
                      className="flex items-center space-x-3 p-4 border-4 border-brutalist-black bg-neon-green cursor-pointer hover:shadow-brutalist transition-all duration-150"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <input
                        {...register('role', { required: 'Silakan pilih tipe akun' })}
                        type="radio"
                        value="student"
                        className="w-4 h-4"
                        defaultChecked
                        onFocus={() => setFocusedInput('role')}
                        onBlur={() => setFocusedInput(null)}
                      />
                      <motion.div whileHover={{ rotate: [0, -5, 5, -5, 5, 0] }} transition={{ duration: 0.5 }}>
                        <Users size={24} />
                      </motion.div>
                      <div>
                        <div className="font-black uppercase">Akun Siswa</div>
                        <div className="text-sm font-bold">Ikuti kuis dan pantau kemajuan Anda</div>
                      </div>
                    </motion.label>
                  </div>
                  {errors.role && (
                    <p className="mt-2 text-sm text-brutalist-red font-black uppercase">
                      ⚠ {errors.role.message}
                    </p>
                  )}
                </motion.div>

                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <motion.div 
                    className="relative"
                    variants={formControlAnimation}
                    animate={focusedInput === 'firstName' ? 'focus' : 'blur'}
                  >
                    <Input
                      {...register('firstName', {
                        required: 'Nama depan wajib diisi',
                        minLength: {
                          value: 2,
                          message: 'Nama depan minimal 2 karakter',
                        },
                      })}
                      type="text"
                      label="Nama Depan"
                      placeholder="John"
                      error={errors.firstName?.message}
                      onFocus={() => setFocusedInput('firstName')}
                      onBlur={() => setFocusedInput(null)}
                    />
                    <motion.div
                      className="absolute right-3 top-9 text-gray-400"
                      animate={{ 
                        y: focusedInput === 'firstName' ? [-2, 2, -2, 0] : 0 
                      }}
                      transition={{ 
                        duration: 0.5, 
                        ease: "easeInOut",
                        times: [0, 0.3, 0.6, 1],
                        delay: 0.2
                      }}
                    >
                      <User size={20} />
                    </motion.div>
                  </motion.div>

                  <motion.div 
                    className="relative"
                    variants={formControlAnimation}
                    animate={focusedInput === 'lastName' ? 'focus' : 'blur'}
                  >
                    <Input
                      {...register('lastName', {
                        required: 'Nama belakang wajib diisi',
                        minLength: {
                          value: 2,
                          message: 'Nama belakang minimal 2 karakter',
                        },
                      })}
                      type="text"
                      label="Nama Belakang"
                      placeholder="Doe"
                      error={errors.lastName?.message}
                      onFocus={() => setFocusedInput('lastName')}
                      onBlur={() => setFocusedInput(null)}
                    />
                    <motion.div
                      className="absolute right-3 top-9 text-gray-400"
                      animate={{ 
                        y: focusedInput === 'lastName' ? [-2, 2, -2, 0] : 0 
                      }}
                      transition={{ 
                        duration: 0.5, 
                        ease: "easeInOut",
                        times: [0, 0.3, 0.6, 1],
                        delay: 0.2
                      }}
                    >
                      <User size={20} />
                    </motion.div>
                  </motion.div>
                </div>

                {/* Email Input */}
                <motion.div 
                  className="relative"
                  variants={formControlAnimation}
                  animate={focusedInput === 'email' ? 'focus' : 'blur'}
                >
                  <Input
                    {...register('email', {
                      required: 'Email wajib diisi',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Alamat email tidak valid',
                      },
                    })}
                    type="email"
                    label="Alamat Email"
                    placeholder="email.anda@contoh.com"
                    error={errors.email?.message}
                    onFocus={() => setFocusedInput('email')}
                    onBlur={() => setFocusedInput(null)}
                  />
                  <motion.div
                    className="absolute right-3 top-9 text-gray-400"
                    animate={{ 
                      y: focusedInput === 'email' ? [-2, 2, -2, 0] : 0 
                    }}
                    transition={{ 
                      duration: 0.5, 
                      ease: "easeInOut",
                      times: [0, 0.3, 0.6, 1],
                      delay: 0.2
                    }}
                  >
                    <Mail size={20} />
                  </motion.div>
                </motion.div>

                {/* Password Input */}
                <motion.div 
                  className="relative"
                  variants={formControlAnimation}
                  animate={focusedInput === 'password' ? 'focus' : 'blur'}
                >
                  <Input
                    {...register('password', {
                      required: 'Kata sandi wajib diisi',
                      minLength: {
                        value: 8,
                        message: 'Kata sandi minimal 8 karakter',
                      },
                      pattern: {
                        value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                        message: 'Kata sandi harus mengandung huruf besar, huruf kecil, dan angka',
                      },
                    })}
                    type={showPassword ? 'text' : 'password'}
                    label="Kata Sandi"
                    placeholder="Masukkan kata sandi Anda"
                    error={errors.password?.message}
                    helperText="Harus mengandung huruf besar, huruf kecil, dan angka"
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                  />
                  <motion.button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-9 text-gray-400 hover:text-brutalist-black"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </motion.button>
                </motion.div>

                {/* Confirm Password Input */}
                <motion.div 
                  className="relative"
                  variants={formControlAnimation}
                  animate={focusedInput === 'confirmPassword' ? 'focus' : 'blur'}
                >
                  <Input
                    {...register('confirmPassword', {
                      required: 'Silakan konfirmasi kata sandi Anda',
                      validate: value =>
                        value === password || 'Kata sandi tidak cocok',
                    })}
                    type={showConfirmPassword ? 'text' : 'password'}
                    label="Konfirmasi Kata Sandi"
                    placeholder="Konfirmasi kata sandi Anda"
                    error={errors.confirmPassword?.message}
                    onFocus={() => setFocusedInput('confirmPassword')}
                    onBlur={() => setFocusedInput(null)}
                  />
                  <motion.button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-9 text-gray-400 hover:text-brutalist-black"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </motion.button>
                </motion.div>

                {/* Submit Button */}
                <motion.div
                  variants={hoverScale}
                  whileHover="hover"
                  whileTap="tap"
                  initial="initial"
                >
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={isLoading}
                    className="w-full"
                  >
                    BUAT AKUN
                  </Button>
                </motion.div>
              </form>

              {/* Links */}
              <motion.div 
                className="mt-6 space-y-4 text-center"
                variants={fadeInUp(0.4)}
              >
                <div className="border-t-4 border-brutalist-black pt-4">
                  <motion.p 
                    className="font-bold mb-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    Sudah memiliki akun?
                  </motion.p>
                  <motion.div
                    whileHover={{ 
                      scale: 1.03, 
                      transition: { 
                        type: "spring", 
                        stiffness: 400, 
                        damping: 10 
                      } 
                    }}
                  >
                    <Link
                      to="/login"
                      className="inline-block bg-neon-yellow text-brutalist-black px-6 py-2 font-black uppercase tracking-wide border-2 border-brutalist-black hover:shadow-brutalist transition-all duration-150"
                    >
                      MASUK DI SINI
                    </Link>
                  </motion.div>
                </div>

                <div className="border-t-4 border-brutalist-black pt-4">
                  <motion.p 
                    className="font-bold mb-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                  >
                    Ingin mengajar?
                  </motion.p>
                  <motion.div
                    whileHover={{ 
                      scale: 1.03, 
                      transition: { 
                        type: "spring", 
                        stiffness: 400, 
                        damping: 10 
                      } 
                    }}
                  >
                    <Link
                      to="/teacher/register"
                      className="inline-block bg-neon-green text-brutalist-black px-6 py-2 font-black uppercase tracking-wide border-2 border-brutalist-black hover:shadow-brutalist transition-all duration-150"
                    >
                      DAFTAR SEBAGAI GURU
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            </Card>
          </motion.div>
        </motion.div>
      </motion.div>
    </PageTransition>
  );
};

export default Register;
