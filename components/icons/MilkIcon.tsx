import React from 'react';

export const MilkIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      {/* Body of the carton */}
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 21V8.25a2.25 2.25 0 012.25-2.25h7.5A2.25 2.25 0 0118 8.25V21M6 21H4.5m1.5 0h12m0 0H19.5" />
      {/* Top part */}
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 8.25L8.25 3h7.5L18 8.25" />
      {/* Spout */}
      <circle cx="15.5" cy="6" r="1" strokeLinecap="round" strokeLinejoin="round" />
      {/* Wave design */}
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 15c1.5-1.5 3 1.5 4.5 0s3-1.5 4.5 0" />
    </svg>
);
