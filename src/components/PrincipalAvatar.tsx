import { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';
import { SchoolLogo } from './SchoolLogo';

interface PrincipalAvatarProps {
  src?: string;
  name: string;
  size?: 'md' | 'lg';
  className?: string;
}

const FRAME_CLASSES: Record<NonNullable<PrincipalAvatarProps['size']>, string> = {
  md: 'h-28 w-28 sm:h-32 sm:w-32',
  lg: 'h-32 w-32 sm:h-36 sm:w-36',
};

export function PrincipalAvatar({
  src,
  name,
  size = 'lg',
  className = '',
}: PrincipalAvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const cleanSrc = src?.trim() ?? '';
  const showPhoto = cleanSrc.length > 0 && !imgError;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <div
        className={`${FRAME_CLASSES[size]} rounded-full p-1 bg-gradient-to-br from-[#DEC07A] via-[#C59B42] to-[#7D6122] shadow-2xl`}
      >
        <div className="h-full w-full rounded-full overflow-hidden bg-gradient-to-b from-[#165A46] to-[#07271E] ring-2 ring-[#0B3B2E] flex items-center justify-center relative">
          {showPhoto ? (
            <img
              src={cleanSrc}
              alt={`Foto ${name}`}
              className="h-full w-full object-cover object-top"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-[#F4E7C1]/85 select-none">
              <UserRound
                className={size === 'lg' ? 'w-16 h-16 sm:w-[72px] sm:h-[72px]' : 'w-14 h-14'}
                strokeWidth={1.35}
              />
            </div>
          )}
        </div>
      </div>

      {/* Official school emblem seal tucked cleanly at bottom-right */}
      <div className="absolute bottom-0.5 right-0.5 z-10">
        <SchoolLogo
          size="sm"
          className="shadow-lg ring-2 ring-[#0B3B2E] !rounded-full"
        />
      </div>
    </div>
  );
}
