import * as React from 'react';

// 一般圖片元件（取代 Base44 的圖片服務）。fittingType="fill" 會裁切填滿，"fit" 會完整顯示。
export const Image = React.forwardRef(({ fittingType = 'fill', className = '', style, ...props }, ref) => (
  <img
    ref={ref}
    decoding="async"
    draggable={false}
    className={className}
    style={{ objectFit: fittingType === 'fit' ? 'contain' : 'cover', ...style }}
    {...props}
  />
));
Image.displayName = 'Image';
export default Image;
