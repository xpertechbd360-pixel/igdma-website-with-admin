import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  label?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  imgClassName = '',
  priority = false,
  label,
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F1F3F4] via-[#F8F9FA] to-[#E8F0FE] text-[#5F6368] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-8 h-8 mb-3 text-[#1A73E8] opacity-70" strokeWidth={1.5} />
        <p className="text-sm font-medium text-[#202124] max-w-xs">{label ?? alt}</p>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#F1F3F4] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
