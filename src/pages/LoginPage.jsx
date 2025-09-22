import React from 'react';
import AuthForm from '../components/AuthForm';
import Header from '../components/Header';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8 sm:py-12">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-blue-600 mb-4">منصة التميز</h1>
            <p className="text-gray-600 text-base sm:text-lg">أفضل طريقة لتعلم الكيمياء</p>
          </div>
          <AuthForm />
        </div>
      </main>
    </div>
  );
}