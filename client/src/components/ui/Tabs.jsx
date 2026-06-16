import { useState, createContext, useContext } from 'react';

const TabsContext = createContext(null);

export const Tabs = ({ value, onValueChange, children, className = "" }) => {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

export const TabsList = ({ className = "", children }) => (
  <div className={`inline-flex bg-slate-100 p-1 rounded-lg ${className}`}>
    {children}
  </div>
);

export const TabsTrigger = ({ value, children, className = "" }) => {
  const { value: selectedValue, onValueChange } = useContext(TabsContext);
  const isActive = selectedValue === value;
  
  return (
    <button
      onClick={() => onValueChange?.(value)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        isActive 
          ? "bg-white text-slate-900 shadow-sm" 
          : "text-slate-600 hover:text-slate-900"
      } ${className}`}
    >
      {children}
    </button>
  );
};

export const TabsContent = ({ value, children, className = "" }) => {
  const { value: selectedValue } = useContext(TabsContext);
  if (selectedValue !== value) return null;
  return <div className={className}>{children}</div>;
};