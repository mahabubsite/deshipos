import React, { useEffect, useRef, useState } from 'react';
import { X, Camera, Zap } from 'lucide-react';

interface ScannerModalProps {
  onClose: () => void;
  onScan: (code: string) => void;
}

const ScannerModal: React.FC<ScannerModalProps> = ({ onClose, onScan }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stream: MediaStream | null = null;
    
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setError('Camera access denied or unavailable.');
        console.error(err);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleSimulateScan = () => {
      // In a real app, we would use a library like QuaggaJS to decode the video stream.
      // Here we simulate a successful scan of a demo product.
      onScan('890001'); // Matches Pasta Bolognese
      onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-4 animate-in fade-in">
      <button onClick={onClose} className="absolute top-6 right-6 text-white hover:text-gray-300">
        <X size={32} />
      </button>

      <div className="w-full max-w-md bg-black rounded-3xl overflow-hidden relative shadow-2xl border border-gray-800">
        <div className="aspect-[3/4] relative bg-gray-900">
             {!error ? (
                 <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover"
                 />
             ) : (
                 <div className="flex items-center justify-center h-full text-white text-center p-6">
                    <p>{error}</p>
                 </div>
             )}
             
             {/* Scanner Overlay */}
             <div className="absolute inset-0 border-[40px] border-black/50 flex items-center justify-center">
                 <div className="w-64 h-40 border-2 border-blue-500 rounded-xl relative animate-pulse">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-0.5 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] top-[50%]"></div>
                 </div>
             </div>
        </div>

        <div className="p-6 bg-gray-900 text-center">
            <h3 className="text-white font-bold text-lg mb-2">Scan Product Barcode</h3>
            <p className="text-gray-400 text-sm mb-6">Align the barcode within the frame</p>
            
            <button 
                onClick={handleSimulateScan}
                className="flex items-center justify-center gap-2 w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
            >
                <Camera size={20} />
                <span className="flex items-center gap-1">Capture <span className="text-xs font-normal opacity-70">(Simulated)</span></span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default ScannerModal;