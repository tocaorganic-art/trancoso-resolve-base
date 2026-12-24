import { useState, useEffect, useRef } from 'react';
import { cn } from "@/lib/utils";
import { getImageFormats } from "@/utils/images";

// Último recurso local, servido pelo próprio site: card nunca fica com
// ícone de imagem quebrada nem painel branco quando a foto externa falha.
const BRAND_FALLBACK_SRC = "/brand/tr-og-link-1200x630.png";

export default function LazyImage({ src, srcSet, sizes, alt, className, placeholderClassName, priority = false, fallbackSrc, hideErrorIcon = false }) {
  // Cadeia de tentativas: foto original, fallback de categoria (quando
  // diferente da original) e imagem de marca local.
  const candidates = [...new Set([src, fallbackSrc, BRAND_FALLBACK_SRC].filter(Boolean))];
  const [attempt, setAttempt] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef(null);

  const imgSrc = candidates[attempt];
  const hasError = attempt >= candidates.length;
  const imageFormats = imgSrc ? getImageFormats(imgSrc) : null;

  useEffect(() => {
    setAttempt(0);
    setIsLoaded(false);
  }, [src, fallbackSrc]);

  useEffect(() => {
    if (priority) {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "300px" }
    );
    const currentRef = imgRef.current;
    if (currentRef) observer.observe(currentRef);
    return () => { if (currentRef) observer.unobserve(currentRef); };
  }, [priority]);

  // Foto externa lenta ou travada não deixa card em branco: depois de
  // 5 segundos sem carregar, avança para o fallback de categoria e,
  // por fim, para a imagem de marca local.
  useEffect(() => {
    if (!isInView || isLoaded || hasError) return undefined;
    const timer = setTimeout(() => setAttempt((current) => current + 1), 5000);
    return () => clearTimeout(timer);
  }, [isInView, isLoaded, hasError, attempt]);

  const handleError = () => {
    setIsLoaded(false);
    setAttempt((current) => current + 1);
  };

  return (
    <div ref={imgRef} className={cn("relative overflow-hidden bg-[#241D16]", className)}>
      {!isLoaded && !hasError && (
        <div className={cn(
          "absolute inset-0 bg-[#241D16] transition-opacity duration-300 flex items-center justify-center",
          placeholderClassName
        )}>
          <span className="font-nunito text-sm font-bold leading-snug text-[#F3E3D0]">Trancoso Resolve</span>
        </div>
      )}
      {hasError && !hideErrorIcon && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-[#241D16] px-4 text-center"
          role="img"
          aria-label={alt}
        >
          <span className="font-nunito text-sm font-bold leading-snug text-[#F3E3D0]">
            Trancoso Resolve
          </span>
        </div>
      )}
      {isInView && !hasError && imageFormats && (
        <picture>
          {imageFormats.hasWebp && (
            <source srcSet={imageFormats.webp} type="image/webp" />
          )}
          <img
            key={imgSrc}
            src={imgSrc}
            srcSet={attempt === 0 ? srcSet : undefined}
            sizes={sizes}
            alt={alt}
            className={cn(
              "w-full h-full object-cover transition-opacity duration-500",
              isLoaded ? "opacity-100" : "opacity-0"
            )}
            onLoad={() => setIsLoaded(true)}
            onError={handleError}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
          />
        </picture>
      )}
    </div>
  );
}
