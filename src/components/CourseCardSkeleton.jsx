import React from 'react';

export default function CourseCardSkeleton() {
  return (
    <div className="card animate-pulse p-4 sm:p-6">
      <div className="h-5 sm:h-6 bg-gray-300 rounded w-3/4 mb-4"></div>
      
      <div className="space-y-2">
        <div className="h-4 bg-gray-300 rounded w-full"></div>
        <div className="h-4 bg-gray-300 rounded w-5/6"></div>
      </div>

      <div className="flex justify-between items-center mt-6 mb-4">
        <div className="h-4 bg-gray-300 rounded w-1/4"></div>
        <div className="h-5 sm:h-6 bg-gray-300 rounded w-1/3"></div>
      </div>

      <div className="flex gap-2">
        <div className="h-10 bg-gray-300 rounded-lg w-full"></div>
        <div className="h-10 bg-gray-300 rounded-lg w-full"></div>
      </div>
    </div>
  );
}