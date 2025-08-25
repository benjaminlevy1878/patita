import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { mockGameData } from '../mock';

const HighScores = () => {
  const navigate = useNavigate();
  const [highScores, setHighScores] = useState([]);

  useEffect(() => {
    // Load high scores from localStorage or use mock data
    const savedScores = localStorage.getItem('patita-bros-scores');
    if (savedScores) {
      setHighScores(JSON.parse(savedScores));
    } else {
      setHighScores(mockGameData.highScores);
    }
  }, []);

  const clearScores = () => {
    localStorage.removeItem('patita-bros-scores');
    setHighScores(mockGameData.highScores);
  };

  const returnToMenu = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-600 via-purple-700 to-purple-800 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background stars */}
      <div className="absolute inset-0 z-0">
        <div className="star star-1 absolute top-20 left-20 w-2 h-2 bg-yellow-300 rounded-full"></div>
        <div className="star star-2 absolute top-32 right-32 w-1 h-1 bg-white rounded-full"></div>
        <div className="star star-3 absolute top-48 left-1/3 w-1.5 h-1.5 bg-yellow-200 rounded-full"></div>
        <div className="star star-4 absolute bottom-32 right-20 w-2 h-2 bg-white rounded-full"></div>
        <div className="star star-5 absolute bottom-48 left-20 w-1 h-1 bg-yellow-300 rounded-full"></div>
      </div>

      {/* Main content */}
      <div className="z-10 text-center bg-black bg-opacity-60 rounded-2xl p-8 max-w-md w-full mx-4">
        <h1 className="text-5xl font-bold text-yellow-400 mb-8 drop-shadow-lg">
          🏆 HIGH SCORES
        </h1>

        {/* Scores list */}
        <div className="space-y-4 mb-8">
          {highScores.map((score, index) => (
            <div 
              key={index}
              className={`flex justify-between items-center p-3 rounded-lg ${
                index === 0 ? 'bg-yellow-600' : 
                index === 1 ? 'bg-gray-400' : 
                index === 2 ? 'bg-amber-600' : 'bg-gray-600'
              } text-white`}
            >
              <div className="flex items-center space-x-3">
                <span className="font-bold text-lg">
                  {index === 0 ? '🥇' : 
                   index === 1 ? '🥈' : 
                   index === 2 ? '🥉' : `${index + 1}.`}
                </span>
                <span className="font-semibold">{score.name}</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-lg">{score.score.toLocaleString()}</div>
                <div className="text-xs opacity-80">Level {score.level}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div className="space-y-3">
          <Button 
            onClick={returnToMenu}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 text-lg"
          >
            🏠 BACK TO MENU
          </Button>
          
          <Button 
            onClick={clearScores}
            variant="destructive"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2"
          >
            🗑️ CLEAR SCORES
          </Button>
        </div>

        <div className="mt-6 text-gray-300 text-sm">
          <p>Beat these scores in Patita Bros!</p>
          <p className="text-xs mt-2">Scores are saved locally on your device</p>
        </div>
      </div>

      <style jsx>{`
        .star {
          animation: twinkle 3s ease-in-out infinite;
        }
        .star-1 { animation-delay: 0s; }
        .star-2 { animation-delay: 0.5s; }
        .star-3 { animation-delay: 1s; }
        .star-4 { animation-delay: 1.5s; }
        .star-5 { animation-delay: 2s; }
        
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

export default HighScores;