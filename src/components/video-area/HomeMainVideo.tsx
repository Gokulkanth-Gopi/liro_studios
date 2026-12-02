"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import videoImgOne from "../../../public/assets/img/video/Photography.webp";
import videoImgTwo from "../../../public/assets/img/video/Branding.webp";
import videoImgThree from "../../../public/assets/img/video/MotionGraphics.webp";
import videoImgFour from "../../../public/assets/img/video/Ad.webp";
import videoImgFive from "../../../public/assets/img/video/Editing.webp";
import VideoPlayer from '../shared/VideoPlayer/VideoPlayer';
import Image from 'next/image';
 

// Image imports with descriptive names
const VIDEO_IMAGES = [
  {
    image: videoImgOne,
    alt: "Creative Agency Video Production",
    className: "d-none d-xl-block"
  },
  {
    image: videoImgTwo,
    alt: "Digital Marketing Strategy Session",
    className: "d-none d-xl-block mb-25"
  },
  {
    image: videoImgThree,
    alt: "Web Design and Development Team",
    className: "d-none d-xl-block mb-25"
  },
  {
    image: videoImgFour,
    alt: "Brand Identity Design Process",
    className: "d-none d-xl-block"
  },
  {
    image: videoImgFive,
    alt: "Social Media Campaign Analytics",
    className: "d-none d-xl-block"
  }
] as const;

/** The showcase video follows the theme: logo animation on dark, brand mockups on light. */
const THEME_VIDEOS = {
  dark: "/assets/videos/lirologo-hd.mp4",
  light: "/assets/videos/liro-hd.mp4",
} as const;

const HomeMainVideo = () => {
  const firstImage = VIDEO_IMAGES[0];
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // The theme is only known in the browser; don't download a video until it is.
  const themeVideo = resolvedTheme === "light" ? THEME_VIDEOS.light : THEME_VIDEOS.dark;
  const videoUrl = mounted ? themeVideo : null;
  
  return (
    <section className="tp-video-area black-bg mt-120 fix">
      <div className="container-fluid p-0">
        <div className="tp-video-thumb-wrap">
          {/* First image (hidden on mobile) */}
          <div className={`tp-video-thumb ${firstImage.className}`}>
            <Image style={{width:"100%", height:"auto"}} src={firstImage.image} alt={firstImage.alt} loading="lazy" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
          </div>

          {/* Main video player (always visible) */}
          <div className="tp-video-thumb mb-25">
            {videoUrl ? (
              <VideoPlayer key={videoUrl} videoUrl={videoUrl} />
            ) : (
              <div className="liro-video-placeholder" aria-hidden="true" />
            )}
          </div>

          {/* Remaining images */}
          {VIDEO_IMAGES.slice(1).map((img) => (
            <div key={img.alt} className={`tp-video-thumb ${img.className}`}>
              <Image style={{ width: "100%", height: "auto" }} src={img.image} alt={img.alt} loading="lazy" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeMainVideo;