export const Card = ({ children, className = '', onClick }) => {
  const baseClasses = 'bg-white rounded-lg shadow-md p-6 border border-gray-100';
  const clickableClasses = onClick ? 'cursor-pointer hover:shadow-lg transition-shadow duration-200' : '';

  return (
    <div
      className={`${baseClasses} ${clickableClasses} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
