import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, CameraOff, Video } from 'lucide-react';

interface VideoFeedProps {
  onFrame: (base64Image: string) => void;
  annotatedImage: string | null;
  isConnected: boolean;
}

export const VideoFeed: React.FC<VideoFeedProps> = ({ onFrame, annotatedImage, isConnected }) => {
  const webcamRef = useRef<Webcam>(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isActive && isConnected) {
      // Send frame every ~60ms (~16 FPS target for processing to not overwhelm)
      // Actually, YOLOv8 nano can do 30+ FPS, we can try 33ms (30 FPS)
      interval = setInterval(() => {
        if (webcamRef.current) {
          const imageSrc = webcamRef.current.getScreenshot();
          if (imageSrc) {
            onFrame(imageSrc);
          }
        }
      }, 33);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isConnected, onFrame]);

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Video className="text-primary" /> Live Detection Feed
        </h2>
        
        <button
          onClick={() => setIsActive(!isActive)}
          className={isActive ? "btn-danger" : "btn-primary"}
        >
          {isActive ? <><CameraOff size={18} /> Stop Camera</> : <><Camera size={18} /> Start Camera</>}
        </button>
      </div>

      <div className="relative flex-grow glass-panel overflow-hidden flex items-center justify-center min-h-[480px]">
        {!isActive ? (
          <div className="text-textMuted flex flex-col items-center">
            <CameraOff size={48} className="mb-4 opacity-50" />
            <p>Camera is currently turned off.</p>
            <p className="text-sm opacity-75 mt-2">Click "Start Camera" to begin real-time detection.</p>
          </div>
        ) : (
          <>
            {/* Hidden webcam used only for capture */}
            <div className="hidden">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={{ width: 640, height: 480, facingMode: "user" }}
              />
            </div>
            
            {/* Display the annotated frame from the backend */}
            {annotatedImage ? (
              <img 
                src={annotatedImage} 
                alt="Annotated Tracking Feed" 
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-textMuted animate-pulse-slow">
                <p>Waiting for detection stream...</p>
              </div>
            )}
            
            {/* Status indicators */}
            <div className="absolute top-4 right-4 flex space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${isConnected ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-red-500/20 text-red-400 border border-red-500/50'}`}>
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                {isConnected ? 'Server Connected' : 'Server Disconnected'}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
