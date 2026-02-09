import logo from '@/assets/myde_ghana_logo.avif';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-14 h-14',
  xl: 'w-24 h-24',
};

export default function AppLogo({ size = 'md', showText = true, className = '' }: AppLogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img src={logo} alt="Ministry of Development Ghana" className={`${sizeMap[size]} rounded-lg object-contain shrink-0`} />
      {showText && (
        <span className="font-semibold text-sm truncate">MYDE Ghana</span>
      )}
    </div>
  );
}
