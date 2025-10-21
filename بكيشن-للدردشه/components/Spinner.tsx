import React from 'react';

const Spinner: React.FC = () => (
  <div className="flex items-center space-x-1 rtl:space-x-reverse">
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
  </div>
);

export default Spinner;
