export function PharmacyLogo({
  logoUrl,
  name,
  size = 32,
  inverted = false,
}: {
  logoUrl?: string;
  name: string;
  size?: number;
  inverted?: boolean;
}) {
  const cleanUrl = logoUrl?.trim();

  if (cleanUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={cleanUrl}
        alt={`${name} logo`}
        width={size}
        height={size}
        className="pharmacy-logo"
        style={{ width: size, height: size, borderRadius: Math.round(size * 0.22), flexShrink: 0, objectFit: "cover" }}
      />
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      className="pharmacy-logo"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill={inverted ? "#FFFFFF" : "#0B4F6C"}
      />
      <path
        d="M32 10 L48 16.5 V31.5 C48 42.2 41 49.8 32 54 C23 49.8 16 42.2 16 31.5 V16.5 Z"
        fill={inverted ? "#E6F0F4" : "#0F2430"}
        stroke={inverted ? "#0B4F6C" : "#D4E5EA"}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M28.5 21 H35.5 V28.5 H43 V35.5 H35.5 V43 H28.5 V35.5 H21 V28.5 H28.5 Z"
        fill={inverted ? "#0B4F6C" : "#FFFFFF"}
      />
      <circle cx="32" cy="32" r="2.4" fill="#B87B3E" />
    </svg>
  );
}
