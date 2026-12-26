"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import videoImgOne from "../../../public/assets/img/video/Photography.webp";
import videoImgOneDark from "../../../public/assets/img/video/Photography-dark.webp";
import videoImgTwo from "../../../public/assets/img/video/Branding.webp";
import videoImgTwoDark from "../../../public/assets/img/video/Branding-dark.webp";
import videoImgThree from "../../../public/assets/img/video/MotionGraphics.webp";
import videoImgThreeDark from "../../../public/assets/img/video/MotionGraphics-dark.webp";
import videoImgFour from "../../../public/assets/img/video/Ad.webp";
import videoImgFourDark from "../../../public/assets/img/video/Ad-dark.webp";
import videoImgFive from "../../../public/assets/img/video/Editing.webp";
import videoImgFiveDark from "../../../public/assets/img/video/Editing-dark.webp";
import VideoPlayer from '../shared/VideoPlayer/VideoPlayer';
import ThemedImage from '../shared/ThemedImage/ThemedImage';
 

// Image imports with descriptive names
const VIDEO_IMAGES = [
  {
    image: videoImgOne,
    dark: videoImgOneDark,
    alt: "Photo and video studio with a cinema camera, lights and an editing desk",
    className: "d-none d-xl-block"
  },
  {
    image: videoImgTwo,
    dark: videoImgTwoDark,
    alt: "Liro Studios brand stationery, packaging and logo",
    className: "d-none d-xl-block mb-25"
  },
  {
    image: videoImgThree,
    dark: videoImgThreeDark,
    alt: "Motion graphics desk with animated video panels",
    className: "d-none d-xl-block mb-25"
  },
  {
    image: videoImgFour,
    dark: videoImgFourDark,
    alt: "Model of an ad campaign: ads, target, funnel and rising results",
    className: "d-none d-xl-block"
  },
  {
    image: videoImgFive,
    dark: videoImgFiveDark,
    alt: "Video editing and colour grading on two monitors",
    className: "d-none d-xl-block"
  }
] as const;

/** The showcase video follows the theme: logo animation on dark, brand mockups on light. */
const THEME_VIDEOS = {
  dark: "/assets/videos/lirologo-hd.mp4",
  light: "/assets/videos/liro-hd.mp4",
} as const;

const IMAGE_SIZES = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw";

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
            <ThemedImage image={firstImage} sizes={IMAGE_SIZES} />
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
              <ThemedImage image={img} sizes={IMAGE_SIZES} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeMainVideo;