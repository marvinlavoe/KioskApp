import logo from '@/assets/myde_ghana_logo.png';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
  floating?: boolean;
}

const sizeMap = {
  sm: 'w-10 h-10',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
  xl: 'w-28 h-28',
};

export default function AppLogo({ size = 'md', showText = true, className = '', floating = false }: AppLogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src={logo}
        alt="Ministry of Youth Development & Empowerment — Republic of Ghana"
        className={`${sizeMap[size]} object-contain shrink-0 ${floating ? 'animate-float' : ''}`}
        style={{ minWidth: size === 'sm' ? 40 : size === 'md' ? 56 : size === 'lg' ? 80 : 112, minHeight: size === 'sm' ? 40 : size === 'md' ? 56 : size === 'lg' ? 80 : 112 }}
      />
      {showText && (
        <div className="flex flex-col">
          <span className="font-bold text-sm leading-tight">MYDE Ghana</span>
          <span className="text-[10px] text-muted-foreground leading-tight">Entry Management System</span>
        </div>
      )}
    </div>
  );
}
