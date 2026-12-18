import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CalendarDays, LogOut, Settings, User, CalendarCheck, LayoutGrid, Briefcase, Boxes, Shield, ChevronDown } from 'lucide-react';
import { usePlanningStore } from '@/stores/planningStore';

const modules = [
  { key: 'crm', label: 'CRM', to: '/crm', icon: Briefcase, roles: ['SUPER_ADMIN','ADMIN_DEPTO','PLANIFICADOR','COMERCIAL','GERENCIA','JEFE_AREA'] },
  { key: 'planner', label: 'Planner', to: '/planning', icon: LayoutGrid, roles: ['SUPER_ADMIN','ADMIN_DEPTO','PLANIFICADOR','COMERCIAL','GERENCIA','JEFE_AREA','OPERADOR'] },
  { key: 'inventario', label: 'Inventario', to: '/inventario', icon: Boxes, roles: ['SUPER_ADMIN','ADMIN_DEPTO','PLANIFICADOR','COMERCIAL','GERENCIA','JEFE_AREA','OPERADOR'] },
  { key: 'admin', label: 'Administración', to: '/admin', icon: Shield, roles: ['SUPER_ADMIN','ADMIN_DEPTO'] },
];

export function Header() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const setViewMode = usePlanningStore((s) => s.setViewMode);

  const goPlanning = (mode: 'grid' | 'gantt') => {
    setViewMode(mode);
    navigate('/planning');
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/sign-out', { method: 'POST' });
      logout();
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const getInitials = (name: string, apellido?: string) => {
    return `${name?.charAt(0) || ''}${apellido?.charAt(0) || ''}`.toUpperCase();
  };
  const displayName = (user as any)?.name || (user as any)?.nombre || '';
  const displayApellido = (user as any)?.apellido || '';

  const visibleModules = modules.filter(m => !user?.rol || m.roles.includes(user.rol));
  const activeModule = visibleModules.find(m => location.pathname.startsWith(m.to)) || (location.pathname.startsWith('/proyectos') || location.pathname.startsWith('/reportes') || location.pathname.startsWith('/mi-agenda') ? modules[1] : null);

  return (
    <header className="flex h-14 items-center justify-between border-b bg-white px-4 shadow-sm">
      <div className="flex items-center gap-4">
        <Link to="/planning" className="flex items-center gap-2">
          <CalendarDays className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold text-primary">Operaciones</span>
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">PLATAFORMA</span>
        </Link>

        <nav className="flex items-center gap-1">
          {visibleModules.map((m) => {
            const Icon = m.icon;
            const active = activeModule?.key === m.key;
            if (m.key === 'planner') {
              return (
                <DropdownMenu key={m.key}>
                  <DropdownMenuTrigger asChild>
                    <Button variant={active ? 'secondary' : 'ghost'} size="sm" className="gap-1.5">
                      <Icon className="h-4 w-4" /> {m.label} <ChevronDown className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem onClick={() => goPlanning('grid')}>Planificación (grilla)</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => goPlanning('gantt')}>Planificación (Gantt)</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/proyectos')}>Proyectos</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/mi-agenda')}>Mi agenda</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/reportes')}>Reportes</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            }
            return (
              <Link key={m.key} to={m.to}>
                <Button variant={active ? 'secondary' : 'ghost'} size="sm" className="gap-1.5">
                  <Icon className="h-4 w-4" /> {m.label}
                </Button>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={(user as any)?.avatar || (user as any)?.image} />
                <AvatarFallback>{getInitials(displayName, displayApellido)}</AvatarFallback>
              </Avatar>
              <span className="hidden text-sm md:inline-block">
                {displayName} {displayApellido}
              </span>
              <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 md:inline-block">{user?.rol}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/mi-agenda')}>
              <CalendarCheck className="mr-2 h-4 w-4" /> Mi agenda
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/perfil')}>
              <User className="mr-2 h-4 w-4" /> Perfil
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/configuracion')}>
              <Settings className="mr-2 h-4 w-4" /> Configuración
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" /> Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
