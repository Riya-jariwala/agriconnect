import React from 'react';
import { Link } from 'react-router-dom';
import { FaSeedling, FaArrowLeft } from 'react-icons/fa';

const NotFound = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
    <div className="text-center">
      <div className="bg-primary-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
        <FaSeedling className="text-primary-600 text-4xl" />
      </div>
      <h1 className="font-display text-8xl font-bold text-primary-600 mb-2">404</h1>
      <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">Page Not Found</h2>
      <p className="text-gray-500 mb-8 max-w-sm mx-auto">
        Looks like this crop hasn't been listed yet! The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="btn-primary inline-flex items-center gap-2">
        <FaArrowLeft /> Back to Home
      </Link>
    </div>
  </div>
);

export default NotFound;
