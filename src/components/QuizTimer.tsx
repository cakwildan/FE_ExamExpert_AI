import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface QuizTimerProps {
  duration: number; // in minutes
  startTime: string; // ISO string
  onTimeUp: () => void; // callback when time is up
  className?: string;
}

const QuizTimer: React.FC<QuizTimerProps> = ({ 
  duration, 
  startTime, 
  onTimeUp, 
  className = '' 
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isTimeUp, setIsTimeUp] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const start = new Date(startTime);
      const end = new Date(start.getTime() + duration * 60 * 1000); // Add duration in milliseconds
      const now = new Date();
      
      const diffInSeconds = Math.floor((end.getTime() - now.getTime()) / 1000);
      
      if (diffInSeconds <= 0) {
        setTimeLeft(0);
        if (!isTimeUp) {
          setIsTimeUp(true);
          onTimeUp();
        }
        return;
      }
      
      setTimeLeft(diffInSeconds);
    };

    // Calculate initial time
    calculateTimeLeft();

    // Update every second
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [duration, startTime, onTimeUp, isTimeUp]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    const totalSeconds = duration * 60;
    const remainingPercentage = (timeLeft / totalSeconds) * 100;
    
    if (remainingPercentage <= 10) return 'text-brutalist-black bg-brutalist-pink border-brutalist-black';
    if (remainingPercentage <= 25) return 'text-brutalist-black bg-brutalist-yellow border-brutalist-black';
    return 'text-brutalist-black bg-brutalist-green border-brutalist-black';
  };

  const getProgressPercentage = () => {
    const totalSeconds = duration * 60;
    return Math.max(0, Math.min(100, (timeLeft / totalSeconds) * 100));
  };

  if (duration <= 0) {
    return null; // No timer for unlimited quizzes
  }

  return (
    <div className={`fixed top-4 right-4 z-50 ${className}`}>
      {/* Desktop/Tablet Layout */}
      <div className={`
        hidden sm:flex items-center space-x-3 px-4 py-3 border-4 shadow-brutalist
        ${getTimeColor()}
        transition-all duration-300 hover:translate-x-1 hover:translate-y-1 hover:shadow-none
      `}>
        <div className="p-2 border-2 border-brutalist-black bg-brutalist-black">
          <Clock size={20} className="text-brutalist-white" />
        </div>
        <div className="flex flex-col">
          <div className="text-xl font-black font-mono tracking-wider">
            {formatTime(timeLeft)}
          </div>
          <div className="text-xs font-bold uppercase tracking-wide opacity-80">
            Waktu Tersisa
          </div>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className={`
        sm:hidden flex flex-col items-center px-3 py-2 border-4 shadow-brutalist
        ${getTimeColor()}
        transition-all duration-300
      `}>
        <div className="flex items-center space-x-2 mb-1">
          <div className="p-1 border-2 border-brutalist-black bg-brutalist-black">
            <Clock size={16} className="text-brutalist-white" />
          </div>
          <div className="text-lg font-black font-mono tracking-wider">
            {formatTime(timeLeft)}
          </div>
        </div>
        <div className="text-xs font-bold uppercase tracking-wide opacity-80">
          Waktu Tersisa
        </div>
      </div>
      
      {/* Enhanced Progress bar */}
      <div className="w-full bg-brutalist-gray border-2 border-brutalist-black h-2 mt-2 shadow-brutalist-sm">
        <div 
          className={`
            h-full transition-all duration-1000 ease-linear border-r-2 border-brutalist-black
            ${timeLeft / (duration * 60) <= 0.1 ? 'bg-brutalist-pink' : 
              timeLeft / (duration * 60) <= 0.25 ? 'bg-brutalist-yellow' : 'bg-brutalist-green'}
          `}
          style={{ width: `${getProgressPercentage()}%` }}
        ></div>
      </div>
      
      {/* Warning message when time is low */}
      {timeLeft <= duration * 6 && timeLeft > 0 && ( // Last 10% of time
        <div className="mt-3 px-2 py-1 bg-brutalist-pink border-2 border-brutalist-black text-brutalist-black text-xs font-bold text-center animate-pulse shadow-brutalist-sm">
          <span className="hidden sm:inline">⚠️ CEPAT! WAKTU HAMPIR HABIS!</span>
          <span className="sm:hidden">⚠️ WAKTU SEDIKIT!</span>
        </div>
      )}
      
      {/* Time milestone alerts */}
      {timeLeft === 300 && ( // 5 minutes left
        <div className="mt-2 px-2 py-1 bg-brutalist-yellow border-2 border-brutalist-black text-brutalist-black text-xs font-bold text-center">
          <span className="hidden sm:inline">🕐 5 MENIT TERSISA</span>
          <span className="sm:hidden">🕐 5 MENIT</span>
        </div>
      )}
      
      {timeLeft === 60 && ( // 1 minute left
        <div className="mt-2 px-2 py-1 bg-brutalist-pink border-2 border-brutalist-black text-brutalist-black text-xs font-bold text-center animate-bounce">
          <span className="hidden sm:inline">⏰ MENIT TERAKHIR!</span>
          <span className="sm:hidden">⏰ 1 MENIT!</span>
        </div>
      )}
    </div>
  );
};

export default QuizTimer;
