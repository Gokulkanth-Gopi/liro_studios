import { homeProjects } from '@/data/featuredProjects';
import { ArrowSvg } from '@/svg';
import Image from 'next/image';
import Link from 'next/link';

const ProjectItem = () => (
  <div className="row gx-135 justify-content-center">
    {homeProjects.map((project) => (
      <div key={project.id} className="col-md-6">
        <ProjectCard project={project} />
      </div>
    ))}
  </div>
);

interface ProjectCardProps {
  project: typeof homeProjects[0];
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