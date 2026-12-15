import React from 'react';
import { IconName } from '../../types/music';

interface PixelIconProps {
  name: IconName;
  inverted?: boolean;
  className?: string;
}

export const PixelIcon: React.FC<PixelIconProps> = ({ name, inverted = false, className = '' }) => {
  return (
    <img
      src={`/assets/icons/${name}.svg`}
      width={20}
      height={20}
      alt=""
      aria-hidden="true"
      className={`ico ${inverted ? 'ico-inv' : ''} ${className}`.trim()}
    />
  );
};
