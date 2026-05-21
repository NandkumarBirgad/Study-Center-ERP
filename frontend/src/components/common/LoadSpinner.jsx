import React from 'react';
import { GraduationCap } from 'lucide-react';

const LoadingSpinner = ({ size = 'md', fullScreen = false, label = 'Loading…' }) => {
  const sizeClasses = { sm: 'w-5 h-5 border-2', md: 'w-8 h-8 border-2', lg: 'w-12 h-12 border-[3px]' };

  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <div className={`${sizeClasses[size]} border-[#1a6fdf] border-t-transparent rounded-full animate-spin`} />
      {fullScreen && <p className="text-sm text-gray-500 font-medium">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: '#f0f2f5' }}>
        <div className="text-center">
          <div className="w-12 h-12 bg-[#1a6fdf] rounded-xl flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          {spinner}
        </div>
      </div>
    );
  }

  return <div className="flex items-center justify-center p-6">{spinner}</div>;
};

export default LoadingSpinner;