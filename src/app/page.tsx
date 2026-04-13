"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Upload, 
  FileAudio, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Clipboard, 
  ClipboardCheck,
  X,
  Type
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Utility for cleaner class joining
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "transcribing" | "success" | "error">("idle");
  const [transcript, setTranscript] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isCopied, setIsCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type.startsWith("audio/")) {
        setFile(selectedFile);
        setError("");
      } else {
        setError("Please select a valid audio file (.mp3, .wav, .m4a, etc.)");
      }
    }
  };

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type.startsWith("audio/")) {
      setFile(droppedFile);
      setError("");
    } else {
      setError("Please drop a valid audio file.");
    }
  }, []);

  const transcribeAudio = async () => {
    if (!file) return;

    setStatus("uploading");
    setTranscript("");
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      setStatus("transcribing");
      const response = await fetch("/api/route", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to transcribe");
      }

      setTranscript(data.output);
      setStatus("success");
    } catch (err: unknown) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "An error occurred during transcription.";
      setError(errorMessage);
      setStatus("error");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcript);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const reset = () => {
    setFile(null);
    setStatus("idle");
    setTranscript("");
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-50 selection:bg-violet-500/30">
      {/* Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-600/10 blur-[120px] rounded-full animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full animate-pulse-slow" style={{ animationDelay: '1s' }} />
      </div>

      <main className="relative z-10 container mx-auto px-6 py-20 max-w-4xl">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium mb-4">
            <motion.div 
              animate={{ scale: [1, 1.2, 1] }} 
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-2 h-2 rounded-full bg-violet-500" 
            />
            AI Transcription Engine
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400">
            Whisperer<span className="text-violet-500">.</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto">
            Transform your audio into pixel-perfect text with OpenAI&apos;s state-of-the-art Whisper model.
          </p>
        </motion.div>

        {/* Action Zone */}
        <AnimatePresence mode="wait">
          {status === "idle" || status === "error" ? (
            <motion.div
              key="uploader"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <div 
                onDragOver={onDragOver}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "group relative overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer",
                  "border-slate-800 bg-slate-900/40 hover:border-violet-500/50 hover:bg-violet-500/5",
                  file ? "border-violet-500/50 bg-violet-500/5" : ""
                )}
              >
                <div className="p-12 md:p-20 text-center space-y-4">
                  <div className="w-20 h-20 rounded-2xl bg-slate-800 group-hover:bg-violet-500/20 flex items-center justify-center mx-auto transition-colors duration-300">
                    {file ? (
                      <FileAudio className="w-10 h-10 text-violet-400" />
                    ) : (
                      <Upload className="w-10 h-10 text-slate-400 group-hover:text-violet-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-1">
                      {file ? file.name : "Choose an audio file"}
                    </h3>
                    <p className="text-slate-500">
                      {file ? `(${(file.size / (1024 * 1024)).toFixed(2)} MB)` : "Drag & drop or click to browse"}
                    </p>
                  </div>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="audio/*" 
                  className="hidden" 
                />
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
                >
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </motion.div>
              )}

              <button
                disabled={!file}
                onClick={transcribeAudio}
                className={cn(
                  "w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all transform active:scale-[0.98]",
                  file 
                    ? "bg-violet-600 hover:bg-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.3)]" 
                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                )}
              >
                Transcribe Now
              </button>
            </motion.div>
          ) : status === "uploading" || status === "transcribing" ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 space-y-6"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-violet-500/20 blur-2xl rounded-full animate-pulse" />
                <Loader2 className="w-16 h-16 text-violet-500 animate-spin relative" />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold mb-2">
                  {status === "uploading" ? "Preparing your audio..." : "Transcribing speech..."}
                </h3>
                <p className="text-slate-400 animate-pulse">
                  This might take a moment depending on file size.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  </div>
                  <h3 className="text-xl font-bold italic">Transcription Ready</h3>
                </div>
                <button 
                  onClick={reset}
                  className="p-2 rounded-full hover:bg-slate-800 text-slate-500 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
                <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-8 max-h-[500px] overflow-y-auto">
                  <div className="flex items-start gap-4">
                    <Type className="w-6 h-6 text-violet-400 mt-1 shrink-0" />
                    <p className="text-slate-300 leading-relaxed text-lg whitespace-pre-wrap">
                      {transcript}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={copyToClipboard}
                  className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-white text-black font-bold hover:bg-slate-200 transition-colors"
                >
                  {isCopied ? (
                    <>
                      <ClipboardCheck className="w-5 h-5 text-green-600" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Clipboard className="w-5 h-5" />
                      Copy Transcript
                    </>
                  )}
                </button>
                <button
                  onClick={reset}
                  className="py-4 px-8 rounded-2xl bg-slate-800 font-bold hover:bg-slate-700 transition-colors"
                >
                  Transcribe New
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-32 pt-8 border-t border-slate-900 text-center text-slate-600 text-sm">
          <p>© 2024 Whisperer AI Engine. Built with Next.js & OpenAI.</p>
        </footer>
      </main>
    </div>
  );
}
