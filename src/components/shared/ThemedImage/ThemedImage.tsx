import Image, { type StaticImageData } from "next/image";
import "./themed-image.scss";

export type ThemedPicture = { image: StaticImageData; dark: StaticImageData; alt: string };

/**
 * The same scene by day and by night. CSS shows the one for the current theme, and a
 * hidden lazy image is never downloaded, so visitors only load the set they see.
 */
const ThemedImage = ({ image, sizes }: { image: ThemedPicture; sizes: string }) => (
    <>
        {([["light", image.image], ["dark", image.dark]] as const).map(([theme, src]) => (
            <Image key={theme} className={`liro-themed-img is-${theme}`} src={src} alt={image.alt} loading="lazy" sizes={sizes} />
        ))}
    </>
);

export default ThemedImage;
