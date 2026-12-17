"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand/BrandLogo";

export function PageLoader() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  // Start hidden so SSR/client hydration always match (pathname can be null on SSR).
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), reduce ? 120 : 780);
    return () => window.clearTimeout(t);
  }, [pathname, reduce]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="page-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden
        >
          <div className="page-loader-inner">
            <BrandLogo asLink={false} size="lg" />
            <div className="page-loader-track">
              <span />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
