import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import GameEngine from './GameEngine';
import { Button } from './ui/button';

const GameScreen = () => {
  const canvasRef = useRef(null);
  const gameEngineRef = useRef(null);
  const navigate = useNavigate();
  const [gameState, setGameState] = useState({
    score: 0,
    lives: 3,
    level: 1,
    isPaused: false,
    gameOver: false
  });

  // Initialize game engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = 800;
      canvas.height = 600;
      
      gameEngineRef.current = new GameEngine(canvas, setGameState);
      gameEngineRef.current.start();
    }

    return () => {
      if (gameEngineRef.current) {
        gameEngineRef.current.stop();
      }
    };
  }, []);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameEngineRef.current) {
        gameEngineRef.current.handleInput(e.key, true);
      }
    };

    const handleKeyRelease = (e) => {
      if (gameEngineRef.current) {
        gameEngineRef.current.handleInput(e.key, false);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    window.addEventListener('keyup', handleKeyRelease);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      window.removeEventListener('keyup', handleKeyRelease);
    };
  }, []);

  const togglePause = useCallback(() => {
    if (gameEngineRef.current) {
      gameEngineRef.current.togglePause();
    }
  }, []);

  const restartGame = useCallback(() => {
    if (gameEngineRef.current) {
      gameEngineRef.current.restart();
    }
  }, []);

  const returnToMenu = useCallback(() => {
    navigate('/');
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-400 to-blue-500 p-4">
      <div className="max-w-4xl mx-auto">
        {/* HUD */}
        <div className="bg-black bg-opacity-80 text-white p-4 rounded-lg mb-4 flex justify-between items-center">
          <div className="flex space-x-6">
            <div>SCORE: <span className="text-yellow-400 font-bold">{gameState.score.toLocaleString()}</span></div>
            <div>LIVES: <span className="text-red-400 font-bold">{'❤️'.repeat(gameState.lives)}</span></div>
            <div>LEVEL: <span className="text-green-400 font-bold">{gameState.level}</span></div>
          </div>
          
          <div className="flex space-x-2">
            <Button onClick={togglePause} variant="secondary" size="sm">
              {gameState.isPaused ? '▶️ RESUME' : '⏸️ PAUSE'}
            </Button>
            <Button onClick={returnToMenu} variant="destructive" size="sm">
              🏠 MENU
            </Button>
          </div>
        </div>

        {/* Game Canvas */}
        <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl">
          <canvas 
            ref={canvasRef}
            className="block mx-auto bg-gradient-to-b from-cyan-300 to-green-400"
            style={{ imageRendering: 'pixelated' }}
          />
          
          {/* Game Over Overlay */}
          {gameState.gameOver && (
            <div className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center">
              <div className="text-center text-white">
                <h2 className="text-6xl font-bold mb-4 text-red-500">GAME OVER</h2>
                <p className="text-2xl mb-6">Final Score: {gameState.score.toLocaleString()}</p>
                <div className="space-x-4">
                  <Button onClick={restartGame} className="bg-green-600 hover:bg-green-700">
                    🔄 TRY AGAIN
                  </Button>
                  <Button onClick={returnToMenu} variant="secondary">
                    🏠 MAIN MENU
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Pause Overlay */}
          {gameState.isPaused && !gameState.gameOver && (
            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
              <div className="text-center text-white">
                <h2 className="text-4xl font-bold mb-4">⏸️ PAUSED</h2>
                <p className="text-lg">Press Resume to continue</p>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Controls reminder */}
        <div className="mt-4 text-center text-white bg-black bg-opacity-50 rounded-lg p-3">
          <p className="text-sm mb-1">🎮 <strong>Controls:</strong></p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>Arrow Keys: Move</div>
            <div>Space: Jump</div>
            <div>X/Z: Fireball (Fire Power)</div>
            <div>C: Pick Up/Throw</div>
            <div>P: Pause Game</div>
            <div>Defeat all enemies & collect coins!</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameScreen;