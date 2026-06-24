import { useState, useEffect, useRef, useCallback } from 'react';
import type { DetectionResult, TrackingStats } from '../types';

export function useDetectionWebsocket(url: string) {
  const [stats, setStats] = useState<TrackingStats | null>(null);
  const [annotatedImage, setAnnotatedImage] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Initialize websocket connection
    const ws = new WebSocket(url);
    
    ws.onopen = () => {
      console.log('Connected to detection server');
      setIsConnected(true);
    };
    
    ws.onmessage = (event) => {
      try {
        const data: DetectionResult = JSON.parse(event.data);
        setAnnotatedImage(data.image);
        setStats(data.stats);
      } catch (e) {
        console.error('Error parsing websocket message', e);
      }
    };
    
    ws.onclose = () => {
      console.log('Disconnected from detection server');
      setIsConnected(false);
    };
    
    wsRef.current = ws;
    
    return () => {
      ws.close();
    };
  }, [url]);

  const sendFrame = useCallback((base64Image: string, currentSettings: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        image: base64Image,
        settings: currentSettings
      }));
    }
  }, []);

  return {
    isConnected,
    annotatedImage,
    stats,
    sendFrame
  };
}
