import serviceNav from "./serviceNav";

const headerMenuData = [
  {
    id: 1,
    active: true,
    hasDropdown: false,
    title: "Home",
    link: "/",
  },
  {
    id: 2,
    active: true,
    hasDropdown: true,
    pluseIncon: true,
    title: "Services",
    link: "/service",
    submenus: serviceNav,
  },

  {
    id: 3,
    active: true,
    hasDropdown: false,
    title: "Contact",
    link: "/contact",
  }
];

export default headerMenuData;


