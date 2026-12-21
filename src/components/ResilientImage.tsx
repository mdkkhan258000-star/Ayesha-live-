import { useState } from 'react';
import { Radio } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackGradient = 'from-[#5D1A5B] via-[#351042] to-[#1A0926]',
  fallbackLabel,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${fallbackGradient} text-white/80 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Radio className="h-8 w-8 text-[#F43F8E] mb-2" strokeWidth={1.75} />
        {fallbackLabel && (
          <span className="text-xs font-medium tracking-wide text-white/90 px-3 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
