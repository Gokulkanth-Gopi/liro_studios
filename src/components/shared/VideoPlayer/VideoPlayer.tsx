"use client";

import useAutoPlayVideo from '@/hooks/useAutoPlayVideo';

const VideoPlayer = ({ videoUrl, videoTag }: { videoUrl: string, videoTag?: string }) => {
    const { videoRef } = useAutoPlayVideo(videoUrl);

    return (
        <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
        >
            <source src={videoUrl} type="video/mp4" />
            {videoTag}
        </video>
    );
};

export default VideoPlayer;