export const Progress = ({ value, className = "" }) => (
  <div className={`w-full bg-slate-100 rounded-full h-3 ${className}`}>
    <div 
      className="bg-primary-600 h-3 rounded-full transition-all duration-300" 
      style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
    />
  </div>
);