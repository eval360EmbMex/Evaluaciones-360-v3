import React from 'react';

interface ErrorDisplayProps {
  message: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message }) => (
  <div className="bg-red-900/50 border-l-4 border-red-500 text-red-300 p-4 rounded-md shadow-lg" role="alert">
    <p className="font-bold text-red-400">Error</p>
    <p>{message}</p>
  </div>
);
