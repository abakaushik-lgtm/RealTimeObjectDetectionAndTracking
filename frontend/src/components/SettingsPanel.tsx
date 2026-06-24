import React from 'react';
import type { AppSettings } from '../types';
import { Sliders, CheckSquare, Square } from 'lucide-react';

interface SettingsPanelProps {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
}

const COMMON_CLASSES = [
  { id: 0, name: 'Person' },
  { id: 1, name: 'Bicycle' },
  { id: 2, name: 'Car' },
  { id: 3, name: 'Motorcycle' },
  { id: 5, name: 'Bus' },
  { id: 7, name: 'Truck' },
  { id: 15, name: 'Cat' },
  { id: 16, name: 'Dog' },
  { id: 56, name: 'Chair' },
  { id: 63, name: 'Laptop' },
  { id: 67, name: 'Mobile Phone' },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSettingsChange }) => {
  const handleConfidenceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSettingsChange({
      ...settings,
      confidence: parseFloat(e.target.value)
    });
  };

  const toggleClass = (classId: number) => {
    let newClasses = [...settings.selectedClasses];
    
    // If empty array, it means "all classes" by default. Let's initialize to all common classes if we want filtering,
    // or we just add/remove. Let's say empty means no filter.
    // If the user selects one, we populate the array.
    if (newClasses.includes(classId)) {
      newClasses = newClasses.filter(id => id !== classId);
    } else {
      newClasses.push(classId);
    }
    
    onSettingsChange({
      ...settings,
      selectedClasses: newClasses
    });
  };

  // If empty array, let's say "All classes enabled". If any are selected, only those are enabled.
  const isAllEnabled = settings.selectedClasses.length === 0;

  const handleToggleAll = () => {
    if (isAllEnabled) {
      // Toggle to none (or just common classes?)
      onSettingsChange({
        ...settings,
        selectedClasses: COMMON_CLASSES.map(c => c.id) // Select all common
      });
    } else {
      // Clear all -> which means no filter (so everything is detected)
      onSettingsChange({
        ...settings,
        selectedClasses: []
      });
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <Sliders className="text-primary" />
        <h2 className="text-2xl font-bold text-textMain">Settings</h2>
      </div>
      
      <div className="space-y-8 max-w-2xl">
        {/* Confidence Threshold */}
        <div className="glass-panel p-6">
          <div className="flex justify-between mb-4">
            <h3 className="text-lg font-medium">Confidence Threshold</h3>
            <span className="text-primary font-bold">{settings.confidence.toFixed(2)}</span>
          </div>
          <p className="text-textMuted text-sm mb-4">
            Minimum confidence score required for an object to be detected. Higher values reduce false positives.
          </p>
          <input 
            type="range" 
            min="0.1" 
            max="0.95" 
            step="0.05" 
            value={settings.confidence}
            onChange={handleConfidenceChange}
            className="w-full h-2 bg-background rounded-lg appearance-none cursor-pointer accent-primary"
          />
        </div>

        {/* Object Classes Filter */}
        <div className="glass-panel p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">Object Filtering</h3>
            <button 
              onClick={handleToggleAll}
              className="text-sm text-primary hover:text-accent transition-colors"
            >
              {isAllEnabled ? 'Disable All' : 'Reset (Detect All)'}
            </button>
          </div>
          <p className="text-textMuted text-sm mb-6">
            Select which objects you want to detect. If none are selected, all objects will be detected by default.
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {COMMON_CLASSES.map(cls => {
              // If isAllEnabled is true, visually show them as checked (since everything is detected)
              // Or just show actual array state. Let's show actual array state, but if it's empty we can explain it.
              const isSelected = isAllEnabled || settings.selectedClasses.includes(cls.id);
              return (
                <div 
                  key={cls.id}
                  onClick={() => toggleClass(cls.id)}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${isSelected ? 'border-primary bg-primary/10' : 'border-white/5 bg-background/50 hover:bg-background/80'}`}
                >
                  {isSelected ? <CheckSquare className="text-primary" size={20} /> : <Square className="text-textMuted" size={20} />}
                  <span className={isSelected ? 'text-textMain font-medium' : 'text-textMuted'}>{cls.name}</span>
                </div>
              );
            })}
          </div>
          
          {isAllEnabled && (
             <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 text-sm">
               Currently detecting all 80+ object classes supported by YOLO.
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
