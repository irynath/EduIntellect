
export const Select = ({ value, onValueChange, children, className = "" }) => (
  <select
    value={value}
    onChange={(e) => onValueChange?.(e.target.value)}
    className={`px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none ${className}`}
  >
    {children}
  </select>
);

export const SelectTrigger = ({ className = "", children }) => (
  <>{children}</>
);


export const SelectValue = ({ placeholder }) => (
  <option disabled hidden value="">{placeholder}</option>
);


export const SelectContent = ({ children }) => <>{children}</>;


export const SelectItem = ({ value, children }) => (
  <option value={value}>{children}</option>
);