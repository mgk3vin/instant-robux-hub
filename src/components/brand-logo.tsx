import { cn } from "@/lib/utils";
import { useId } from "react";

interface BrandLogoProps {
  className?: string;
  markClassName?: string;
  showText?: boolean;
  textClassName?: string;
}

interface BrandLoaderProps {
  className?: string;
}

export function BrandLogo({
  className,
  markClassName,
  showText = true,
  textClassName,
}: BrandLogoProps) {
  const gradientId = useId();
  const markFillId = `${gradientId}-mark-fill`;
  const markStrokeId = `${gradientId}-mark-stroke`;
  const boltFillId = `${gradientId}-bolt-fill`;
  const glowId = `${gradientId}-glow`;

  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold", className)}>
      <span
        className={cn(
          "brand-logo-mark grid h-8 w-8 shrink-0 place-items-center drop-shadow-[0_0_14px_rgba(168,85,247,0.5)]",
          markClassName,
        )}
        aria-hidden="true"
      >
        <svg
          className="h-full w-full overflow-visible"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g className="brand-logo-hex">
            <path
              d="M32 5.5 54.9 18.8v26.4L32 58.5 9.1 45.2V18.8L32 5.5Z"
              fill={`url(#${markFillId})`}
              stroke={`url(#${markStrokeId})`}
              strokeWidth="4.5"
              strokeLinejoin="round"
              filter={`url(#${glowId})`}
            />
            <path
              d="M32 11.6 49.6 21.8v20.4L32 52.4 14.4 42.2V21.8L32 11.6Z"
              stroke="white"
              strokeOpacity="0.18"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M35.7 11.2 49.3 19.1"
              stroke="white"
              strokeOpacity="0.4"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
          <path
            className="brand-logo-bolt"
            d="M36.1 14.4 21.2 34.4h9.2l-3 15.2 15.4-20.9h-9.7l3-14.3Z"
            fill={`url(#${boltFillId})`}
            stroke="white"
            strokeOpacity="0.72"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id={markFillId} x1="9" y1="9" x2="55" y2="57">
              <stop stopColor="#211044" />
              <stop offset="0.52" stopColor="#12091F" />
              <stop offset="1" stopColor="#080511" />
            </linearGradient>
            <linearGradient id={markStrokeId} x1="14" y1="8" x2="51" y2="56">
              <stop stopColor="#F4FEFF" />
              <stop offset="0.42" stopColor="#C084FC" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id={boltFillId} x1="22" y1="14" x2="42" y2="50">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.45" stopColor="#E9D5FF" />
              <stop offset="1" stopColor="#7DD3FC" />
            </linearGradient>
            <filter
              id={glowId}
              x="-18"
              y="-18"
              width="100"
              height="100"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feDropShadow dx="0" dy="0" stdDeviation="2.6" floodColor="#A855F7" floodOpacity="0.52" />
            </filter>
          </defs>
        </svg>
      </span>
      {showText && <span className={textClassName}>InstantBlox</span>}
    </span>
  );
}

export function BrandLoader({ className }: BrandLoaderProps) {
  const gradientId = useId();
  const markFillId = `${gradientId}-loader-mark-fill`;
  const markStrokeId = `${gradientId}-loader-mark-stroke`;
  const boltFillId = `${gradientId}-loader-bolt-fill`;
  const glowId = `${gradientId}-loader-glow`;

  return (
    <span
      className={cn(
        "brand-loader inline-grid h-6 w-6 shrink-0 place-items-center",
        className,
      )}
      aria-hidden="true"
    >
      <svg
        className="h-full w-full overflow-visible"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g className="brand-loader-hex">
          <path
            d="M32 5.5 54.9 18.8v26.4L32 58.5 9.1 45.2V18.8L32 5.5Z"
            fill={`url(#${markFillId})`}
            stroke={`url(#${markStrokeId})`}
            strokeWidth="4.5"
            strokeLinejoin="round"
            filter={`url(#${glowId})`}
          />
          <path
            d="M32 11.6 49.6 21.8v20.4L32 52.4 14.4 42.2V21.8L32 11.6Z"
            stroke="white"
            strokeOpacity="0.18"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M35.7 11.2 49.3 19.1"
            stroke="white"
            strokeOpacity="0.4"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
        <path
          className="brand-loader-bolt"
          d="M36.1 14.4 21.2 34.4h9.2l-3 15.2 15.4-20.9h-9.7l3-14.3Z"
          fill={`url(#${boltFillId})`}
          stroke="white"
          strokeOpacity="0.72"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id={markFillId} x1="9" y1="9" x2="55" y2="57">
            <stop stopColor="#211044" />
            <stop offset="0.52" stopColor="#12091F" />
            <stop offset="1" stopColor="#080511" />
          </linearGradient>
          <linearGradient id={markStrokeId} x1="14" y1="8" x2="51" y2="56">
            <stop stopColor="#F4FEFF" />
            <stop offset="0.42" stopColor="#C084FC" />
            <stop offset="1" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id={boltFillId} x1="22" y1="14" x2="42" y2="50">
            <stop stopColor="#FFFFFF" />
            <stop offset="0.45" stopColor="#E9D5FF" />
            <stop offset="1" stopColor="#7DD3FC" />
          </linearGradient>
          <filter
            id={glowId}
            x="-18"
            y="-18"
            width="100"
            height="100"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feDropShadow dx="0" dy="0" stdDeviation="2.6" floodColor="#A855F7" floodOpacity="0.48" />
          </filter>
        </defs>
      </svg>
    </span>
  );
}
