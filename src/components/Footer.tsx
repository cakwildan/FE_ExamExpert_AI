import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Brain, 
  Heart, 
  Mail, 
  Twitter, 
  Github, 
  Linkedin 
} from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 text-white border-t border-gray-700 shadow-lg mt-auto relative">      
      <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900"></div>
      <div className="container mx-auto px-4 max-w-7xl py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 p-2 bg-primary rounded">
              <Brain className="w-8 h-8 text-white" />
              <span className="text-2xl font-bold text-white">ExamExpert AI</span>
            </div>
            <p className="text-gray-300">
              Merevolusi pendidikan melalui alat penilaian bertenaga AI.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-secondary transition-colors">
                <Twitter className="w-6 h-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-secondary transition-colors">
                <Github className="w-6 h-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-secondary transition-colors">
                <Linkedin className="w-6 h-6" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4 p-2 inline-block bg-secondary rounded text-white">Tautan Cepat</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-gray-300 hover:text-secondary transition-colors">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link to="/features" className="text-gray-300 hover:text-secondary transition-colors">
                  Fitur
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-gray-300 hover:text-secondary transition-colors">
                  Harga
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-secondary transition-colors">
                  Kontak
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-lg font-bold mb-4 p-2 inline-block bg-secondary rounded text-white">Dukungan</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/help" className="text-gray-300 hover:text-secondary transition-colors">
                  Pusat Bantuan
                </Link>
              </li>
              <li>
                <Link to="/documentation" className="text-gray-300 hover:text-secondary transition-colors">
                  Dokumentasi
                </Link>
              </li>
              <li>
                <Link to="/tutorials" className="text-gray-300 hover:text-secondary transition-colors">
                  Tutorial
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-gray-300 hover:text-secondary transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-bold mb-4 p-2 inline-block bg-secondary rounded text-white">Hubungi Kami</h3>
            <ul className="space-y-2">
              <li className="flex items-center space-x-2">
                <Mail className="w-5 h-5 text-secondary" />
                <a href="mailto:support@examexpert.wibudev.moe" className="text-gray-300 hover:text-secondary transition-colors">
                  support@examexpert.wibudev.moe
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <Heart className="w-5 h-5 text-accent" />
                <span className="text-gray-300">Dibuat dengan cinta</span>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="border-t border-white/20 mt-12 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} ExamExpert AI. Hak cipta dilindungi undang-undang.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
