import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sliders, Crop, Sparkles, Check, X } from 'lucide-react';

const PhotoEditor = ({ imageSrc, onSave, onCancel }) => {
  const canvasRef = useRef(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [blur, setBlur] = useState(0);
  const [filter, setFilter] = useState('none'); // none, grayscale, sepia, neon, vintage
  const [cropRatio, setCropRatio] = useState('free'); // free, 1:1, 16:9, 4:5
  const [autoEnhance, setAutoEnhance] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;

    img.onload = () => {
      // Set dimensions
      let width = img.width;
      let height = img.height;

      // Fit to reasonable max sizes for editing
      const maxDim = 600;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = (height * maxDim) / width;
          width = maxDim;
        } else {
          width = (width * maxDim) / height;
          height = maxDim;
        }
      }

      // Crop dimension check
      let cropX = 0, cropY = 0, cropWidth = width, cropHeight = height;
      if (cropRatio === '1:1') {
        const size = Math.min(width, height);
        cropX = (width - size) / 2;
        cropY = (height - size) / 2;
        cropWidth = size;
        cropHeight = size;
      } else if (cropRatio === '16:9') {
        const targetHeight = (width * 9) / 16;
        if (targetHeight <= height) {
          cropY = (height - targetHeight) / 2;
          cropHeight = targetHeight;
        } else {
          const targetWidth = (height * 16) / 9;
          cropX = (width - targetWidth) / 2;
          cropWidth = targetWidth;
        }
      } else if (cropRatio === '4:5') {
        const targetWidth = (height * 4) / 5;
        if (targetWidth <= width) {
          cropX = (width - targetWidth) / 2;
          cropWidth = targetWidth;
        } else {
          const targetHeight = (width * 5) / 4;
          cropY = (height - targetHeight) / 2;
          cropHeight = targetHeight;
        }
      }

      canvas.width = cropWidth;
      canvas.height = cropHeight;

      // Draw and apply filters
      ctx.clearRect(0, 0, cropWidth, cropHeight);
      
      // Setup filters string
      let filterString = `brightness(${brightness}%) contrast(${contrast}%) blur(${blur}px)`;
      
      if (filter === 'grayscale') filterString += ' grayscale(100%)';
      else if (filter === 'sepia') filterString += ' sepia(100%)';
      
      ctx.filter = filterString;

      // Draw cropped section
      ctx.drawImage(img, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);

      // Custom Neon filter (Post processing effects on pixels)
      if (filter === 'neon') {
        const imgData = ctx.getImageData(0, 0, cropWidth, cropHeight);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          // Invert colors and boost neon values
          data[i] = 255 - data[i]; // R
          data[i + 1] = 80;        // G
          data[i + 2] = 255;       // B
        }
        ctx.putImageData(imgData, 0, 0);
      } else if (filter === 'vintage') {
        // Warm filter tint
        ctx.fillStyle = 'rgba(245, 158, 11, 0.15)'; // amber tint
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillRect(0, 0, cropWidth, cropHeight);
        ctx.globalCompositeOperation = 'source-over';
      }

      if (autoEnhance) {
        // Auto boost contrast and brightness slightly
        const imgData = ctx.getImageData(0, 0, cropWidth, cropHeight);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, data[i] * 1.1);
          data[i + 1] = Math.min(255, data[i + 1] * 1.15);
          data[i + 2] = Math.min(255, data[i + 2] * 1.05);
        }
        ctx.putImageData(imgData, 0, 0);
      }
    };
  }, [brightness, contrast, blur, filter, cropRatio, autoEnhance, imageSrc]);

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      onSave(dataUrl);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-slate-900 border border-indigo-500/30 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
      >
        {/* Editor Preview Canvas */}
        <div className="flex-1 bg-slate-950 flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-slate-800 min-h-[350px]">
          <canvas ref={canvasRef} className="max-w-full max-h-[50vh] object-contain rounded-lg shadow-lg border border-slate-800" />
        </div>

        {/* Editing Controllers Panel */}
        <div className="w-full md:w-80 p-6 flex flex-col justify-between bg-slate-900 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Sliders size={20} className="text-indigo-400" />
                <span>AI Photo Editor</span>
              </h3>
              <button onClick={onCancel} className="text-slate-400 hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            {/* Auto Enhance */}
            <div className="mb-6">
              <button
                onClick={() => setAutoEnhance(!autoEnhance)}
                className={`w-full py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 border transition font-semibold text-sm ${
                  autoEnhance 
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 border-none text-white shadow-[0_0_15px_rgba(99,102,241,0.3)]' 
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                <Sparkles size={16} />
                <span>Auto AI Enhancement</span>
              </button>
            </div>

            {/* Crop Aspect Ratio Selection */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Crop size={14} />
                <span>Aspect Ratio Crop</span>
              </p>
              <div className="grid grid-cols-4 gap-2">
                {['free', '1:1', '16:9', '4:5'].map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setCropRatio(ratio)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium border text-center transition ${
                      cropRatio === ratio
                        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Preset Options */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Preset Filters</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'none', label: 'Original' },
                  { id: 'grayscale', label: 'Noir' },
                  { id: 'sepia', label: 'Vintage' },
                  { id: 'neon', label: 'Neon Cyber' },
                  { id: 'vintage', label: 'Amber Warm' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFilter(f.id)}
                    className={`py-2 px-1 rounded-lg text-xxs font-medium border text-center transition ${
                      filter === f.id
                        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Manual Adjustments Sliders */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Manual Sliders</p>
              
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Brightness</span>
                  <span>{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Contrast</span>
                  <span>{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Blur</span>
                  <span>{blur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={blur}
                  onChange={(e) => setBlur(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 mt-8">
            <button
              onClick={onCancel}
              className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 hover:text-white transition text-sm font-semibold flex items-center justify-center gap-1.5"
            >
              <X size={16} />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition text-sm font-semibold flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
            >
              <Check size={16} />
              <span>Apply</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PhotoEditor;
