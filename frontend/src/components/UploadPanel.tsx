import React, { useState, useRef } from 'react';
import { UploadCloud, FileVideo, CheckCircle } from 'lucide-react';

export const UploadPanel: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setIsSuccess(false);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (response.ok) {
        setIsSuccess(true);
      } else {
        console.error('Upload failed');
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="glass-panel p-6 flex flex-col items-center justify-center min-h-[300px]">
      <div className="w-full max-w-md">
        <div 
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${file ? 'border-primary bg-primary/5' : 'border-white/20 hover:border-white/40'}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              setFile(e.dataTransfer.files[0]);
              setIsSuccess(false);
            }
          }}
        >
          {isSuccess ? (
            <div className="flex flex-col items-center text-accent animate-pulse-slow">
              <CheckCircle size={48} className="mb-4" />
              <p className="font-medium text-lg">Video uploaded successfully!</p>
              <p className="text-sm opacity-75 mt-2 text-textMuted">Processing has been queued.</p>
              <button 
                onClick={() => { setFile(null); setIsSuccess(false); }}
                className="mt-6 text-primary hover:text-primaryHover transition-colors text-sm font-medium"
              >
                Upload another video
              </button>
            </div>
          ) : (
            <>
              <UploadCloud size={48} className={`mx-auto mb-4 ${file ? 'text-primary' : 'text-textMuted opacity-50'}`} />
              <h3 className="text-lg font-medium mb-2">{file ? file.name : 'Upload a Video File'}</h3>
              <p className="text-sm text-textMuted mb-6">
                {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'Drag and drop your video file here, or click to browse.'}
              </p>
              
              <input 
                type="file" 
                accept="video/*" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
              />
              
              {!file ? (
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-surface hover:bg-surface/80 border border-white/10 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
                >
                  Browse Files
                </button>
              ) : (
                <div className="flex gap-4 justify-center">
                  <button 
                    onClick={() => setFile(null)}
                    className="bg-surface hover:bg-surface/80 border border-white/10 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
                    disabled={isUploading}
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleUpload}
                    className="btn-primary"
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Uploading...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <FileVideo size={18} /> Process Video
                      </span>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
