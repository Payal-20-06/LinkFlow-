import React from 'react';
import logoDark from '../../assets/logo.png';
import logoLight from '../../assets/logo-light.png';

const BrandLogo = ({ size = 32, variant = 'dark', className = '', alt = 'LinkFlow logo' }) => {
  const src = variant === 'light' ? logoLight : logoDark;
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        display: 'block',
        flexShrink: 0,
      }}
    />
  );
};

export default BrandLogo;
