import { featuredProjects } from '@/data/featuredProjects';
import { ArrowSvg } from '@/svg';
import Image from 'next/image';
import Link from 'next/link';

const ProjectItem = () => {

  // Split projects into two columns. With an odd count the last project gets
  // its own centred row, so neither column ends in an empty gap.
  const pairedCount = featuredProjects.length - (featuredProjects.length % 2);
  const pairedProjects = featuredProjects.slice(0, pairedCount);
  const lastProject = featuredProjects[pairedCount];
  const leftColumnProjects = pairedProjects.filter((_, index) => index % 2 === 0);
  const rightColumnProjects = pairedProjects.filter((_, index) => index % 2 !== 0);

  return (
    <div className="row gx-135 justify-content-center">
      {/* Left Column */}
      <div className="col-md-6">
        {leftColumnProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
          />
        ))}
      </div>

      {/* Right Column */}
      <div className="col-md-6">
        {rightColumnProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
          />
        ))}
      </div>

      {lastProject && (
        <div className="col-md-6">
          <ProjectCard project={lastProject} />
        </div>
      )}
    </div>
  );
};

interface ProjectCardProps {
  project: typeof featuredProjects[0];
}

const ProjectCard = ({ project }: ProjectCardProps) => {

  return (
    <div className="tp-project-item mb-95">
      <div className="tp-project-thumb not-hide-cursor">
        <Link
          className="cursor-hide"
          href={project.link}
          aria-label={`${project.title} — see the related service`}
        >
          <Image
            style={{ width: "100%", height: "auto" }}
            src={project.image}
            sizes="(max-width: 767px) 100vw, 50vw"
            alt={`${project.title} project image`}
          />
          <div className="tp-project-overlay">
            <div className="tp-project-icon">
              <ArrowSvg />
            </div>
          </div>
        </Link>
      </div>
      <div className="tp-project-content">
        <h3 className="tp-project-title">
          {project.title}
        </h3>
        {project.categories && (
          <div className="tp-project-category">
            {project.categories.map((category) => (
              <span key={category}>{category}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectItem;