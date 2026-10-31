import React from 'react';

interface AvatarBadgeProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({ 
  name, 
  size = 'md', 
  className = '' 
}) => {
  // Generate consistent initials from name (e.g., "Aarav Sharma" -> "AS")
  const getInitials = (fullName: string) => {
    if (!fullName) return 'U';
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Generate deterministic gradient background based on name
  const getColorScheme = (fullName: string) => {
    const schemes = [
      'from-indigo-600 to-indigo-800 text-indigo-100 border-indigo-500/40',
      'from-cyan-600 to-blue-800 text-cyan-100 border-cyan-500/40',
      'from-emerald-600 to-teal-800 text-emerald-100 border-emerald-500/40',
      'from-violet-600 to-purple-800 text-violet-100 border-violet-500/40',
      'from-amber-600 to-orange-800 text-amber-100 border-amber-500/40',
      'from-rose-600 to-pink-800 text-rose-100 border-rose-500/40',
    ];
    let hash = 0;
    for (let i = 0; i < fullName.length; i++) {
      hash = fullName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % schemes.length;
    return schemes[index];
  };

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm font-semibold',
    xl: 'w-14 h-14 text-base font-bold',
  };

  const initials = getInitials(name);
  const color = getColorScheme(name);

  return (
    <div
      className={`rounded-full bg-gradient-to-br ${color} flex items-center justify-center font-bold tracking-wider border shadow-sm shrink-0 select-none ${sizeClasses[size]} ${className}`}
      title={name}
      aria-label={name}
    >
      {initials}
    </div>
  );
};
