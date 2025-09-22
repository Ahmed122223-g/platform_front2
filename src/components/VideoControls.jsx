import React from 'react';

const formatTime = (timeInSeconds) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export default function VideoControls({ 
    onPlayPause, 
    isPlaying, 
    progress, 
    onSeek,
    duration,
    onToggleMute,
    isMuted,
    volume,
    onVolumeChange,
    onToggleFullscreen,
}) {
    return (
        <div 
            className="absolute bottom-0 left-0 right-0 p-3 bg-black bg-opacity-50 text-white flex flex-col gap-2 opacity-0 hover:opacity-100 transition-opacity duration-300"
            onClick={(e) => e.stopPropagation()} 
        >
            {/* شريط التقدم */}
            <input 
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => onSeek(e.target.value)}
                className="w-full h-1 accent-blue-500 cursor-pointer"
            />

            {/* الأزرار والوقت */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button onClick={onPlayPause} className="text-2xl">
                        {isPlaying ? '⏸️' : '▶️'}
                    </button>
                    <div className="flex items-center gap-2">
                        <button onClick={onToggleMute} className="text-2xl">
                            {isMuted ? '🔇' : '🔊'}
                        </button>
                        <input 
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={volume}
                            onChange={(e) => onVolumeChange(e.target.value)}
                            className="w-20 h-1 accent-blue-500 cursor-pointer"
                        />
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm font-mono">
                        {formatTime(progress * duration / 100)} / {formatTime(duration)}
                    </span>
                    <button onClick={onToggleFullscreen} className="text-2xl">
                        📺
                    </button>
                </div>
            </div>
        </div>
    );
}