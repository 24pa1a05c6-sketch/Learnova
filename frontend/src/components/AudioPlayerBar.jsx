import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  X,
  RotateCcw,
  Radio
} from 'lucide-react';
import { playSound, stopSound, pauseSound, resumeSound } from '../services/soundPlayer';

export const AudioPlayerBar = ({
  title = '',
  speechText = '',
  audioUrl = null,
  isOpen = false,
  onClose,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(15);
  const [currentTimeStr, setCurrentTimeStr] = useState('00:00');
  const [totalTimeStr, setTotalTimeStr] = useState('02:30');

  // Trigger audio playback when opened or changed
  useEffect(() => {
    if (isOpen && (audioUrl || speechText || title)) {
      setIsPlaying(true);
      setProgress(0);

      playSound({
        audioUrl,
        text: speechText || `Welcome to Learnova. Today we are conducting an in-depth lecture on: ${title}.`,
        speed,
        onStart: () => setIsPlaying(true),
        onProgress: ({ percent, currentTime, duration }) => {
          setProgress(percent);
          if (currentTime && duration && !isNaN(duration)) {
            const formatTime = (secs) => {
              const m = Math.floor(secs / 60);
              const s = Math.floor(secs % 60);
              return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
            };
            setCurrentTimeStr(formatTime(currentTime));
            setTotalTimeStr(formatTime(duration));
          }
        },
        onEnd: () => {
          setIsPlaying(false);
          setProgress(100);
        }
      });
    }

    return () => {
      stopSound();
    };
  }, [isOpen, title, audioUrl, speechText]);

  if (!isOpen) return null;

  const handleTogglePlay = () => {
    if (isPlaying) {
      pauseSound();
      setIsPlaying(false);
    } else {
      resumeSound();
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    setProgress(0);
    playSound({
      audioUrl,
      text: speechText || title,
      speed,
      onStart: () => setIsPlaying(true),
      onProgress: ({ percent }) => setProgress(percent),
      onEnd: () => {
        setIsPlaying(false);
        setProgress(100);
      }
    });
  };

  const cycleSpeed = () => {
    let newSpeed = 1;
    if (speed === 1) newSpeed = 1.25;
    else if (speed === 1.25) newSpeed = 1.5;
    else if (speed === 1.5) newSpeed = 2;
    else newSpeed = 1;

    setSpeed(newSpeed);
    playSound({
      audioUrl,
      text: speechText || title,
      speed: newSpeed,
      onStart: () => setIsPlaying(true),
      onProgress: ({ percent }) => setProgress(percent),
      onEnd: () => {
        setIsPlaying(false);
        setProgress(100);
      }
    });
  };

  const handleClose = () => {
    stopSound();
    onClose();
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-40 animate-in slide-in-from-bottom duration-200">
      <div className="rounded-2xl p-4 bg-zinc-900/90 border border-white/[0.08] shadow-2xl backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 shrink-0">
              <Radio className="w-4 h-4 text-cyan-400" />
            </div>

            <div className="min-w-0">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                Neural Voice Audio
              </span>
              <p className="text-xs font-bold text-white truncate mt-0.5">
                {title}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Audio Visualizer Wave Simulation */}
        <div className="flex items-center justify-center gap-1 py-3 h-8">
          {[40, 75, 30, 90, 60, 100, 45, 80, 50, 70, 95, 35, 85, 55, 65, 40].map(
            (height, i) => (
              <div
                key={i}
                className={`w-1 rounded-full transition-all duration-300 ${
                  isPlaying ? 'bg-cyan-400' : 'bg-zinc-700'
                }`}
                style={{
                  height: isPlaying ? `${Math.max(8, (height * (i % 2 === 0 ? 1 : 0.7))) % 22}px` : '3px',
                }}
              />
            )
          )}
        </div>

        {/* Scrub Bar */}
        <div className="space-y-1">
          <div className="w-full h-1 bg-white/[0.08] rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-zinc-400">
            <span>{currentTimeStr}</span>
            <span>{totalTimeStr}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-3 flex items-center justify-between">
          <button
            onClick={handleRestart}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            title="Restart"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleTogglePlay}
            className="w-9 h-9 rounded-full bg-white text-zinc-950 flex items-center justify-center transition-transform active:scale-95 cursor-pointer shadow-sm hover:bg-zinc-200"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-zinc-950" />
            ) : (
              <Play className="w-4 h-4 fill-zinc-950 ml-0.5" />
            )}
          </button>

          <button
            onClick={cycleSpeed}
            className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[11px] font-mono font-medium text-zinc-300 transition-colors cursor-pointer"
            title="Change Playback Speed"
          >
            {speed}x
          </button>
        </div>
      </div>
    </div>
  );
};
