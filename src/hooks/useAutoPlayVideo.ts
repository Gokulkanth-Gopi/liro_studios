"use client";

import { useEffect, useRef, useState } from 'react';

const useAutoPlayVideo = (videoSrc: string) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Video Setup
    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    // Helper to handle user interaction for autoplay
    const handleInteraction = () => {
      video.play().catch(() => {});
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
    };

    // Autoplay Strategy
    const playVideo = () => {
      video.play()
        .catch(() => {
          document.addEventListener('click', handleInteraction);
          document.addEventListener('touchstart', handleInteraction);
        });
    };

    // Video visibility check with Intersection Observer
    const observerCallback: IntersectionObserverCallback = (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          playVideo();
        } else {
          video.pause();
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, { threshold: 0.15 });
    observer.observe(video);

    // Start downloading shortly before the video scrolls into view, not on page load
    const loader = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      video.preload = 'auto';
      loader.disconnect();
    }, { rootMargin: '800px 0px' });
    loader.observe(video);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
      observer.disconnect();
      loader.disconnect();
    };
  }, [videoSrc]);

  return {
    videoRef,
    isPlaying
  };
};

export default useAutoPlayVideo;