import React, { useState } from 'react';
import { VideoFeed } from './components/VideoFeed';
import { StatsDashboard } from './components/StatsDashboard';
import { UploadPanel } from './components/UploadPanel';
import { useDetectionWebsocket } from './hooks/useDetectionWebsocket';
import { SettingsPanel } from './components/SettingsPanel';
import type { AppSettings } from './types';
import { ScanFace } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState<'live' | 'upload' | 'settings'>('live');
  const [settings, setSettings] = useState<AppSettings>({ confidence: 0.5, selectedClasses: [] });

  // Connect to the FastAPI websocket endpoint
  const wsUrl = "ws://localhost:8000/ws/webcam";
  const { isConnected, annotatedImage, stats, sendFrame } = useDetectionWebsocket(wsUrl);

  return (
    <div className="min-h-screen bg-background text-textMain flex flex-col">
      {/* Header */}
      <header className="glass-panel rounded-none border-t-0 border-l-0 border-r-0 border-b border-white/5 py-4 px-8 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-xl">
              <ScanFace className="text-primary w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
              VisionTrack AI
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-textMuted">
            <span 
              onClick={() => setActiveTab('live')}
              className={`transition-colors cursor-pointer pb-1 border-b-2 ${activeTab === 'live' ? 'text-primary border-primary' : 'border-transparent hover:text-textMain'}`}
            >
              Live Feed
            </span>
            <span 
              onClick={() => setActiveTab('upload')}
              className={`transition-colors cursor-pointer pb-1 border-b-2 ${activeTab === 'upload' ? 'text-primary border-primary' : 'border-transparent hover:text-textMain'}`}
            >
              Video Upload
            </span>
            <span 
              onClick={() => setActiveTab('settings')}
              className={`transition-colors cursor-pointer pb-1 border-b-2 ${activeTab === 'settings' ? 'text-primary border-primary' : 'border-transparent hover:text-textMain'}`}
            >
              Settings
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-140px)]">
          {/* Left Column: Video Feed (Spans 2 columns on large screens) */}
          <div className="lg:col-span-2 flex flex-col">
            <div className="glass-panel p-6 flex-grow flex flex-col h-full">
              {activeTab === 'live' ? (
                <VideoFeed 
                  onFrame={(img) => sendFrame(img, settings)} 
                  annotatedImage={annotatedImage} 
                  isConnected={isConnected} 
                />
              ) : activeTab === 'upload' ? (
                <UploadPanel />
              ) : (
                <SettingsPanel settings={settings} onSettingsChange={setSettings} />
              )}
            </div>
          </div>

          {/* Right Column: Dashboard */}
          <div className="flex flex-col">
            <div className="h-full">
              <StatsDashboard stats={stats} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
