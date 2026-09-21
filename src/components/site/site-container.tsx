import type { ReactNode } from "react";

type SiteContainerProps = {
  children: ReactNode;
  className?: string;
};

export default function SiteContainer({
  children,
  className = "",
}: SiteContainerProps) {
  return (
    <div
      className={`mx-auto w-full max-w-7xl px-5 md:px-8 ${className}`}
    >
      {children}
    </div>
  );
}