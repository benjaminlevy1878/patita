import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';

const MainMenu = () => {
  const navigate = useNavigate();

  const startGame = () => {
    navigate('/game');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-400 via-blue-500 to-blue-600 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated clouds background */}
      <div className="absolute inset-0 z-0">
        <div className="cloud cloud-1 absolute top-20 left-10 w-20 h-12 bg-white rounded-full opacity-80"></div>
        <div className="cloud cloud-2 absolute top-32 right-20 w-16 h-10 bg-white rounded-full opacity-70"></div>
        <div className="cloud cloud-3 absolute top-48 left-1/3 w-24 h-14 bg-white rounded-full opacity-60"></div>
      </div>

      {/* Main content */}
      <div className="z-10 text-center">
        {/* Game title */}
        <div className="mb-8">
          <h1 className="text-8xl font-bold text-white mb-4 tracking-wider transform rotate-2 drop-shadow-lg">
            PATITA
          </h1>
          <h2 className="text-6xl font-bold text-yellow-300 -mt-4 tracking-wider transform -rotate-1 drop-shadow-lg">
            BROS
          </h2>
        </div>

        {/* Character preview */}
        <div className="mb-8">
          <div className="inline-block bg-green-400 rounded-lg p-4 shadow-lg transform hover:scale-105 transition-transform">
            <div className="character-preview w-16 h-20 mx-auto">
              {/* Simple character representation */}
              <div className="bg-red-500 w-12 h-8 rounded-full mx-auto mb-1"></div>
              <div className="bg-blue-600 w-8 h-6 rounded mx-auto mb-1"></div>
              <div className="bg-yellow-600 w-4 h-4 rounded-full ml-6"></div>
            </div>
          </div>
        </div>

        {/* Menu buttons */}
        <div className="space-y-4">
          <Button 
            onClick={startGame}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-8 text-2xl rounded-lg shadow-lg transform hover:scale-105 transition-all"
          >
            START GAME
          </Button>
          
          <div className="flex gap-4 justify-center">
            <Button 
              variant="secondary"
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg shadow-lg"
            >
              OPTIONS
            </Button>
            <Button 
              variant="secondary"
              className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-6 rounded-lg shadow-lg"
            >
              HIGH SCORES
            </Button>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 text-white text-lg">
          <p className="mb-2">🎮 Use ARROW KEYS to move</p>
          <p className="mb-2">🚀 SPACEBAR to jump</p>
          <p className="mb-2">🔥 X/Z for fireballs</p>
          <p className="mb-2">📦 C to pick up & throw enemies</p>
          <p>💎 Defeat all enemies and collect coins!</p>
        </div>
      </div>

      <style jsx>{`
        .cloud {
          animation: float 6s ease-in-out infinite;
        }
        .cloud-1 {
          animation-delay: 0s;
        }
        .cloud-2 {
          animation-delay: 2s;
        }
        .cloud-3 {
          animation-delay: 4s;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-10px) translateX(5px); }
        }
      `}</style>
    </div>
  );
};

export default MainMenu;