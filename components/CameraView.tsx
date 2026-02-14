
import React, { useRef, useEffect, useState } from 'react';
import { X, Camera, RefreshCw, Sun } from 'lucide-react';

interface CameraViewProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setError("Impossible d'accéder à la caméra. Vérifiez les permissions.");
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      // We want a square capture usually, but let's capture full and process or just send full
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
        onCapture(canvas.toDataURL('image/jpeg', 0.8));
      }
    }
  };

  const switchCamera = () => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center overflow-hidden">
      {/* Video Stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Camera Overlay Frame */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        {/* Semi-transparent surroundings */}
        <div className="absolute inset-0 bg-black/40"></div>
        
        {/* The Frame */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 border-2 border-emerald-500/50 rounded-3xl overflow-hidden shadow-[0_0_0_1000px_rgba(0,0,0,0.5)]">
          {/* Corner accents */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-xl"></div>
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-xl"></div>
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-xl"></div>
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-xl"></div>
          
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-[1px] bg-emerald-500/20 animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* UI Elements */}
      <div className="absolute top-6 left-0 right-0 px-6 flex justify-between items-center pointer-events-none">
        <button 
          onClick={onClose}
          className="p-3 bg-black/50 backdrop-blur-md rounded-full text-white pointer-events-auto hover:bg-black/70 transition-colors"
        >
          <X size={24} />
        </button>
        <div className="flex items-center gap-2 bg-emerald-600/90 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-bold pointer-events-none animate-bounce">
          <Sun size={14} className="text-yellow-300" />
          Bonne luminosité requise
        </div>
      </div>

      <div className="absolute bottom-12 left-0 right-0 flex flex-col items-center gap-6 px-6">
        <div className="text-white text-center text-sm font-medium drop-shadow-lg px-4 py-2 bg-black/30 rounded-lg backdrop-blur-sm">
          Centrez votre plat dans le cadre pour une analyse précise.
        </div>
        
        <div className="flex items-center justify-around w-full max-w-xs">
          <button 
            onClick={switchCamera}
            className="p-4 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-all"
          >
            <RefreshCw size={24} />
          </button>
          
          <button 
            onClick={captureImage}
            className="w-20 h-20 bg-white rounded-full flex items-center justify-center p-1 shadow-2xl active:scale-95 transition-transform"
          >
            <div className="w-full h-full border-4 border-emerald-600 rounded-full flex items-center justify-center">
              <Camera size={32} className="text-emerald-600" />
            </div>
          </button>

          <div className="w-14"></div> {/* Spacer for symmetry */}
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
      
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 px-10 text-center">
          <div className="bg-white rounded-2xl p-6 space-y-4">
            <p className="text-slate-800 font-bold">{error}</p>
            <button 
              onClick={onClose}
              className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold"
            >
              Retour
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CameraView;
