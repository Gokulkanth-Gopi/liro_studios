"use client";
import { useEffect } from "react";

/** Loads Bootstrap's script (used by the FAQ accordion) once the page is idle. */
const Wrapper = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    const loadBootstrap = () => {
      import("bootstrap/dist/js/bootstrap.bundle.min")
        .catch((err) => console.error("Bootstrap failed to load", err));
    };

    if ("requestIdleCallback" in globalThis) {
      const id = requestIdleCallback(loadBootstrap, { timeout: 2000 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(loadBootstrap, 1);
    return () => clearTimeout(id);
  }, []);

  return children;
};

export default Wrapper;
