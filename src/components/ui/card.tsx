import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

const Card = ({ className, padded = true, children, ...props }: CardProps) => {
  return (
    <div
      className={`rounded-2xl bg-surface-3 border border-border shadow-sm overflow-hidden ${padded ? "p-6" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export { Card };
