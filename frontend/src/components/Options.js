import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Label } from './ui/label';

const Options = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    musicVolume: 70,
    sfxVolume: 80,
    fullscreen: false,
    showFPS: false,
    difficulty: 'normal', // easy, normal, hard
    graphicsQuality: 'high', // low, medium, high
    controlScheme: 'arrows' // arrows, wasd
  });

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('patita-bros-settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('patita-bros-settings', JSON.stringify(newSettings));
  };

  const resetToDefaults = () => {
    const defaultSettings = {
      musicVolume: 70,
      sfxVolume: 80,
      fullscreen: false,
      showFPS: false,
      difficulty: 'normal',
      graphicsQuality: 'high',
      controlScheme: 'arrows'
    };
    setSettings(defaultSettings);
    localStorage.setItem('patita-bros-settings', JSON.stringify(defaultSettings));
  };

  const returnToMenu = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-600 via-indigo-700 to-indigo-800 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background gears animation */}
      <div className="absolute inset-0 z-0 opacity-10">
        <div className="gear gear-1 absolute top-20 left-20"></div>
        <div className="gear gear-2 absolute top-40 right-20"></div>
        <div className="gear gear-3 absolute bottom-20 left-1/4"></div>
        <div className="gear gear-4 absolute bottom-40 right-1/3"></div>
      </div>

      {/* Main content */}
      <div className="z-10 text-center bg-black bg-opacity-70 rounded-2xl p-8 max-w-lg w-full mx-4">
        <h1 className="text-5xl font-bold text-blue-300 mb-8 drop-shadow-lg">
          ⚙️ OPTIONS
        </h1>

        {/* Settings sections */}
        <div className="space-y-6 text-left">
          {/* Audio Settings */}
          <div className="bg-gray-800 rounded-lg p-4">
            <h3 className="text-xl font-semibold text-white mb-4">🔊 Audio Settings</h3>
            
            <div className="space-y-4">
              <div>
                <Label className="text-gray-300 mb-2 block">Music Volume: {settings.musicVolume}%</Label>
                <Slider
                  value={[settings.musicVolume]}
                  onValueChange={(value) => updateSetting('musicVolume', value[0])}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>
              
              <div>
                <Label className="text-gray-300 mb-2 block">Sound Effects Volume: {settings.sfxVolume}%</Label>
                <Slider
                  value={[settings.sfxVolume]}
                  onValueChange={(value) => updateSetting('sfxVolume', value[0])}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Graphics Settings */}
          <div className="bg-gray-800 rounded-lg p-4">
            <h3 className="text-xl font-semibold text-white mb-4">🎨 Graphics Settings</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-gray-300">Fullscreen Mode</Label>
                <Switch
                  checked={settings.fullscreen}
                  onCheckedChange={(checked) => updateSetting('fullscreen', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label className="text-gray-300">Show FPS Counter</Label>
                <Switch
                  checked={settings.showFPS}
                  onCheckedChange={(checked) => updateSetting('showFPS', checked)}
                />
              </div>
              
              <div>
                <Label className="text-gray-300 mb-2 block">Graphics Quality</Label>
                <select 
                  value={settings.graphicsQuality}
                  onChange={(e) => updateSetting('graphicsQuality', e.target.value)}
                  className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
                >
                  <option value="low">Low (Better Performance)</option>
                  <option value="medium">Medium (Balanced)</option>
                  <option value="high">High (Better Quality)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Gameplay Settings */}
          <div className="bg-gray-800 rounded-lg p-4">
            <h3 className="text-xl font-semibold text-white mb-4">🎮 Gameplay Settings</h3>
            
            <div className="space-y-4">
              <div>
                <Label className="text-gray-300 mb-2 block">Difficulty Level</Label>
                <select 
                  value={settings.difficulty}
                  onChange={(e) => updateSetting('difficulty', e.target.value)}
                  className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
                >
                  <option value="easy">Easy (More Lives, Slower Enemies)</option>
                  <option value="normal">Normal (Standard Experience)</option>
                  <option value="hard">Hard (Fewer Lives, Faster Enemies)</option>
                </select>
              </div>
              
              <div>
                <Label className="text-gray-300 mb-2 block">Control Scheme</Label>
                <select 
                  value={settings.controlScheme}
                  onChange={(e) => updateSetting('controlScheme', e.target.value)}
                  className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
                >
                  <option value="arrows">Arrow Keys + Space</option>
                  <option value="wasd">WASD + Space</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-4 mt-8">
          <Button 
            onClick={returnToMenu}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3"
          >
            ✅ SAVE & RETURN
          </Button>
          
          <Button 
            onClick={resetToDefaults}
            variant="secondary"
            className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3"
          >
            🔄 RESET
          </Button>
        </div>

        <div className="mt-4 text-gray-400 text-sm">
          Settings are automatically saved
        </div>
      </div>

      <style jsx>{`
        .gear {
          width: 60px;
          height: 60px;
          border: 6px solid currentColor;
          border-radius: 50%;
          position: relative;
          animation: rotate 10s linear infinite;
        }
        
        .gear::before {
          content: '';
          position: absolute;
          top: -3px;
          left: -3px;
          right: -3px;
          bottom: -3px;
          border: 3px solid transparent;
          border-top-color: currentColor;
          border-radius: 50%;
        }
        
        .gear-1 { color: #4F46E5; animation-direction: normal; }
        .gear-2 { color: #7C3AED; animation-direction: reverse; }
        .gear-3 { color: #2563EB; animation-direction: normal; }
        .gear-4 { color: #059669; animation-direction: reverse; }
        
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Options;