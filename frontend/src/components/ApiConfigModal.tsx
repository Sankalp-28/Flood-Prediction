import React, { useState, useEffect } from 'react';
import { X, Check, RotateCcw, Link2, Server } from 'lucide-react';
import { DEFAULT_API_URL } from '../services/floodPredictionApi';

interface ApiConfigModalProps {
  isOpen: boolean;
  currentEndpoint: string;
  onSave: (newUrl: string) => void;
  onClose: () => void;
}

export const ApiConfigModal: React.FC<ApiConfigModalProps> = ({
  isOpen,
  currentEndpoint,
  onSave,
  onClose,
}) => {
  const [urlInput, setUrlInput] = useState(currentEndpoint);

  useEffect(() => {
    if (isOpen) {
      setUrlInput(currentEndpoint);
    }
  }, [isOpen, currentEndpoint]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onSave(urlInput.trim());
      onClose();
    }
  };

  const handleResetDefault = () => {
    setUrlInput(DEFAULT_API_URL);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020611]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-config-modal-title"
    >
      <div className="w-full max-w-md bg-[#0D192E] rounded-xl shadow-2xl border border-[#1E355E] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#172847] flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <Server className="w-4 h-4 text-cyan-400" />
            <span id="api-config-modal-title">FastAPI Backend Configuration</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#132444] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div>
            <label
              htmlFor="endpoint"
              className="block text-xs font-semibold text-slate-200 mb-1.5"
            >
              Prediction Endpoint URL
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Link2 className="w-4 h-4" />
              </div>
              <input
                id="endpoint"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="http://127.0.0.1:8000/predict"
                className="w-full pl-9 pr-3 py-2.5 text-xs font-mono rounded-lg border border-[#1E355E] bg-[#071020] text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 focus:border-cyan-400"
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Default endpoint:{' '}
              <code className="font-mono text-cyan-300">{DEFAULT_API_URL}</code>
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-[#081224] border border-[#172847] text-xs text-slate-300 space-y-1">
            <div className="font-medium text-white">Expected Request Format</div>
            <div className="font-mono text-[11px] text-slate-400 break-all">
              POST JSON: &#123; &quot;rainfall_mm&quot;: number, &quot;humidity_pct&quot;: number, &quot;river_level_m&quot;: number &#125;
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-cyan-300 font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to 127.0.0.1:8000</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-[#132444] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Endpoint</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
