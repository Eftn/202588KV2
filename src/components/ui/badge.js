import { jsx as _jsx } from "react/jsx-runtime";
export const Badge = ({ children, variant = 'default', className = '' }) => {
    const baseClasses = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors';
    const variantClasses = {
        default: 'bg-blue-100 text-blue-800',
        secondary: 'bg-gray-100 text-gray-800',
        outline: 'border border-gray-300 text-gray-700',
        destructive: 'bg-red-100 text-red-800'
    };
    return (_jsx("span", { className: `${baseClasses} ${variantClasses[variant]} ${className}`, children: children }));
};
