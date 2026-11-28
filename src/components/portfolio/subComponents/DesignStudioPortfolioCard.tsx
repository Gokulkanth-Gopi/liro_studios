import { PortfolioDT } from '@/data/portfolioData';
import Image from 'next/image';
import Link from 'next/link';


interface PortfolioCardPropsDT {
    item: PortfolioDT;
}
const DesignStudioPortfolioCard = ({ item }: PortfolioCardPropsDT) => {

    return (
        <div
            key={item.id}
            className="des-portfolio-item des-portfolio-panel p-relative not-hide-cursor mb-30">
            <Link className="cursor-hide" href={item.link}>
                <div className="des-portfolio-thumb p-relative">
                    <Image
                        src={item.image}
                        alt={item.title}
                        style={{ width: '100%', height: 'auto' }}
                    />
                </div>
                <div className="des-portfolio-category">
                    {item.categories?.map((category) => (
                        <span key={category}>{category}</span>
                    ))}
                </div>
                {item.year && (
                    <div className="des-portfolio-category portfolio-meta">
                        <span>{item.year}</span>
                    </div>
                )}
            </Link>
            <div className="des-portfolio-content">
                <h2 className="des-portfolio-title">
                    <Link href={item.link}>{item.title}</Link>
                </h2>
            </div>
        </div>
    );
};

export default DesignStudioPortfolioCard;
