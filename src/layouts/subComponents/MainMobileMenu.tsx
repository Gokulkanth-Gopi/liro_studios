import mobileMenuData from '@/data/header-menu/mobileMenuData';
import serviceNav from '@/data/header-menu/serviceNav';
 
import Link from 'next/link';

const MainMobileMenu = () => {
    return (
        <ul>
            {mobileMenuData.map((menuItem) => (
                <li key={menuItem.id}>
                    <Link href={menuItem.link} aria-label={`Navigate to our ${menuItem.title} page`}>
                        {menuItem.title}
                    </Link>
                    {menuItem.link === '/service' && (
                        <ul className="liro-mobile-sub">
                            {serviceNav.slice(1).map((s) => (
                                <li key={s.link}>
                                    <Link href={s.link} prefetch={false}>{s.title}</Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </li>
             
            ))}
        </ul>
    );
};

export default MainMobileMenu;