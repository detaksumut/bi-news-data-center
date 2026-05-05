import { BRANDING } from '../../constants';
import { cn } from '../../lib/utils';

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
}

export default function Logo({ className, iconOnly = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
        <img 
          src={BRANDING.logoUrl} 
          alt={BRANDING.name}
          className="w-full h-full object-contain relative z-10"
          referrerPolicy="no-referrer"
        />
      </div>
      {!iconOnly && (
        <div className="flex flex-col">
          <span className="text-lg font-black tracking-tight leading-none">{BRANDING.name}</span>
          <span className="text-[8px] uppercase tracking-wider font-bold opacity-70">{BRANDING.fullName}</span>
        </div>
      )}
    </div>
  );
}
