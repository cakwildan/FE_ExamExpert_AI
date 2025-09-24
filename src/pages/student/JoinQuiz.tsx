import React, { useState } from 'react';
import { Trophy } from 'lucide-react';
import sweetAlert from '../../utils/sweetAlert';
import { api, endpoints } from '../../utils/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { motion } from 'framer-motion';

const JoinQuiz: React.FC = () => {
  const [accessCode, setAccessCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const handleJoinWithCode = async () => {
    if (!accessCode.trim()) {
      sweetAlert.toast.error('Silakan masukkan kode akses');
      return;
    }

    try {
      setIsJoining(true);
      const response = await api.post(endpoints.students.joinQuiz, { accessCode: accessCode.trim() });
      
      if (response.success) {
        if (response.data?.alreadyJoined) {
          sweetAlert.toast.info('Anda sudah bergabung dengan kuis ini. Anda dapat melanjutkan dari tempat Anda terakhir kali.');
        } else {
          sweetAlert.toast.success('Berhasil bergabung dengan kuis!');
        }
        
        // Navigate to the quiz page
        window.location.href = `/student/quiz/${response.data._id || response.data.id}`;
      }
    } catch (error: any) {
      sweetAlert.toast.error(error.message || 'Gagal bergabung dengan kuis');
    } finally {
      setIsJoining(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJoinWithCode();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-4xl font-black uppercase text-brutalist-black border-b-2 border-brutalist-black pb-2">
          Gabung Kuis
        </h1>
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 border-2 border-brutalist-black bg-brutalist-yellow p-2">
            <Trophy className="w-full h-full text-brutalist-black" strokeWidth={3} />
          </div>
        </div>
      </div>

      {/* Join with Access Code */}
      <Card className="p-0 overflow-hidden">
        <div className="border-b-2 border-brutalist-black bg-brutalist-blue p-4">
          <h2 className="text-xl font-black uppercase text-brutalist-black">Masukkan Kode Akses</h2>
        </div>
        <div className="p-6 space-y-6">
          <p className="font-bold text-lg border-l-2 border-brutalist-black pl-3">
            Dapatkan kode akses dari guru Anda dan masukkan di bawah ini untuk bergabung dengan kuis.
          </p>
          
          <div className="space-y-4">
            <Input
              type="text"
              placeholder="Masukkan kode akses kuis"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isJoining}
              className="text-lg"
            />
            <Button
              onClick={handleJoinWithCode}
              disabled={isJoining || !accessCode.trim()}
              className="w-full"
            >
              {isJoining ? 'Bergabung...' : 'Gabung Kuis'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Instructions */}
      <Card className="p-0 overflow-hidden">
        <div className="border-b-2 border-brutalist-black bg-brutalist-green p-4">
          <h3 className="text-xl font-black uppercase text-brutalist-black">Cara Bergabung dengan Kuis</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border-l-2 border-brutalist-black pl-3">
              <div className="font-extrabold uppercase text-brutalist-black mb-2">Step 1:</div>
              <p className="font-bold">Dapatkan kode akses dari guru Anda</p>
            </div>
            <div className="border-l-2 border-brutalist-yellow pl-3">
              <div className="font-extrabold uppercase text-brutalist-black mb-2">Step 2:</div>
              <p className="font-bold">Masukkan kode di kolom di atas</p>
            </div>
            <div className="border-l-2 border-brutalist-pink pl-3">
              <div className="font-extrabold uppercase text-brutalist-black mb-2">Step 3:</div>
              <p className="font-bold">Klik "Gabung Kuis" untuk memulai</p>
            </div>
            <div className="border-l-2 border-brutalist-blue pl-3">
              <div className="font-extrabold uppercase text-brutalist-black mb-2">Note:</div>
              <p className="font-bold">Anda dapat melihat kuis yang diikuti di dasbor</p>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default JoinQuiz;
