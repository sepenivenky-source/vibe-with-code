import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "Neon Overdrive",
    artist: "AI Synthwave",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    colorClass: "text-pink-500",
    borderClass: "border-pink-500",
    accentClass: "accent-pink-500",
    glowClass: "shadow-[0_0_15px_rgba(236,72,153,0.3)]",
    dropShadowClass: "drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]"
  },
  {
    id: 2,
    title: "Cyberpunk Cityscape",
    artist: "AI Darksynth",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    colorClass: "text-cyan-400",
    borderClass: "border-cyan-400",
    accentClass: "accent-cyan-400",
    glowClass: "shadow-[0_0_15px_rgba(34,211,238,0.3)]",
    dropShadowClass: "drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
  },
  {
    id: 3,
    title: "Digital Dreams",
    artist: "AI Chillwave",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    colorClass: "text-purple-500",
    borderClass: "border-purple-500",
    accentClass: "accent-purple-500",
    glowClass: "shadow-[0_0_15px_rgba(168,85,247,0.3)]",
    dropShadowClass: "drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Audio play failed:", e));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    nextTrack();
  };

  return (
    <div className={`bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-8 w-full max-w-sm flex flex-col items-center gap-8 transition-all duration-500 ${currentTrack.glowClass}`}>
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={handleEnded}
        loop={false}
      />
      
      {/* Album Art Placeholder */}
      <div className={`w-40 h-40 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''} ${currentTrack.borderClass} ${currentTrack.glowClass}`}>
        <Music className={`w-16 h-16 ${currentTrack.colorClass}`} />
      </div>

      <div className="text-center">
        <h2 className={`text-2xl font-bold tracking-wider ${currentTrack.colorClass} ${currentTrack.dropShadowClass} transition-colors duration-500`}>
          {currentTrack.title}
        </h2>
        <p className="text-gray-400 text-sm mt-2 tracking-widest uppercase font-mono">{currentTrack.artist}</p>
      </div>

      <div className="flex items-center gap-8">
        <button onClick={prevTrack} className="text-gray-500 hover:text-white transition-colors">
          <SkipBack className="w-6 h-6" />
        </button>
        
        <button 
          onClick={togglePlay}
          className={`w-16 h-16 rounded-full flex items-center justify-center bg-gray-950 border-2 transition-all duration-300 hover:scale-105 ${currentTrack.borderClass} ${currentTrack.colorClass} ${currentTrack.glowClass}`}
        >
          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
        </button>

        <button onClick={nextTrack} className="text-gray-500 hover:text-white transition-colors">
          <SkipForward className="w-6 h-6" />
        </button>
      </div>

      <div className="flex items-center gap-4 w-full px-2">
        <button onClick={() => setIsMuted(!isMuted)} className="text-gray-500 hover:text-white transition-colors">
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <div className="relative flex-1 h-2 bg-gray-800 rounded-full overflow-hidden group">
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className={`absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10`}
          />
          <div 
            className={`absolute top-0 left-0 h-full transition-all duration-100 ${currentTrack.colorClass.replace('text-', 'bg-')}`}
            style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
