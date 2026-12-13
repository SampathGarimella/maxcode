import React, { useEffect, useRef, useState } from "react";
import "./portal-art.css";

const SYMBOLS = ["/story/assets/portal-symbol-1.svg", "/story/assets/portal-symbol-2.svg", "/story/assets/portal-symbol-3.svg"];

export default function PortalArt() {
  const ref = useRef(null);
  const [motion, setMotion] = useState("static");
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver !== "function" ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setMotion("ready");
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setMotion("visible");
      observer.disconnect();
    }, { threshold: 0.22 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="portal-art" aria-hidden="true"
      data-motion-ready={motion === "static" ? undefined : ""}
      data-motion-visible={motion === "visible" ? "" : undefined}>
      {SYMBOLS.map((source) => (
        <span className="portal-art__symbol" key={source}>
          <img src={source} width="128" height="100" alt="" draggable={false} />
        </span>
      ))}
    </div>
  );
}
