import React from "react";

const GlassCard = React.forwardRef<HTMLDivElement, {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  as?: any;
  [key: string]: any;
}>(function GlassCard({ children, className = "", hover = true, as: Tag = "div", ...rest }, ref) {
  return (
    <Tag ref={ref} className={`${hover ? "glass-card" : "glass"} ${className}`} {...rest}>
      {children}
    </Tag>
  );
});

export default GlassCard;
