import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export const ScrollToTopOrElement = () => {
    const { pathname, hash, state } = useLocation();
    const prevPathname = useRef(null);

    useEffect(() => {
        const prev = prevPathname.current;
        prevPathname.current = pathname;

        // Skip scroll when navigating between domain pages — the book handles it
        if (pathname.startsWith('/domaines-de-soins/') && prev?.startsWith('/domaines-de-soins/')) return;

        // Cross-page anchor navigation (e.g. header link from a domain page)
        if (state?.scrollTo) {
            setTimeout(() => {
                const el = document.getElementById(state.scrollTo);
                if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 300);
            return;
        }

        setTimeout(() => {
            if (hash) {
                const targetElement = document.querySelector(hash);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
                } else {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                }
            } else {
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        }, 100);

    }, [pathname, hash, state]);

    return null;
};