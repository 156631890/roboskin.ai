import Image, { type ImageProps } from 'next/image';
import publicImageDimensions from '@/content/public-image-dimensions.json';

type FramedImageProps = Omit<ImageProps, 'src' | 'width' | 'height' | 'fill'> & {
  src: string;
};

const dimensions: Partial<Record<string, { width: number; height: number }>> = publicImageDimensions;

export default function FramedImage({ src, alt, className, ...props }: FramedImageProps) {
  const size = dimensions[src];
  if (!size) return <Image {...props} src={src} alt={alt} fill className={className} />;
  return <Image {...props} src={src} alt={alt} {...size} className={`absolute inset-0 h-full w-full ${className ?? ''}`} />;
}
