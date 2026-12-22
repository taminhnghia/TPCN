import React, { useState } from 'react';
import { Leaf } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className,
  aspectClass = 'aspect-[4/3]',
  loading = 'lazy',
  fetchPriority = 'auto',
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(loading === 'eager');

  if (!src || failed) {
    return (
      <div
        className={cn(
          aspectClass,
          'flex flex-col items-center justify-center bg-[#EFEADF] text-[#74877A] p-4 text-center',
          className
        )}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-7 h-7 stroke-[1.5] mb-2 text-[#203C30]" />
        <span className="text-xs leading-snug max-w-[180px] line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <div className={cn(aspectClass, 'overflow-hidden bg-[#EFEADF] relative', className)}>
      {!loaded && <div className="absolute inset-0 bg-[#E9E3D7] animate-shimmer" aria-hidden="true" />}
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          'w-full h-full object-cover transition-all duration-700 ease-out will-change-transform',
          loaded ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  );
};
