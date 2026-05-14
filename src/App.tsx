import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCcw, ListOrdered, History as HistoryIcon, Trophy, Camera, AtSign, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { MISSIONS, type Mission } from './constants';
import { Wheel } from './components/Wheel';
import { CameraView } from './components/CameraView';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Tab = 'home' | 'rank' | 'history';

interface HistoryEntry {
  id: string;
  missionName: string;
  points: number;
  timestamp: number;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [points, setPoints] = useState(0);
  const [spinsLeft, setSpinsLeft] = useState(5);
  const [currentMission, setCurrentMission] = useState<Mission | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fake students data
  const [students] = useState(() => 
    Array.from({ length: 26 }, (_, i) => ({
      id: i + 2,
      name: `학생 ${i + 2}`,
      score: Math.floor(Math.random() * 100),
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=student${i+2}`
    }))
  );

  const handleSpinStart = () => {
    setIsSpinning(true);
    setCurrentMission(null);
    setPhotoPreview(null);
  };

  const handleSpinEnd = (mission: Mission) => {
    setCurrentMission(mission);
    setSpinsLeft(prev => prev - 1);
    setIsSpinning(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    }
  };

  const handleCapture = (dataUrl: string) => {
    setPhotoPreview(dataUrl);
    setIsCameraOpen(false);
  };

  const handleMissionComplete = () => {
    if (!currentMission) return;
    
    const newPoints = points + currentMission.points;
    setPoints(newPoints);
    
    const newEntry: HistoryEntry = {
      id: Math.random().toString(36).substr(2, 9),
      missionName: currentMission.name,
      points: currentMission.points,
      timestamp: Date.now(),
    };
    
    setHistory(prev => [newEntry, ...prev]);
    
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#4f46e5', '#f59e0b', '#10b981']
    });

    setCurrentMission(null);
    if (photoPreview && photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoPreview(null);
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen shadow-2xl relative flex flex-col">
      <AnimatePresence>
        {isCameraOpen && (
          <CameraView 
            onCapture={handleCapture}
            onClose={() => setIsCameraOpen(false)}
          />
        )}
      </AnimatePresence>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      
      {/* Header */}
      <header className="bg-indigo-600 p-6 text-white text-center rounded-b-[2.5rem] shadow-lg shrink-0">
        <h1 className="text-3xl font-title tracking-widest mb-3">우리반 챌린지</h1>
        <div className="flex justify-center gap-3 font-bold text-xs">
          <span className="bg-indigo-800/50 px-3 py-1.5 rounded-full border border-indigo-400/30 backdrop-blur-sm">
            남은 기회: {spinsLeft}회
          </span>
          <span className="bg-yellow-500 px-3 py-1.5 rounded-full shadow-sm text-indigo-900">
            내 점수: {points}P
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.section
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative"
            >
              <div className="py-10">
                <Wheel 
                  onSpinStart={handleSpinStart}
                  onSpinEnd={handleSpinEnd} 
                  disabled={isSpinning || spinsLeft <= 0 || !!currentMission} 
                />
              </div>

              {!currentMission && !isSpinning && (
                <p className="text-center text-gray-400 text-sm mt-8 italic font-medium">
                  중앙의 버튼을 눌러 미션을 뽑으세요!
                </p>
              )}

              {currentMission && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 bg-white/95 rounded-full z-[60] flex flex-col items-center justify-center p-8 text-center border-4 border-indigo-500 shadow-2xl m-4"
                >
                  <button 
                    onClick={() => setCurrentMission(null)}
                    className="absolute top-8 right-8 p-2 text-gray-400 hover:text-gray-600"
                  >
                    <X />
                  </button>

                  <p className="text-indigo-600 font-black text-xs mb-1">MISSION START!</p>
                  <h2 className="text-2xl font-black text-gray-800 mb-6 leading-tight">
                    {currentMission.name}
                    <span className="block text-indigo-500 text-lg">({currentMission.points}P)</span>
                  </h2>

                  <div className="flex gap-3 w-full mb-6">
                    <div 
                      onClick={() => setIsCameraOpen(true)}
                      className={cn(
                        "flex-1 aspect-square bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-gray-100 overflow-hidden",
                        photoPreview && "border-solid border-indigo-500"
                      )}
                    >
                      {!photoPreview ? (
                        <>
                          <Camera className="text-indigo-500 w-8 h-8 mb-2" />
                          <p className="text-[10px] text-gray-400 font-bold uppercase">Open Camera</p>
                        </>
                      ) : (
                        <img 
                          src={photoPreview} 
                          className="w-full h-full object-cover" 
                          alt="Preview"
                        />
                      )}
                    </div>
                    
                    {!photoPreview && (
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 aspect-square bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-gray-100"
                      >
                        <HistoryIcon className="text-gray-300 w-8 h-8 mb-2" />
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Gallery</p>
                      </div>
                    )}
                  </div>

                  {photoPreview && (
                    <motion.button
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      onClick={handleMissionComplete}
                      className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-sm shadow-xl shadow-indigo-200 active:scale-95 transition-transform"
                    >
                      인증 완료 & 점수 받기
                    </motion.button>
                  )}
                </motion.div>
              )}
            </motion.section>
          )}

          {activeTab === 'rank' && (
            <motion.section
              key="rank"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-xl font-black mb-6 flex items-center text-gray-800">
                <Trophy className="text-yellow-500 mr-2 w-6 h-6" /> 
                실시간 27명 랭킹
              </h2>
              <div className="space-y-3">
                {[...students, { id: 1, name: "나 (테스터)", score: points, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=me" }]
                  .sort((a, b) => b.score - a.score)
                  .map((s, i) => (
                    <div 
                      key={s.id}
                      className={cn(
                        "flex items-center p-3 rounded-2xl transition-all shadow-sm border border-transparent",
                        s.id === 1 ? "bg-indigo-50 border-indigo-200" : "bg-white"
                      )}
                    >
                      <span className={cn(
                        "w-8 font-black text-center",
                        i < 3 ? "text-indigo-600 text-xl" : "text-gray-400"
                      )}>
                        {i + 1}
                      </span>
                      <img src={s.avatar} className="w-10 h-10 rounded-full mx-3 bg-gray-100 border border-gray-200 shadow-inner" alt={s.name} />
                      <span className={cn(
                        "flex-1 font-bold",
                        s.id === 1 ? "text-indigo-700" : "text-gray-700"
                      )}>
                        {s.name}
                      </span>
                      <span className="font-black text-indigo-500">{s.score}P</span>
                      <button 
                        onClick={() => alert(`${s.name}님을 태그했습니다!`)}
                        className="ml-3 text-gray-300 hover:text-indigo-500 transition-colors"
                      >
                        <AtSign className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </motion.section>
          )}

          {activeTab === 'history' && (
            <motion.section
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <h2 className="text-xl font-black mb-6 text-gray-800">나의 히스토리</h2>
              {history.length === 0 ? (
                <div className="text-center py-32 text-gray-300">
                  <HistoryIcon className="mx-auto w-12 h-12 mb-4 opacity-20" />
                  <p className="font-bold italic">성공 기록이 없습니다.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map(entry => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      key={entry.id}
                      className="bg-white p-4 rounded-2xl border-2 border-indigo-50 flex justify-between items-center shadow-sm animate-bounce-short"
                    >
                      <div>
                        <p className="font-bold text-gray-800">{entry.missionName}</p>
                        <p className="text-[10px] text-gray-400">
                          {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className="text-indigo-600 font-black">+{entry.points}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="shrink-0 bg-white border-t flex justify-around py-3 px-4 pb-8 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
        <NavButton 
          active={activeTab === 'home'} 
          onClick={() => setActiveTab('home')}
          icon={<RefreshCcw />} 
          label="챌린지" 
        />
        <NavButton 
          active={activeTab === 'rank'} 
          onClick={() => setActiveTab('rank')}
          icon={<ListOrdered />} 
          label="랭킹" 
        />
        <NavButton 
          active={activeTab === 'history'} 
          onClick={() => setActiveTab('history')}
          icon={<HistoryIcon />} 
          label="기록" 
        />
      </nav>
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: { 
  active: boolean; 
  icon: React.ReactNode; 
  label: string;
  onClick: () => void;
}) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all",
        active ? "text-indigo-600 scale-110" : "text-gray-300 hover:text-gray-400"
      )}
    >
      <span className="w-6 h-6">{icon}</span>
      <span className="text-[10px] font-extrabold">{label}</span>
      {active && (
        <motion.div 
          layoutId="nav-pill"
          className="w-1 h-1 bg-indigo-600 rounded-full mt-0.5"
        />
      )}
    </button>
  );
}


