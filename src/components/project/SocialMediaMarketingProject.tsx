import projectImg from "../../../public/assets/img/designs/Artboard 1 (1).jpg";
import Image from 'next/image';

const SocialMediaMarketingProject = () => {

    return (
        <div className="des-project-area pb-200">
            <div className="des-project-banner">
                <Image
                    style={{ width: "100%", height: "auto" }}
                    className="w-100"
                    data-speed=".7"
                    src={projectImg}
                    alt="NextGen Robotics Academy brand presentation by Liro Studios"
                    sizes="100vw"
                />
            </div>
            {/* couter section */}
        </div>
    );
};

export default SocialMediaMarketingProject;
