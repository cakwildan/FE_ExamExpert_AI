import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRocket,
  faMagic,
  faChartLine,
  faUserGraduate,
  faShieldAlt,
  faBolt,
  faCrown,
  faGem,
  faFire,
  faStar,
  faHeart,
  faThumbsUp
} from '@fortawesome/free-solid-svg-icons';
import { motion } from 'framer-motion';
import { 
  fadeInUp, 
  springUp, 
  staggerContainer, 
  floatAnimation, 
  statsBounce, 
  typewriter 
} from '../utils/animations';
import Counter from '../components/Counter';

const LandingPage: React.FC = () => {
  const features = [
    {
      icon: <FontAwesomeIcon icon={faMagic} />,
      title: 'Soal Berbasis AI',
      description: 'Hasilkan soal cerdas secara otomatis menggunakan teknologi kecerdasan buatan canggih.',
      gradient: 'from-purple-600 to-blue-600'
    },
    {
      icon: <FontAwesomeIcon icon={faRocket} />,
      title: 'Pembuatan Kuis Cerdas',
      description: 'Buat kuis komprehensif dengan berbagai jenis soal dan tingkat kesulitan.',
      gradient: 'from-blue-600 to-cyan-600'
    },
    {
      icon: <FontAwesomeIcon icon={faChartLine} />,
      title: 'Analitik Lanjutan',
      description: 'Pantau kinerja dengan wawasan detail dan analitik kemajuan.',
      gradient: 'from-green-600 to-teal-600'
    },
    {
      icon: <FontAwesomeIcon icon={faUserGraduate} />,
      title: 'Pembelajaran Kolaboratif',
      description: 'Hubungkan guru dan siswa dalam lingkungan belajar yang mulus.',
      gradient: 'from-orange-600 to-red-600'
    },
    {
      icon: <FontAwesomeIcon icon={faShieldAlt} />,
      title: 'Platform Aman',
      description: 'Data Anda dilindungi dengan langkah-langkah keamanan tingkat perusahaan.',
      gradient: 'from-indigo-600 to-purple-600'
    },
    {
      icon: <FontAwesomeIcon icon={faBolt} />,
      title: 'Sangat Cepat',
      description: 'Rasakan kinerja super cepat dengan platform yang dioptimalkan.',
      gradient: 'from-yellow-600 to-orange-600'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Guru SMA',
      content: 'ExamExpert AI telah merevolusi cara saya membuat dan mengelola ujian. Soal-soal yang dihasilkan AI sangat relevan dan menghemat waktu kerja saya berjam-jam.',
      avatar: 'SJ',
      rating: 5,
      icon: <FontAwesomeIcon icon={faStar} />,
      bgGradient: 'from-pink-500 to-purple-600'
    },
    {
      name: 'Michael Chen',
      role: 'Profesor Universitas',
      content: 'Analitik yang disediakan oleh platform ini membantu saya memahami siswa dengan lebih baik dan meningkatkan metode pengajaran saya secara signifikan.',
      avatar: 'MC',
      rating: 5,
      icon: <FontAwesomeIcon icon={faHeart} />,
      bgGradient: 'from-blue-500 to-indigo-600'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Siswa',
      content: 'Mengerjakan kuis di ExamExpert AI sangat menarik dan membantu saya melacak kemajuan. Antarmukanya intuitif dan mudah digunakan.',
      avatar: 'ER',
      rating: 5,
      icon: <FontAwesomeIcon icon={faThumbsUp} />,
      bgGradient: 'from-green-500 to-teal-600'
    }
  ];

  const stats = [
    { 
      label: 'Pengguna Aktif', 
      value: 10000, 
      icon: <FontAwesomeIcon icon={faUserGraduate} />,
      gradient: 'from-blue-600 to-purple-600'
    },
    { 
      label: 'Kuis Dibuat', 
      value: 50000, 
      icon: <FontAwesomeIcon icon={faRocket} />,
      gradient: 'from-green-600 to-blue-600'
    },
    { 
      label: 'Soal Dihasilkan', 
      value: 500000, 
      icon: <FontAwesomeIcon icon={faMagic} />,
      gradient: 'from-purple-600 to-pink-600'
    },
    { 
      label: 'Tingkat Keberhasilan', 
      value: 98, 
      icon: <FontAwesomeIcon icon={faCrown} />,
      gradient: 'from-yellow-600 to-red-600'
    }
  ];

  return (
    <motion.div 
      className="min-h-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        {/* Floating Background Icons */}
        <div className="absolute inset-0 z-0">
          <motion.div 
            className="absolute top-20 left-10 text-4xl text-primary/20"
            animate={{
              y: [0, -20, 0],
              rotate: [0, 5, 0]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <FontAwesomeIcon icon={faGem} />
          </motion.div>
          <motion.div 
            className="absolute top-40 right-20 text-3xl text-secondary/20"
            animate={{
              y: [0, 15, 0],
              rotate: [0, -5, 0]
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5
            }}
          >
            <FontAwesomeIcon icon={faFire} />
          </motion.div>
          <motion.div 
            className="absolute bottom-40 left-20 text-5xl text-accent/20"
            animate={{
              y: [0, -25, 0],
              rotate: [0, 10, 0]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          >
            <FontAwesomeIcon icon={faStar} />
          </motion.div>
          <motion.div 
            className="absolute top-60 right-10 text-3xl text-success/20"
            animate={{
              y: [0, 20, 0],
              rotate: [0, -8, 0]
            }}
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1.5
            }}
          >
            <FontAwesomeIcon icon={faHeart} />
          </motion.div>
        </div>
        
        <div className="absolute inset-0 opacity-50 z-0"></div>
        <div className="absolute inset-0 opacity-30 z-0"></div>
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <motion.div 
            className="grid lg:grid-cols-2 gap-12 items-center"
            variants={staggerContainer(0.2, 0.3)}
            initial="hidden"
            animate="visible"
          >
            <motion.div 
              className="text-center lg:text-left"
              variants={springUp()}
            >
              <motion.h1 
                className="text-5xl md:text-6xl lg:text-7xl font-bold text-black mb-6 leading-tight"
                variants={fadeInUp(0.1)}
              >
                <motion.span 
                  className="inline-block overflow-hidden h-auto"
                  variants={typewriter(0)}
                >
                  Buat Penilaian
                </motion.span>
                <br />
                <motion.span 
                  className="text-primary inline-block overflow-hidden h-auto"
                  variants={typewriter(0.3)}
                >
                  Berbasis AI
                </motion.span>
                <br />
                <motion.span 
                  className="inline-block overflow-hidden h-auto"
                  variants={typewriter(0.6)}
                >
                  Lebih Cerdas
                </motion.span>
              </motion.h1>
              <motion.p 
                className="text-xl text-gray-700 mb-8 max-w-xl mx-auto lg:mx-0"
                variants={fadeInUp(0.8)}
              >
                Transformasikan pengalaman mengajar Anda dengan pembuatan soal berbasis AI,
                analitik cerdas, dan pengelolaan kuis yang mudah.
              </motion.p>
              <motion.div 
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
                variants={fadeInUp(1)}
              >
                <motion.div
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link 
                    to="/register"
                    className="neo-btn px-8 py-4 bg-accent text-white text-lg font-bold uppercase tracking-wide"
                  >
                    Mulai Gratis
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link 
                    to="/about"
                    className="neo-btn px-8 py-4 bg-primary text-white text-lg font-bold uppercase tracking-wide"
                  >
                    Pelajari Lebih Lanjut
                  </Link>
                </motion.div>
              </motion.div>

              <motion.div 
                className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-12"
                variants={staggerContainer(0.1, 1.2)}
                initial="hidden"
                animate="visible"
              >
                {stats.map((stat, index) => {
                  return (
                    <motion.div 
                      key={index}
                      className={`relative p-6 bg-gradient-to-br ${stat.gradient} text-white neo-btn overflow-hidden group`}
                      variants={statsBounce(index * 0.1)}
                      whileHover={{ 
                        scale: 1.05, 
                        boxShadow: "0 15px 35px rgba(0,0,0,0.3)",
                        transition: { type: "spring", stiffness: 300, damping: 15 }
                      }}
                    >
                      {/* Background Icon */}
                      <div className="absolute -top-2 -right-2 text-6xl opacity-20 group-hover:opacity-30 transition-opacity">
                        {stat.icon}
                      </div>
                      
                      {/* Floating Icon */}
                      <motion.div 
                        className="absolute top-2 left-2 text-xl opacity-70"
                        animate={{
                          y: [0, -5, 0],
                          rotate: [0, 5, 0]
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: index * 0.2
                        }}
                      >
                        {stat.icon}
                      </motion.div>
                      
                      <div className="relative z-10">
                        <div className="text-3xl font-bold mb-1">
                          {stat.label === 'Tingkat Keberhasilan' ? (
                            <Counter end={stat.value} suffix="%" />
                          ) : (
                            <Counter end={stat.value} useGrouping={true} />
                          )}
                        </div>
                        <div className="text-sm font-medium opacity-90">{stat.label}</div>
                      </div>
                      
                      {/* Shine Effect */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </motion.div>

            <motion.div 
              className="relative"
              variants={floatAnimation}
              initial="initial"
              animate="animate"
            >
              <motion.div 
                className="w-full h-[500px] bg-gradient-to-br from-white to-gray-100 rounded-3xl neo-btn overflow-hidden 
                    transform rotate-1 hover:rotate-0 transition-transform duration-300 relative group"
                whileHover={{ 
                  scale: 1.02, 
                  rotate: 0,
                  transition: { type: "spring", stiffness: 300, damping: 20 }
                }}
              >
                {/* Glowing Border Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary via-secondary to-accent opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-3xl"></div>
                
                {/* Image Container */}
                <div className="relative w-full h-full">
                  <img 
                    src="/image/hero.png" 
                    alt="ExamExpert AI Platform"
                    className="w-full h-full object-cover rounded-3xl"
                  />
                  
                  {/* Overlay with Icons */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl"></div>
                  
                  {/* Floating Icons on Image */}
                  <motion.div 
                    className="absolute top-8 right-8 text-3xl text-primary"
                    animate={{
                      y: [0, -10, 0],
                      rotate: [0, 15, 0]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <FontAwesomeIcon icon={faMagic} />
                  </motion.div>
                  
                  <motion.div 
                    className="absolute bottom-8 left-8 text-2xl text-accent"
                    animate={{
                      y: [0, 8, 0],
                      rotate: [0, -10, 0]
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.5
                    }}
                  >
                    <FontAwesomeIcon icon={faChartLine} />
                  </motion.div>
                </div>
              </motion.div>
              
              {/* Enhanced Bottom Badge */}
              <motion.div 
                className="absolute -bottom-6 -left-6 w-24 h-24 bg-gradient-to-br from-accent to-accent-dark text-white neo-btn
                    flex items-center justify-center group overflow-hidden"
                initial={{ scale: 0, rotate: -10 }}
                animate={{ 
                  scale: 1, 
                  rotate: 0,
                  transition: { 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 15,
                    delay: 0.5
                  }
                }}
                whileHover={{ 
                  scale: 1.1, 
                  rotate: 5,
                  transition: { type: "spring", stiffness: 300, damping: 15 }
                }}
              >
                <motion.div
                  animate={{
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <FontAwesomeIcon icon={faBolt} className="w-8 h-8" />
                </motion.div>
                
                {/* Pulse Effect */}
                <div className="absolute inset-0 bg-accent opacity-0 group-hover:opacity-30 transition-opacity duration-300 rounded-lg"></div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 border-y border-gray-200 relative">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAiIGhlaWdodD0iMzAiIHZpZXdCb3g9IjAgMCAzMCAzMCIgeG1zbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTUgMHYzME0wIDE1aDMwIiBzdHJva2U9IiMwMDAiIHN0cm9rZS1vcGFjaXR5PSIuMDUiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPjwvc3ZnPg==')] opacity-40 z-0"></div>
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div 
              className="inline-block px-6 py-2 bg-primary text-white neo-btn mb-4 transform -rotate-1"
              whileHover={{ 
                scale: 1.05, 
                rotate: 1,
                transition: { type: "spring", stiffness: 300, damping: 15 }
              }}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-0">
                Fitur Unggulan
              </h2>
            </motion.div>
            <motion.p 
              className="text-xl text-gray-700 max-w-3xl mx-auto"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              Semua yang Anda butuhkan untuk membuat, mengelola, dan menganalisis penilaian
              dengan kekuatan kecerdasan buatan.
            </motion.p>
          </motion.div>

          <motion.div 
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            {features.map((feature, index) => {
              return (
                <motion.div 
                  key={index}
                  className={`relative p-8 bg-gradient-to-br ${feature.gradient} text-white neo-btn group overflow-hidden`}
                  variants={springUp(index * 0.05)}
                  whileHover={{ 
                    scale: 1.03, 
                    boxShadow: "0 15px 35px rgba(0,0,0,0.3)",
                    transition: { type: "spring", stiffness: 300, damping: 15 }
                  }}
                >
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full transform translate-x-16 -translate-y-16"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full transform -translate-x-12 translate-y-12"></div>
                  </div>
                  
                  {/* Icon Container */}
                  <motion.div 
                    className="relative w-20 h-20 bg-white/20 backdrop-blur-sm border border-white/30
                      flex items-center justify-center mb-6 neo-btn group-hover:bg-white/30 transition-all duration-300"
                    initial={{ scale: 0.8, rotate: -5 }}
                    whileInView={{ 
                      scale: 1, 
                      rotate: 0,
                      transition: { 
                        type: "spring",
                        stiffness: 300,
                        damping: 15,
                        delay: index * 0.05 + 0.3
                      }
                    }}
                    viewport={{ once: true }}
                    whileHover={{ 
                      scale: 1.1, 
                      rotate: 5,
                      transition: { type: "spring", stiffness: 300, damping: 15 }
                    }}
                  >
                    <motion.div
                      className="text-3xl text-white"
                      animate={{
                        y: [0, -2, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.3
                      }}
                    >
                      {feature.icon}
                    </motion.div>
                  </motion.div>
                  
                  <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
                    <p className="text-white/90 leading-relaxed">{feature.description}</p>
                  </div>
                  
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent 
                    transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out"></div>
                  
                  {/* Corner Accent */}
                  <div className="absolute top-4 right-4 w-2 h-2 bg-white/50 rounded-full group-hover:scale-150 transition-transform duration-300"></div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 relative bg-gray-100">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgeG1zbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9Ii4wNSIgZmlsbC1ydWxlPSJldmVub2RkIj48Y2lyY2xlIGN4PSIxMCIgY3k9IjEwIiByPSIyIi8+PC9nPjwvc3ZnPg==')] opacity-50 z-0"></div>
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div 
              className="inline-block px-6 py-2 bg-secondary text-white neo-btn mb-4 transform rotate-1"
              whileHover={{ 
                scale: 1.05, 
                rotate: -1,
                transition: { type: "spring", stiffness: 300, damping: 15 }
              }}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-0">
                Apa Kata Pengguna Kami
              </h2>
            </motion.div>
            <motion.p 
              className="text-xl text-gray-700"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              Dipercaya oleh ribuan pendidik dan siswa di seluruh dunia
            </motion.p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-3 gap-8"
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            {testimonials.map((testimonial, index) => {
              return (
                <motion.div 
                  key={index}
                  className={`relative p-8 bg-gradient-to-br ${testimonial.bgGradient} text-white neo-btn group overflow-hidden`}
                  variants={fadeInUp(index * 0.1)}
                  whileHover={{ 
                    scale: 1.03, 
                    boxShadow: "0 15px 35px rgba(0,0,0,0.3)",
                    transition: { type: "spring", stiffness: 300, damping: 15 }
                  }}
                >
                  {/* Background Decoration */}
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full transform translate-x-10 -translate-y-10"></div>
                  <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full transform -translate-x-8 translate-y-8"></div>
                  
                  {/* Rating Stars */}
                  <motion.div 
                    className="flex mb-4"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ 
                      opacity: 1, 
                      x: 0,
                      transition: { delay: index * 0.1 + 0.2, duration: 0.5 }
                    }}
                    viewport={{ once: true }}
                  >
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="text-yellow-300 text-lg mr-1"
                        initial={{ scale: 0 }}
                        whileInView={{ 
                          scale: 1,
                          transition: { 
                            delay: index * 0.1 + 0.3 + (i * 0.1),
                            type: "spring",
                            stiffness: 300,
                            damping: 15
                          }
                        }}
                        viewport={{ once: true }}
                      >
                        <FontAwesomeIcon icon={faStar} />
                      </motion.div>
                    ))}
                  </motion.div>
                  
                  {/* Testimonial Content */}
                  <motion.p 
                    className="text-white/95 mb-6 leading-relaxed relative z-10"
                    initial={{ opacity: 0 }}
                    whileInView={{ 
                      opacity: 1,
                      transition: { delay: index * 0.1 + 0.5, duration: 0.5 }
                    }}
                    viewport={{ once: true }}
                  >
                    "{testimonial.content}"
                  </motion.p>
                  
                  {/* Author Info */}
                  <motion.div 
                    className="flex items-center relative z-10"
                    initial={{ x: -20, opacity: 0 }}
                    whileInView={{ 
                      x: 0, 
                      opacity: 1,
                      transition: { delay: index * 0.1 + 0.7, duration: 0.5 }
                    }}
                    viewport={{ once: true }}
                  >
                    <motion.div 
                      className="w-12 h-12 bg-white/20 backdrop-blur-sm border border-white/30
                        flex items-center justify-center text-lg font-bold neo-btn mr-4 group-hover:bg-white/30 transition-all duration-300"
                      whileHover={{ 
                        scale: 1.1,
                        transition: { type: "spring", stiffness: 300, damping: 15 }
                      }}
                    >
                      {testimonial.avatar}
                    </motion.div>
                    <div>
                      <div className="font-bold text-white">{testimonial.name}</div>
                      <div className="text-white/80 text-sm">{testimonial.role}</div>
                    </div>
                    
                    {/* Floating Icon */}
                    <motion.div 
                      className="ml-auto text-2xl text-white/60"
                      animate={{
                        y: [0, -5, 0],
                        rotate: [0, 5, 0]
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.5
                      }}
                    >
                      {testimonial.icon}
                    </motion.div>
                  </motion.div>
                  
                  {/* Shine Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent 
                    transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out"></div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 relative bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <motion.div 
            className="absolute top-20 left-10 w-2 h-2 bg-accent rounded-full"
            animate={{
              scale: [1, 2, 1],
              opacity: [0.3, 0.8, 0.3]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute top-40 right-20 w-3 h-3 bg-primary rounded-full"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.4, 0.9, 0.4]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          />
          <motion.div 
            className="absolute bottom-32 left-1/4 w-1 h-1 bg-secondary rounded-full"
            animate={{
              scale: [1, 3, 1],
              opacity: [0.2, 0.7, 0.2]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2
            }}
          />
        </div>

        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div 
              className="inline-block px-8 py-3 bg-gradient-to-r from-accent to-accent-dark text-white neo-btn mb-6 transform -rotate-1"
              whileHover={{ 
                scale: 1.05, 
                rotate: 1,
                transition: { type: "spring", stiffness: 300, damping: 15 }
              }}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-0 flex items-center gap-3">
                <FontAwesomeIcon icon={faCrown} className="text-yellow-400" />
                Mengapa Memilih ExamExpert AI?
              </h2>
            </motion.div>
            <motion.p 
              className="text-xl text-gray-300 max-w-3xl mx-auto"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              Bergabunglah dengan ribuan pendidik yang mempercayai platform kami untuk kebutuhan penilaian mereka
            </motion.p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            {[
              {
                icon: <FontAwesomeIcon icon={faGem} />,
                title: "Kualitas Premium",
                description: "Platform kelas perusahaan dengan fitur terbaik",
                accent: "text-purple-400"
              },
              {
                icon: <FontAwesomeIcon icon={faFire} />,
                title: "Sangat Cepat",
                description: "Kinerja super cepat untuk pengalaman yang mulus",
                accent: "text-orange-400"
              },
              {
                icon: <FontAwesomeIcon icon={faHeart} />,
                title: "Disukai Pengguna",
                description: "Dinilai 5 bintang oleh pendidik di seluruh dunia",
                accent: "text-red-400"
              },
              {
                icon: <FontAwesomeIcon icon={faRocket} />,
                title: "Terus Berkembang",
                description: "Pembaruan dan fitur baru secara berkelanjutan",
                accent: "text-blue-400"
              }
            ].map((item, index) => (
              <motion.div 
                key={index}
                className="text-center group"
                variants={springUp(index * 0.1)}
                whileHover={{ 
                  scale: 1.05,
                  transition: { type: "spring", stiffness: 300, damping: 15 }
                }}
              >
                <motion.div 
                  className={`w-20 h-20 mx-auto mb-4 bg-gray-800 border-2 border-gray-700 group-hover:border-gray-600
                    flex items-center justify-center neo-btn text-3xl ${item.accent} group-hover:bg-gray-700 transition-all duration-300`}
                  animate={{
                    y: [0, -5, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: index * 0.5
                  }}
                >
                  {item.icon}
                </motion.div>
                <h3 className="text-xl font-bold mb-2 text-white">{item.title}</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors duration-300">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-20 relative bg-gradient-to-br from-primary to-secondary overflow-hidden">
        <div className="absolute inset-0">
          <motion.div 
            className="absolute top-10 right-10 text-6xl text-white/10"
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            <FontAwesomeIcon icon={faGem} />
          </motion.div>
          <motion.div 
            className="absolute bottom-10 left-10 text-4xl text-white/10"
            animate={{
              rotate: [360, 0],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            <FontAwesomeIcon icon={faStar} />
          </motion.div>
        </div>

        <div className="container mx-auto px-4 max-w-4xl relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
          >
            <motion.h2 
              className="text-4xl md:text-6xl font-bold text-white mb-6"
              animate={{
                backgroundPosition: ["0%", "100%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              Siap Mengubah Cara Mengajar Anda?
            </motion.h2>
            <motion.p 
              className="text-xl text-white/90 mb-8 max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              Bergabunglah dengan ribuan pendidik yang membuat penilaian lebih cerdas dengan alat berbasis AI
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <motion.div
                whileHover={{ 
                  scale: 1.05, 
                  boxShadow: "0 15px 35px rgba(0,0,0,0.3)",
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Link 
                    to="/register"
                    className="neo-btn px-8 py-4 bg-accent hover:bg-accent-dark text-white text-lg font-bold uppercase tracking-wide
                    flex items-center gap-3 transition-all duration-300"
                  >
                    <FontAwesomeIcon icon={faRocket} />
                    Mulai Uji Coba Gratis
                  </Link>
              </motion.div>
              <motion.div
                whileHover={{ 
                  scale: 1.05, 
                  boxShadow: "0 15px 35px rgba(0,0,0,0.2)",
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Link 
                    to="/about"
                    className="neo-btn px-8 py-4 bg-white text-primary text-lg font-bold uppercase tracking-wide
                    flex items-center gap-3 hover:bg-gray-100 transition-all duration-300"
                  >
                    <FontAwesomeIcon icon={faMagic} />
                    Lihat Demo
                  </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
};

export default LandingPage;
