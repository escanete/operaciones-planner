import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RecursosAdmin } from '@/components/admin/RecursosAdmin';
import { ProyectosAdmin } from '@/components/admin/ProyectosAdmin';
import { ClientesAdmin } from '@/components/admin/ClientesAdmin';
import { CatalogosAdmin } from '@/components/admin/CatalogosAdmin';
import { EtiquetasAdmin } from '@/components/admin/EtiquetasAdmin';
import { MaterialesCatalogoAdmin } from '@/components/admin/MaterialesCatalogoAdmin';
import { UsuariosAdmin } from '@/components/admin/UsuariosAdmin';
import { AuditoriaAdmin } from '@/components/admin/AuditoriaAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function AdminPage() {
  const { user } = useAuthStore();
  const isSuperAdmin = user?.rol === 'SUPER_ADMIN';
  const [tab, setTab] = useState('recursos');

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Administración</h1>
        <p className="text-sm text-muted-foreground">
          Configuración global del sistema (CRM, Planner, Inventario)
        </p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="recursos">Recursos</TabsTrigger>
          <TabsTrigger value="proyectos">Proyectos</TabsTrigger>
          <TabsTrigger value="clientes">Clientes</TabsTrigger>
          <TabsTrigger value="etiquetas">Etiquetas</TabsTrigger>
          <TabsTrigger value="catalogos">Catálogos</TabsTrigger>
          <TabsTrigger value="materiales-catalogo">Cat. materiales</TabsTrigger>
          {isSuperAdmin && <TabsTrigger value="usuarios">Usuarios</TabsTrigger>}
          {isSuperAdmin && <TabsTrigger value="permisos">Roles y permisos</TabsTrigger>}
          {isSuperAdmin && <TabsTrigger value="auditoria">Auditoría</TabsTrigger>}
        </TabsList>

        <TabsContent value="recursos" className="mt-4">
          <RecursosAdmin />
        </TabsContent>
        <TabsContent value="proyectos" className="mt-4">
          <ProyectosAdmin />
        </TabsContent>
        <TabsContent value="clientes" className="mt-4">
          <ClientesAdmin />
        </TabsContent>
        <TabsContent value="etiquetas" className="mt-4">
          <EtiquetasAdmin />
        </TabsContent>
        <TabsContent value="catalogos" className="mt-4">
          <CatalogosAdmin />
        </TabsContent>
        <TabsContent value="materiales-catalogo" className="mt-4">
          <MaterialesCatalogoAdmin />
        </TabsContent>
        {isSuperAdmin && (
          <TabsContent value="usuarios" className="mt-4">
            <UsuariosAdmin />
          </TabsContent>
        )}
        {isSuperAdmin && (
          <TabsContent value="permisos" className="mt-4">
            <RolesPermisosAdmin />
          </TabsContent>
        )}
        {isSuperAdmin && (
          <TabsContent value="auditoria" className="mt-4">
            <AuditoriaAdmin />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

function RolesPermisosAdmin() {
  const roles = ['SUPER_ADMIN','GERENCIA','ADMIN_DEPTO','PLANIFICADOR','COMERCIAL','JEFE_AREA','OPERADOR','VISTA_SOLO'];
  const modules = [
    { key: 'crm', label: 'CRM' },
    { key: 'planner', label: 'Planner' },
    { key: 'inventario', label: 'Inventario' },
    { key: 'admin', label: 'Administración' },
  ];
  const defaultMatrix: Record<string, Record<string, boolean>> = {
    SUPER_ADMIN: { crm:true, planner:true, inventario:true, admin:true },
    GERENCIA: { crm:true, planner:true, inventario:true, admin:false },
    ADMIN_DEPTO: { crm:true, planner:true, inventario:true, admin:true },
    PLANIFICADOR:{ crm:true, planner:true, inventario:true, admin:false },
    COMERCIAL:   { crm:true, planner:true, inventario:true, admin:false },
    JEFE_AREA:   { crm:true, planner:true, inventario:true, admin:false },
    OPERADOR:    { crm:false, planner:true, inventario:true, admin:false },
    VISTA_SOLO:  { crm:false, planner:true, inventario:false, admin:false },
  };
  const defaultSensitive: Record<string, boolean> = {
    SUPER_ADMIN:true, GERENCIA:true, ADMIN_DEPTO:true, COMERCIAL:true, PLANIFICADOR:false, JEFE_AREA:false, OPERADOR:false, VISTA_SOLO:false,
  };
  const [matrix, setMatrix] = useState<Record<string,Record<string,boolean>>>(() => {
    try { return JSON.parse(localStorage.getItem('perm_matrix')||'') || defaultMatrix; } catch { return defaultMatrix; }
  });
  const [sensitive, setSensitive] = useState<Record<string,boolean>>(() => {
    try { return JSON.parse(localStorage.getItem('perm_sensitive')||'') || defaultSensitive; } catch { return defaultSensitive; }
  });
  const save = () => { localStorage.setItem('perm_matrix', JSON.stringify(matrix)); localStorage.setItem('perm_sensitive', JSON.stringify(sensitive)); alert('Configuración guardada (local). En siguiente fase se persistirá en BD/config global.'); };
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Matriz de acceso por módulo (global)</CardTitle></CardHeader>
        <CardContent className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b"><th className="py-2 text-left">Rol</th>{modules.map(m=><th key={m.key} className="py-2 text-center">{m.label}</th>)}<th className="py-2 text-center">Ve datos sensibles</th></tr></thead>
            <tbody>
              {roles.map(r => (
                <tr key={r} className="border-b">
                  <td className="py-2 font-medium">{r}</td>
                  {modules.map(m => (
                    <td key={m.key} className="py-2 text-center">
                      <input type="checkbox" checked={!!matrix[r]?.[m.key]} onChange={e=>setMatrix(p=>({...p,[r]:{...(p[r]||{}),[m.key]:e.target.checked}}))} />
                    </td>
                  ))}
                  <td className="py-2 text-center">
                    <input type="checkbox" checked={!!sensitive[r]} onChange={e=>setSensitive(p=>({...p,[r]:e.target.checked}))} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex items-center gap-3">
            <button className="rounded bg-primary px-3 py-2 text-sm text-white" onClick={save}>Guardar configuración</button>
            <p className="text-xs text-muted-foreground">Controla visibilidad de módulos y campos sensibles (costos, márgenes, sueldos, utilidad). Default aplicado en backend: GERENCIA/ADMIN_DEPTO/COMERCIAL/SUPER_ADMIN ven sensibles.</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Política aplicada (Fase 1)</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-1">
          <p>• Aprobación de ofertas: SUPER_ADMIN, GERENCIA, ADMIN_DEPTO.</p>
          <p>• Creación/edición de borradores: roles con acceso CRM.</p>
          <p>• Datos sensibles ocultos para ingeniería/operación (montos internos, márgenes, sueldos, utilidad).</p>
          <p>• Siguiente paso: persistir esta matriz en BD (config global) y aplicarla en backend por campo/acción.</p>
        </CardContent>
      </Card>
    </div>
  );
}
