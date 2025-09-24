import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Upload, FileText, Award, Mail, User, Eye, EyeOff, AlertCircle, X } from 'lucide-react';
import sweetAlert from '../../utils/sweetAlert';
import { motion, AnimatePresence } from 'framer-motion';
import { api, endpoints } from '../../utils/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import PageTransition from '../../components/PageTransition';
import { 
  staggerContainer, 
  springUp, 
  fadeInUp, 
  errorAnimation, 
  formControlAnimation,
  hoverScale,
  floatAnimation
} from '../../utils/animations';

interface TeacherRegistrationForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  institution: string;
  expertise: string;
  experience: number;
  document_degree: FileList;
  document_certification: FileList;
}

const TeacherRegister: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [formError, setFormError] = useState<string>('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<TeacherRegistrationForm>();

  const onSubmit = async (data: TeacherRegistrationForm) => {
    try {
      // Prevent double submission
      if (isSubmitting) return;
      
      setIsSubmitting(true);
      setFormError('');

      // Create FormData for file upload
      const formData = new FormData();
      
      // Add text fields
      formData.append('name', data.name);
      formData.append('email', data.email);
      formData.append('password', data.password);
      formData.append('institution', data.institution);
      formData.append('expertise', data.expertise);
      formData.append('experience', data.experience.toString());

      // Add file fields (reduced to 2 documents)
      if (data.document_degree && data.document_degree[0]) {
        formData.append('document_degree', data.document_degree[0]);
      }
      if (data.document_certification && data.document_certification[0]) {
        formData.append('document_certification', data.document_certification[0]);
      }

      const response = await api.upload(endpoints.teachers.register, formData);
      
      if (response.success) {
        sweetAlert.toast.success('Application submitted successfully! Please wait for admin approval.');
        navigate('/teacher/register-success');
      }
    } catch (error: any) {
      let errorMessage = error.message || 'Failed to submit application';
      setFormError(errorMessage);
      sweetAlert.toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <motion.div 
        className="min-h-screen bg-brutalist-gray py-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4">
          <motion.div 
            className="max-w-4xl mx-auto"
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
                className="text-4xl font-black uppercase text-shadow-brutalist mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ 
                  duration: 1.2,
                  ease: "easeInOut"
                }}
              >
                <motion.span
                  className="inline-block"
                  animate={floatAnimation.animate}
                  initial={floatAnimation.initial}
                >
                  <Award className="inline mr-2" size={40} />
                </motion.span>
                APLIKASI GURU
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
                Bergabunglah dengan tim pendidik kami dan bentuk masa depan pembelajaran online!
              </motion.p>
            </motion.div>            {/* Application Form */}
            <motion.div variants={springUp(0.2)}>
              <Card title="Aplikasi Pendaftaran Guru">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                  {/* Error Message Display */}
                  <AnimatePresence>
                    {formError && (
                      <motion.div 
                        className="bg-red-100 border-4 border-red-600 p-4 shadow-brutalist relative"
                        variants={errorAnimation}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                      >
                        <motion.button
                          type="button"
                          onClick={() => setFormError('')}
                          className="absolute top-2 right-2 text-red-600 hover:text-red-800 font-black"
                          title="Tutup pesan error"
                          whileHover={{ scale: 1.2, rotate: 90 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <X size={18} />
                        </motion.button>
                        <div className="flex items-start space-x-3 pr-6">
                          <motion.div
                            initial={{ rotate: 0 }}
                            animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                          >
                            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                          </motion.div>
                          <div>
                            <p className="text-red-800 font-black text-sm uppercase tracking-wide">
                              Error Aplikasi
                            </p>
                            <p className="text-red-700 font-bold text-sm mt-1">
                              {formError}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {/* Personal Information */}
                  <div className="border-b-4 border-brutalist-black pb-6">
                    <motion.h2 
                      className="text-2xl font-black uppercase mb-6"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                    >
                      Informasi Pribadi
                    </motion.h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <motion.div 
                        className="relative"
                        variants={formControlAnimation}
                        animate={focusedInput === 'name' ? 'focus' : 'blur'}
                      >
                        <Input
                          {...register('name', {
                            required: 'Full name is required',
                            minLength: { value: 2, message: 'Name must be at least 2 characters' },
                          })}
                          label="Full Name"
                          placeholder="John Doe"
                          error={errors.name?.message}
                          onFocus={() => setFocusedInput('name')}
                          onBlur={() => setFocusedInput(null)}
                        />
                        <motion.div
                          className="absolute right-3 top-9 text-gray-400"
                          animate={{ 
                            y: focusedInput === 'name' ? [-2, 2, -2, 0] : 0 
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

                    <motion.div 
                      className="relative mt-6"
                      variants={formControlAnimation}
                      animate={focusedInput === 'email' ? 'focus' : 'blur'}
                    >
                      <Input
                        {...register('email', {
                          required: 'Email is required',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Invalid email address',
                          },
                        })}
                        type="email"
                        label="Email Address"
                        placeholder="your.email@example.com"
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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                      <motion.div 
                        className="relative"
                        variants={formControlAnimation}
                        animate={focusedInput === 'password' ? 'focus' : 'blur'}
                      >
                        <Input
                          {...register('password', {
                            required: 'Password is required',
                            minLength: { value: 8, message: 'Password must be at least 8 characters' },
                            pattern: {
                              value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                              message: 'Password must contain uppercase, lowercase and number',
                            },
                          })}
                          type={showPassword ? 'text' : 'password'}
                          label="Password"
                          placeholder="Enter your password"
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

                      <motion.div 
                        className="relative"
                        variants={formControlAnimation}
                        animate={focusedInput === 'confirmPassword' ? 'focus' : 'blur'}
                      >
                        <Input
                          {...register('confirmPassword', {
                            required: 'Please confirm your password',
                            validate: value => value === watch('password') || 'Passwords do not match',
                          })}
                          type={showConfirmPassword ? 'text' : 'password'}
                          label="Confirm Password"
                          placeholder="Confirm your password"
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
                    </div>
                  </div>

                  {/* Professional Information */}
                  <div className="border-b-4 border-brutalist-black pb-6">
                    <motion.h2 
                      className="text-2xl font-black uppercase mb-6"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4, duration: 0.5 }}
                    >
                      Informasi Profesional
                    </motion.h2>
                    
                    <div className="space-y-6">
                      <motion.div
                        variants={formControlAnimation}
                        animate={focusedInput === 'institution' ? 'focus' : 'blur'}
                      >
                        <Input
                          {...register('institution', {
                            required: 'Institusi wajib diisi',
                            minLength: { value: 2, message: 'Nama institusi minimal 2 karakter' },
                          })}
                          label="Institusi/Sekolah"
                          placeholder="Contoh: Universitas XYZ, SMA ABC"
                          error={errors.institution?.message}
                          onFocus={() => setFocusedInput('institution')}
                          onBlur={() => setFocusedInput(null)}
                        />
                      </motion.div>

                      <motion.div
                        variants={formControlAnimation}
                        animate={focusedInput === 'expertise' ? 'focus' : 'blur'}
                      >
                        <Input
                          {...register('expertise', {
                            required: 'Keahlian mata pelajaran wajib diisi',
                            minLength: { value: 2, message: 'Keahlian minimal 2 karakter' },
                          })}
                          label="Keahlian Mata Pelajaran"
                          placeholder="Contoh: Matematika, Fisika, Ilmu Komputer"
                          error={errors.expertise?.message}
                          onFocus={() => setFocusedInput('expertise')}
                          onBlur={() => setFocusedInput(null)}
                        />
                      </motion.div>

                      <motion.div
                        variants={formControlAnimation}
                        animate={focusedInput === 'experience' ? 'focus' : 'blur'}
                      >
                        <label className="label-brutalist">Tahun Pengalaman</label>
                        <Input
                          type="number"
                          {...register('experience', {
                            required: 'Pengalaman wajib diisi',
                            min: { value: 0, message: 'Pengalaman tidak boleh negatif' },
                            max: { value: 50, message: 'Masukkan angka yang realistis' },
                          })}
                          placeholder="Contoh: 5"
                          error={errors.experience?.message}
                          onFocus={() => setFocusedInput('experience')}
                          onBlur={() => setFocusedInput(null)}
                        />
                      </motion.div>
                    </div>
                  </div>

                  {/* Document Upload */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                  >
                    <motion.h2 
                      className="text-2xl font-black uppercase mb-6 flex items-center"
                      whileHover={{ x: [0, -5, 5, -5, 5, 0] }}
                      transition={{ duration: 1 }}
                    >
                      <Upload className="mr-2" size={24} />
                      Supporting Documents
                    </motion.h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                      >
                        <label className="label-brutalist">
                          <FileText className="inline mr-2" size={16} />
                          Degree Certificate *
                        </label>
                        <input
                          {...register('document_degree', {
                            required: 'Degree certificate is required',
                          })}
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="input-brutalist file:mr-4 file:py-2 file:px-4 file:border-0 file:font-black file:bg-neon-yellow file:text-brutalist-black hover:file:bg-neon-orange"
                        />
                        {errors.document_degree && (
                          <p className="mt-2 text-sm text-brutalist-red font-black uppercase">
                            ⚠ {errors.document_degree.message}
                          </p>
                        )}
                      </motion.div>

                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                      >
                        <label className="label-brutalist">
                          <Award className="inline mr-2" size={16} />
                          Teaching Certification
                        </label>
                        <input
                          {...register('document_certification')}
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="input-brutalist file:mr-4 file:py-2 file:px-4 file:border-0 file:font-black file:bg-neon-yellow file:text-brutalist-black hover:file:bg-neon-orange"
                        />
                      </motion.div>
                    </div>

                    <motion.div 
                      className="mt-4 p-4 bg-neon-blue text-brutalist-white border-4 border-brutalist-black"
                      whileHover={{ scale: 1.01, boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.2)" }}
                      transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                      <h4 className="font-black uppercase mb-2">Document Requirements:</h4>
                      <ul className="space-y-1 font-bold text-sm">
                        <li>• Accepted formats: PDF, JPG, JPEG, PNG</li>
                        <li>• Maximum file size: 5MB per file</li>
                        <li>• Degree certificate is mandatory</li>
                        <li>• Teaching certification is optional but recommended</li>
                      </ul>
                    </motion.div>
                  </motion.div>

                  {/* Submit Button */}
                  <motion.div 
                    className="text-center pt-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                  >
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
                        isLoading={isSubmitting}
                        className="w-full md:w-auto px-12"
                      >
                        <Award className="mr-2" size={20} />
                        {isSubmitting ? 'SUBMITTING APPLICATION...' : 'SUBMIT APPLICATION'}
                      </Button>
                    </motion.div>
                  </motion.div>
                </form>

                {/* Footer Links */}
                <motion.div 
                  className="mt-8 pt-6 border-t-4 border-brutalist-black text-center"
                  variants={fadeInUp(0.7)}
                >
                  <motion.p 
                    className="font-bold mb-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    Already have an account?
                  </motion.p>
                  <div className="space-x-4">
                    <motion.span
                      whileHover={{ 
                        scale: 1.03, 
                        transition: { 
                          type: "spring", 
                          stiffness: 400, 
                          damping: 10 
                        } 
                      }}
                      className="inline-block"
                    >
                      <Link to="/login" className="btn-brutalist-blue">
                        LOGIN HERE
                      </Link>
                    </motion.span>
                    <motion.span
                      whileHover={{ 
                        scale: 1.03, 
                        transition: { 
                          type: "spring", 
                          stiffness: 400, 
                          damping: 10 
                        } 
                      }}
                      className="inline-block"
                    >
                      <Link to="/teacher/status" className="btn-brutalist-yellow">
                        CHECK STATUS
                      </Link>
                    </motion.span>
                  </div>
                </motion.div>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </PageTransition>
  );
};

export default TeacherRegister;
