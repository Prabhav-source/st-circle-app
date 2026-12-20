import type { HTMLAttributes } from "react";

interface AvatarProps extends HTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "w-8 h-8",
  md: "w-12 h-12",
  lg: "w-16 h-16",
};

const Avatar = ({ className, src, alt, size = "md", ...props }: AvatarProps) => {
  return (
    <img
      src={src}
      alt={alt}
      className={`rounded-full object-cover ${sizes[size]} ${className}`}
      {...props}
    />
  );
};

export { Avatar };
