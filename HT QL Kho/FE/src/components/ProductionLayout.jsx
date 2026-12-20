import React from 'react';
import ERPHeader from './ERPHeader';
import ProductionSidebar from './ProductionSidebar';

export default function ProductionLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#F3F7FC] flex flex-col">
      <ERPHeader module="production" />
      <div className="flex flex-1">
        <ProductionSidebar />
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
