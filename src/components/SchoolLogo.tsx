import { useEffect, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';

interface SchoolLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SchoolLogoProps['size']>, string> = {
  sm: 'h-9 w-9 p-1 rounded-xl',
  md: 'h-11 w-11 p-1 rounded-xl',
  lg: 'h-16 w-16 p-1.5 rounded-2xl',
  xl: 'h-24 w-24 p-2 rounded-3xl',
};

export function SchoolLogo({ size = 'md', className = '' }: SchoolLogoProps) {
  const { data } = useSiteData();
  const logoSrc = data.siteInfo.logoImage || '/images/logo-ma.jpg';
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoSrc]);

  return (
    <div
      className={`relative shrink-0 bg-white ring-1 ring-[#C59B42]/40 shadow-sm flex items-center justify-center overflow-hidden ${SIZE_CLASSES[size]} ${className}`}
    >
      {!imgError ? (
        <img
          src={logoSrc}
          alt={`Logo ${data.siteInfo.officialName}`}
          className="h-full w-full object-contain"
          onError={() => setImgError(true)}
        />
      ) : (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <polygon
            points="32,4 40,22 60,32 40,42 32,60 24,42 4,32 24,22"
            fill="#0B3B2E"
            stroke="#C59B42"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="32" r="10" fill="#F4E7C1" />
          <text
            x="32"
            y="36"
            textAnchor="middle"
            fill="#0B3B2E"
            fontSize="10"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            MA
          </text>
        </svg>
      )}
    </div>
  );
}
