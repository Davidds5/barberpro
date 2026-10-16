"use client";

import React, { useEffect, useRef, useState } from "react";

interface RevealOnScrollProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "scale" | "page";
  as?: React.ElementType;
  repeat?: boolean;
}

export function RevealOnScroll({
  children,
  className = "",
  delay = 0,
  direction = "page",
  as: Tag = "div",
  repeat = false,
  style,
  ...rest
}: RevealOnScrollProps) {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (!repeat) {
            observer.unobserve(entry.target);
          }
        } else if (repeat) {
          setIsVisible(false);
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [repeat]);

  const getInitialTransform = () => {
    switch (direction) {
      case "page":
        return "translate-y-12 scale-[0.98]";
      case "up":
        return "translate-y-8";
      case "down":
        return "-translate-y-8";
      case "left":
        return "translate-x-8";
      case "right":
        return "-translate-x-8";
      case "scale":
        return "scale-95";
      default:
        return "translate-y-8";
    }
  };

  const Component = Tag as any;

  return (
    <Component
      ref={elementRef}
      style={{
        ...style,
        transitionDelay: `${delay}ms`,
      }}
      className={[
        "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform will-change-opacity",
        isVisible
          ? "opacity-100 translate-y-0 translate-x-0 scale-100"
          : `opacity-0 ${getInitialTransform()}`,
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </Component>
  );
}
export default RevealOnScroll;
