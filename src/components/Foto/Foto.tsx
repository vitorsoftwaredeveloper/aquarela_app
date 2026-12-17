import Image from "next/image";

interface FotoProps {
  src: string;
  alt?: string;
  className?: string;
  onError?: () => void;
}

export function Foto({ src, alt = "", className, onError }: FotoProps) {
  return (
    <Image
      unoptimized
      width={0}
      height={0}
      src={src}
      alt={alt}
      className={className}
      onError={onError}
    />
  );
}
