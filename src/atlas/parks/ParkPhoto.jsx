const base = import.meta.env.BASE_URL;

export default function ParkPhoto({ media, cover = false, sizes = '(max-width: 760px) 100vw, 520px', className, onError }) {
  if (!media) return null;
  return <img
    className={className}
    src={`${base}${media.webp}`}
    srcSet={media.small && media.width && media.smallWidth ? `${base}${media.small} ${media.smallWidth}w, ${media.medium ? base+media.medium+' '+media.mediumWidth+'w, ' : ''}${base}${media.webp} ${media.width}w` : undefined}
    sizes={sizes}
    width={media.width ?? 1400}
    height={media.height ?? 930}
    loading={cover ? 'eager' : 'lazy'}
    onError={onError}
    fetchpriority={cover ? 'high' : undefined}
    decoding="async"
    alt={media.alt}
    style={media.objectPosition ? { objectPosition: media.objectPosition } : undefined}
  />;
}
