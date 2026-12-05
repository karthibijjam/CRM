import React from 'react';
import { BusinessUnit } from '../types/crm';

interface BusinessAvatarProps {
  business: BusinessUnit;
  size?: 'sm' | 'md';
  inverted?: boolean;
}

export const BusinessAvatar: React.FC<BusinessAvatarProps> = ({
  business,
  size = 'sm',
  inverted = false,
}) => {
  if (business.logoUrl) {
    const dim = size === 'md' ? 'h-8 w-8 rounded-lg' : 'h-5 w-5 rounded-md';
    return (
      <img
        src={business.logoUrl}
        alt={`${business.shortName} logo`}
        className={`${dim} shrink-0 border border-slate-200 bg-white object-cover`}
      />
    );
  }

  const dotDim = size === 'md' ? 'h-3 w-3' : 'h-2.5 w-2.5';
  return (
    <span
      className={`${dotDim} shrink-0 rounded-full ${
        inverted ? 'bg-white' : business.dotClass
      }`}
    />
  );
};
