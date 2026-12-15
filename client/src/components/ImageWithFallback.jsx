import { useState } from 'react';
import { PLACEHOLDER_IMAGE, imageUrl } from '../utils/helpers';

export default function ImageWithFallback({ src, alt, className = '', ...rest }) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed ? PLACEHOLDER_IMAGE : imageUrl(src)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
