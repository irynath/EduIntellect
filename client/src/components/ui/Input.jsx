export const Input = ({ className = "", ...props }) => (
  <input 
    className={`input-field ${className}`}
    {...props}
  />
);