import React from 'react';

export default function StatCard({ title, value }) {
  return (
    <div className="card text-center p-4">
      <h3 className="text-xl sm:text-2xl font-bold mb-1">{value}</h3>
      <p className="text-gray-600 text-sm sm:text-base">{title}</p>
    </div>
  );
}