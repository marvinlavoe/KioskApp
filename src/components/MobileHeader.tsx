import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import AppLogo from './AppLogo';
import { cn } from '@/lib/utils';
import type { NavItem } from './MobileBottomNav';

interface MobileHeaderProps {
  items: NavItem[];
}

export default function MobileHeader({ items }: MobileHeaderProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <header className="flex items-center justify-between h-14 px-4 border-b bg-sidebar text-sidebar-foreground md:hidden safe-area-top">
      <AppLogo size="sm" showText className="text-sidebar-foreground" />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button className="p-2 rounded-md hover:bg-sidebar-accent/50">
            <Menu className="w-5 h-5" />
          </button>
        </SheetTrigger>
        <SheetContent side="right" className="w-64 bg-sidebar text-sidebar-foreground border-sidebar-border p-0">
          <div className="p-4 border-b border-sidebar-border">
            <AppLogo size="sm" showText className="text-sidebar-foreground" />
          </div>
          <nav className="py-3 px-2 space-y-1">
            {items.map((item) => {
              const active = location.pathname === item.path || (item.path === '/' && location.pathname === '/');
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    setOpen(false);
                  }}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors',
                    active ? 'bg-sidebar-accent text-sidebar-primary-foreground' : 'hover:bg-sidebar-accent/50'
                  )}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <span className="ml-auto px-1.5 py-0.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
