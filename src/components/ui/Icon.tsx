import type { SVGProps } from "react";

export type IconName =
  | "alert"
  | "arrow-right"
  | "check"
  | "chevron-down"
  | "close"
  | "file"
  | "flask"
  | "folder"
  | "info"
  | "menu"
  | "refresh"
  | "search"
  | "spark"
  | "trail"
  | "users";

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
  size?: number;
};

export function Icon({ name, size = 18, ...props }: IconProps) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
  };

  return (
    <svg aria-hidden="true" focusable="false" height={size} viewBox="0 0 24 24" width={size} {...props}>
      {name === "alert" && <path {...common} d="m12 3 9 17H3L12 3Z M12 9v4m0 3h.01" />}
      {name === "arrow-right" && <path {...common} d="M5 12h13m-5-5 5 5-5 5" />}
      {name === "check" && <path {...common} d="m5 12 4 4L19 6" />}
      {name === "chevron-down" && <path {...common} d="m6 9 6 6 6-6" />}
      {name === "close" && <path {...common} d="m6 6 12 12M18 6 6 18" />}
      {name === "file" && <path {...common} d="M6 3h8l4 4v14H6V3Zm8 0v5h4M9 13h6m-6 4h6" />}
      {name === "flask" && <path {...common} d="M9 3h6m-5 0v6l-5.5 9.2A1.2 1.2 0 0 0 5.5 20h13a1.2 1.2 0 0 0 1-1.8L14 9V3m-5 9h6" />}
      {name === "folder" && <path {...common} d="M3 6.5A1.5 1.5 0 0 1 4.5 5h5l2 2h8A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17V6.5Z" />}
      {name === "info" && <path {...common} d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v5m0-8h.01" />}
      {name === "menu" && <path {...common} d="M4 7h16M4 12h16M4 17h16" />}
      {name === "refresh" && <path {...common} d="M20 11a8 8 0 0 0-14.7-4L4 9m0 0V4m0 5h5m-5 4a8 8 0 0 0 14.7 4L20 15m0 0v5m0-5h-5" />}
      {name === "search" && <path {...common} d="m20 20-4.5-4.5m2-5.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" />}
      {name === "spark" && <path {...common} d="m12 2 1.6 6.4L20 10l-6.4 1.6L12 18l-1.6-6.4L4 10l6.4-1.6L12 2Zm6 14 .7 2.3L21 19l-2.3.7L18 22l-.7-2.3L15 19l2.3-.7L18 16Z" />}
      {name === "trail" && <path {...common} d="M6 5h8a4 4 0 0 1 0 8H8m0 0 3-3m-3 3 3 3M18 19h-8a4 4 0 0 1 0-8h6" />}
      {name === "users" && <path {...common} d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm5-5a3 3 0 0 1 2 5.2M18 15h1a3 3 0 0 1 3 3v1" />}
    </svg>
  );
}

