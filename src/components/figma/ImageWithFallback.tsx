import React, { useState } from 'react'

const ERROR_IMG_SRC =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg=='

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: React.ReactNode;
}

export function ImageWithFallback(props: ImageWithFallbackProps) {
  const [didError, setDidError] = useState(false)

  const handleError = () => {
    setDidError(true)
  }

  const { src, alt, style, className, fallback, ...rest } = props

  // 유효하지 않은 URL 스킴 검사 (figma:, file: 등)
  const isValidUrlScheme = (url: string | undefined | null): boolean => {
    if (!url) return false;
    const invalidSchemes = ["figma:", "file:", "ftp:", "javascript:"];
    const lowerUrl = url.toLowerCase();
    return !invalidSchemes.some(scheme => lowerUrl.startsWith(scheme));
  };

  // 유효하지 않은 URL이거나 에러가 발생한 경우 fallback 표시
  if (!isValidUrlScheme(src) || didError) {
    // If custom fallback is provided, use it
    if (fallback) {
      return <>{fallback}</>;
    }
    
    // Otherwise use default error image
    return (
      <div
        className={`inline-block bg-neutral-100 text-center align-middle ${className ?? ''}`}
        style={style}
      >
        <div className="flex items-center justify-center w-full h-full">
          <img src={ERROR_IMG_SRC} alt="Error loading image" {...rest} data-original-url={src} />
        </div>
      </div>
    );
  }

  return (
    <img src={src} alt={alt} className={className} style={style} {...rest} onError={handleError} />
  );
}