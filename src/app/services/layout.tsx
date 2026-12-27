import type { ReactNode } from "react";
// Only the service pages use these styles, so no other page has to load them
import "@/components/service/ServiceDetail/service-layouts.scss";
import "@/components/service/ServiceDetail/service-review.scss";

const ServicesLayout = ({ children }: { children: ReactNode }) => children;

export default ServicesLayout;
