import { useEffect, useState } from 'react';
import { getSignedUrl } from '../lib/supabase';

interface StorageImageProps {
  bucket: string;
  path: string;
  alt: string;
  className?: string;
  onClick?: () => void;
}

export function StorageImage({ bucket, path, alt, className, onClick }: StorageImageProps) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getSignedUrl(bucket, path)
      .then((signed) => {
        if (active) setUrl(signed);
      })
      .catch(() => {
        if (active) setUrl(null);
      });
    return () => {
      active = false;
    };
  }, [bucket, path]);

  if (!url) {
    return <div className={`animate-pulse bg-brand-100 ${className}`} />;
  }

  return <img src={url} alt={alt} className={className} onClick={onClick} loading="lazy" />;
}
