import React, { useState, useEffect, useRef } from 'react';
import { apiCall } from '../services/api';
import VideoControls from './VideoControls';

export default function VideoPlayer({ video, onVideoEnd }) {
    const videoRef = useRef(null);
    const containerRef = useRef(null);
    
    const [videoUrl, setVideoUrl] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        const fetchVideoUrl = async () => {
            setIsLoading(true);
            try {
                const response = await apiCall(`/content/${video.id}`);
                setVideoUrl(response.url);
            } catch (err) {
                setError("فشل في تجهيز الفيديو.");
            } finally {
                setIsLoading(false);
            }
        };
        if (video && video.id) {
            fetchVideoUrl();
        }
    }, [video.id]);

    const handlePlayPause = () => {
        if (isPlaying) {
            videoRef.current.pause();
        } else {
            videoRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        const currentProgress = (videoRef.current.currentTime / videoRef.current.duration) * 100;
        setProgress(currentProgress);
    };

    const handleLoadedMetadata = () => {
        setDuration(videoRef.current.duration);
    };

    const handleSeek = (value) => {
        const seekTime = (value / 100) * duration;
        videoRef.current.currentTime = seekTime;
        setProgress(value);
    };

    const handleVolumeChange = (value) => {
        videoRef.current.volume = value;
        setVolume(value);
        if (value > 0 && isMuted) {
            setIsMuted(false);
        }
    };

    const handleToggleMute = () => {
        videoRef.current.muted = !isMuted;
        setIsMuted(!isMuted);
    };
    
    const handleToggleFullscreen = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            containerRef.current.requestFullscreen();
        }
    };

    if (isLoading) return <div className="text-center p-10">جاري تجهيز الفيديو...</div>;
    if (error) return <div className="text-center p-10 text-red-600">{error}</div>;

    return (
        <div ref={containerRef} className="relative bg-black rounded-lg cursor-pointer" onClick={handlePlayPause}>
            <video
                ref={videoRef}
                key={videoUrl}
                className="w-full h-auto rounded-lg"
                src={videoUrl}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={onVideoEnd}
                controlsList="nodownload"
            />
            <VideoControls 
                onPlayPause={handlePlayPause}
                isPlaying={isPlaying}
                progress={progress}
                onSeek={handleSeek}
                duration={duration}
                volume={volume}
                onVolumeChange={handleVolumeChange}
                isMuted={isMuted}
                onToggleMute={handleToggleMute}
                onToggleFullscreen={handleToggleFullscreen}
            />
        </div>
    );
}