import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../stores/authStore';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import type { LoginForm } from '../types';
import sweetAlert from '../utils/sweetAlert';
import { 
  staggerContainer, 
  springUp, 
  fadeInUp, 
  formControlAnimation, 
  hoverScale 
} from '../utils/animations';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm, e?: React.BaseSyntheticEvent) => {
    // Prevent form from submitting in the traditional way
    e?.preventDefault();
    
    // Prevent double submission while loading
    if (isLoading) return;
    
    try {
      await login(data.email, data.password);
      // Show success message and navigate
      sweetAlert.toast.success('Berhasil masuk! Selamat datang kembali.');
      navigate('/dashboard');
    } catch (error: any) {
      // Determine error message
      let errorMessage = 'Login failed. Please check your credentials and try again.';
      
      if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 401) {
        errorMessage = 'Invalid email or password. Please check your credentials and try again.';
      } else if (error.response?.status === 403) {
        errorMessage = 'Your account is not active. Please contact support.';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      }
      
      // Show error using SweetAlert
      sweetAlert.error(errorMessage, 'Login Failed');
      console.error('Login error:', error);
    }
  };

  return (
    <motion.div 
      className="flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div 
        className="w-full max-w-md"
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
            MASUK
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
            Selamat datang kembali di ExamExpert AI!
          </motion.p>
        </motion.div>

        {/* Login Form */}
        <motion.div variants={springUp(0.2)}>
          <Card>
            <form 
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-6"
              noValidate
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                }
              }}
            >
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
                      value: 6,
                      message: 'Kata sandi minimal 6 karakter',
                    },
                  })}
                  type={showPassword ? 'text' : 'password'}
                  label="Kata Sandi"
                  placeholder="Masukkan kata sandi Anda"
                  error={errors.password?.message}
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
                  MASUK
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
                  Belum memiliki akun?
                </motion.p>
                <div className="space-y-2">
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
                      to="/register"
                      className="block bg-accent text-white px-4 py-2 font-black uppercase tracking-wide border-2 border-brutalist-black hover:shadow-brutalist transition-all duration-150"
                    >
                      DAFTAR SEBAGAI SISWA
                    </Link>
                  </motion.div>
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
                      className="block bg-secondary text-white px-4 py-2 font-black uppercase tracking-wide border-2 border-brutalist-black hover:shadow-brutalist transition-all duration-150"
                    >
                      DAFTAR SEBAGAI GURU
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </Card>
        </motion.div>

        {/* Additional Info */}
        <motion.div 
          className="mt-8 text-center"
          variants={fadeInUp(0.6)}
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: 1, 
            y: 0,
            transition: {
              delay: 1,
              duration: 0.5
            }
          }}
        >
          <Card variant="accent">
            <h3 className="font-black uppercase mb-2">Kredensial Demo</h3>
            <div className="text-sm font-bold space-y-1">
              <p>Admin: admin@example.com / password123</p>
              <p>Guru: teacher@example.com / password123</p>
              <p>Siswa: student@example.com / password123</p>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default Login;
