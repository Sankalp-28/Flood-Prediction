import React, { useState } from 'react';
import {
  AlertCircle,
  Terminal,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from 'lucide-react';
import { ApiErrorDetails } from '../types/prediction';

interface ErrorAlertProps {
  error: ApiErrorDetails | null;
  apiEndpoint: string;
  onRetry: () => void;
  onDismiss: () => void;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  error,
  apiEndpoint,
  onRetry,
  onDismiss,
}) => {
  const [showTroubleshooting, setShowTroubleshooting] = useState(false);

  if (!error) return null;

  return (
    <div className="rounded-xl border border-rose-500/40 bg-rose-950/35 p-5">
      <div className="flex items-start gap-3.5">
        <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-400/25 text-rose-400 shrink-0 mt-0.5">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-rose-200">
              {error.isNetworkError ? 'Connection Error' : 'Backend API Error'}
            </h4>
            {error.status && (
              <span className="text-xs font-mono font-medium text-rose-300">
                HTTP {error.status}
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-rose-200/90 font-medium">
            {error.message}
          </p>

          {error.detail && (
            <p className="mt-2 text-xs text-rose-200/80 font-mono bg-[#081224] p-2.5 rounded-lg border border-rose-500/25 break-words">
              {error.detail}
            </p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Request</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTroubleshooting(!showTroubleshooting)}
              className="min-h-[36px] inline-flex items-center gap-1.5 text-xs text-rose-200 hover:text-white font-medium cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {showTroubleshooting ? 'Hide FastAPI Checklist' : 'Troubleshooting Checklist'}
              </span>
              {showTroubleshooting ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onDismiss}
              className="text-xs text-rose-300 hover:text-white underline ml-auto cursor-pointer"
            >
              Dismiss
            </button>
          </div>

          {showTroubleshooting && (
            <div className="mt-4 pt-3 border-t border-rose-500/25 text-xs text-slate-300 space-y-3 bg-[#091326] p-4 rounded-lg border border-[#1B2F52]">
              <div className="flex items-center gap-1.5 font-semibold text-white">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span>FastAPI Local Server Checklist</span>
              </div>
              <ol className="list-decimal list-inside space-y-2.5 text-slate-300 leading-relaxed">
                <li>
                  <strong className="text-white">Start the backend:</strong> Verify your FastAPI server is running on port 8000:
                  <div className="mt-1.5 font-mono text-[11px] bg-[#050B16] border border-[#172847] text-cyan-300 p-2.5 rounded-lg overflow-x-auto">
                    uvicorn main:app --reload --host 127.0.0.1 --port 8000
                  </div>
                </li>
                <li>
                  <strong className="text-white">Enable CORS in FastAPI:</strong> Web browsers block cross-origin requests unless CORS middleware is enabled:
                  <div className="mt-1.5 font-mono text-[11px] bg-[#050B16] border border-[#172847] text-slate-200 p-2.5 rounded-lg overflow-x-auto">
                    <span className="text-slate-400"># In backend/main.py:</span>
                    <br />
                    from fastapi.middleware.cors import CORSMiddleware
                    <br />
                    app.add_middleware(
                    <br />
                    &nbsp;&nbsp;CORSMiddleware,
                    <br />
                    &nbsp;&nbsp;allow_origins=[&quot;*&quot;],
                    <br />
                    &nbsp;&nbsp;allow_methods=[&quot;*&quot;],
                    <br />
                    &nbsp;&nbsp;allow_headers=[&quot;*&quot;],
                    <br />
                    )
                  </div>
                </li>
                <li>
                  <strong className="text-white">Active URL:</strong> The frontend is currently querying{' '}
                  <code className="font-mono text-cyan-300">{apiEndpoint}</code>.
                </li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
