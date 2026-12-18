import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useClientes, useCreateCliente, useUpdateCliente, useContactos, useCreateContacto, useUpdateContacto, useDeleteContacto, useOfertas, useCreateOferta, useDeleteOferta, useNuevaVersionOferta } from '@/hooks/useApi';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, FileText, Users, Building2, Copy } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

const estadoColor: Record<string, string> = {
  BORRADOR: 'bg-slate-100 text-slate-700',
  EN_REVISION: 'bg-amber-100 text-amber-800',
  APROBADA: 'bg-green-100 text-green-800',
  RECHAZADA: 'bg-red-100 text-red-800',
  ENVIADA: 'bg-blue-100 text-blue-800',
};

export function CrmPage() {
  const [tab, setTab] = useState('ofertas');
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">CRM</h1>
          <p className="text-sm text-muted-foreground">Clientes, contactos y ofertas técnicas (conectado a Planner e Inventario).</p>
        </div>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="ofertas" className="gap-2"><FileText className="h-4 w-4" />Ofertas</TabsTrigger>
          <TabsTrigger value="clientes" className="gap-2"><Building2 className="h-4 w-4" />Clientes</TabsTrigger>
          <TabsTrigger value="contactos" className="gap-2"><Users className="h-4 w-4" />Contactos</TabsTrigger>
        </TabsList>
        <TabsContent value="ofertas" className="mt-4"><OfertasTab /></TabsContent>
        <TabsContent value="clientes" className="mt-4"><ClientesTab /></TabsContent>
        <TabsContent value="contactos" className="mt-4"><ContactosTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function OfertasTab() {
  const navigate = useNavigate();
  const { data: ofertas, isLoading } = useOfertas();
  const createOferta = useCreateOferta();
  const del = useDeleteOferta();
  const nuevaVersion = useNuevaVersionOferta();
  const { user } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ folio: '', titulo: '', referencia: '', moneda: 'UF' });

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created: any = await createOferta.mutateAsync({
      folio: form.folio,
      titulo: form.titulo,
      referencia: form.referencia || null,
      moneda: form.moneda || 'UF',
      estado: 'BORRADOR',
      versionLabel: '1.0',
      datosJson: JSON.stringify(defaultOfertaDatos()),
    });
    setOpen(false);
    setForm({ folio: '', titulo: '', referencia: '', moneda: 'UF' });
    navigate(`/crm/ofertas/${created.id}`);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Ofertas técnicas</CardTitle>
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-1" />Nueva oferta</Button>
      </CardHeader>
      <CardContent>
        {isLoading ? <p className="text-sm text-muted-foreground">Cargando...</p> : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 pr-3">Folio</th>
                  <th className="py-2 pr-3">Título</th>
                  <th className="py-2 pr-3">Cliente</th>
                  <th className="py-2 pr-3">Estado</th>
                  <th className="py-2 pr-3">Responsable</th>
                  <th className="py-2 pr-3">Actualizada</th>
                  <th className="py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {(ofertas || []).map((o: any) => (
                  <tr key={o.id} className="border-b hover:bg-slate-50">
                    <td className="py-2 pr-3 font-medium"><Link className="text-primary hover:underline" to={`/crm/ofertas/${o.id}`}>{o.folio}-COF-{o.versionLabel}</Link></td>
                    <td className="py-2 pr-3">{o.titulo}</td>
                    <td className="py-2 pr-3">{o.cliente?.nombre || '-'}</td>
                    <td className="py-2 pr-3"><span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${estadoColor[o.estado] || 'bg-slate-100'}`}>{o.estado}</span></td>
                    <td className="py-2 pr-3">{o.responsable ? `${o.responsable.name} ${o.responsable.apellido || ''}` : '-'}</td>
                    <td className="py-2 pr-3">{new Date(o.updatedAt).toLocaleString()}</td>
                    <td className="py-2 flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/crm/ofertas/${o.id}`)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" title="Nueva versión" onClick={async () => { const nv: any = await nuevaVersion.mutateAsync(o.id); navigate(`/crm/ofertas/${nv.id}`); }}><Copy className="h-4 w-4" /></Button>
                      {['SUPER_ADMIN','ADMIN_DEPTO','GERENCIA'].includes(user?.rol || '') && (
                        <Button variant="ghost" size="sm" onClick={() => { if (confirm('¿Eliminar oferta?')) del.mutate(o.id); }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                      )}
                    </td>
                  </tr>
                ))}
                {(!ofertas || ofertas.length === 0) && (
                  <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">No hay ofertas aún. Crea la primera.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nueva oferta (borrador)</DialogTitle></DialogHeader>
          <form onSubmit={onCreate} className="space-y-3">
            <div><Label>Folio base *</Label><Input placeholder="Ej: S24030" value={form.folio} onChange={e => setForm({ ...form, folio: e.target.value })} required /></div>
            <div><Label>Título *</Label><Input placeholder="Ej: Servicio monitoreo condición turbinas" value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} required /></div>
            <div><Label>Referencia / Código interno</Label><Input value={form.referencia} onChange={e => setForm({ ...form, referencia: e.target.value })} /></div>
            <div><Label>Moneda</Label><Input value={form.moneda} onChange={e => setForm({ ...form, moneda: e.target.value })} /></div>
            <p className="text-xs text-muted-foreground">Se creará como BORRADOR versión 1.0. Podrás completar las secciones tipo canvas y luego enviarla a aprobación.</p>
            <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button type="submit" disabled={createOferta.isPending}>Crear borrador</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function ClientesTab() {
  const { data: clientes, isLoading } = useClientes();
  const create = useCreateCliente();
  const update = useUpdateCliente();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ nombre: '', codigo: '', contacto: '', email: '', telefono: '', direccion: '', activo: true });

  const startNew = () => { setEditing(null); setForm({ nombre: '', codigo: '', contacto: '', email: '', telefono: '', direccion: '', activo: true }); setOpen(true); };
  const startEdit = (c: any) => { setEditing(c); setForm({ nombre: c.nombre||'', codigo: c.codigo||'', contacto: c.contacto||'', email: c.email||'', telefono: c.telefono||'', direccion: c.direccion||'', activo: c.activo ?? true }); setOpen(true); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, codigo: form.codigo || undefined, contacto: form.contacto || undefined, email: form.email || undefined, telefono: form.telefono || undefined, direccion: form.direccion || undefined };
    if (editing) await update.mutateAsync({ id: editing.id, data: payload }); else await create.mutateAsync(payload);
    setOpen(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Clientes</CardTitle>
        <Button size="sm" onClick={startNew}><Plus className="h-4 w-4 mr-1" />Nuevo cliente</Button>
      </CardHeader>
      <CardContent>
        {isLoading ? <p className="text-sm text-muted-foreground">Cargando...</p> : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-3">Nombre</th><th className="py-2 pr-3">Código</th><th className="py-2 pr-3">Contacto</th><th className="py-2 pr-3">Email</th><th className="py-2 pr-3">Teléfono</th><th className="py-2 pr-3">Proyectos</th><th className="py-2">Acciones</th></tr></thead>
              <tbody>
                {(clientes || []).map((c: any) => (
                  <tr key={c.id} className="border-b hover:bg-slate-50">
                    <td className="py-2 pr-3 font-medium">{c.nombre}</td>
                    <td className="py-2 pr-3">{c.codigo || '-'}</td>
                    <td className="py-2 pr-3">{c.contacto || '-'}</td>
                    <td className="py-2 pr-3">{c.email || '-'}</td>
                    <td className="py-2 pr-3">{c.telefono || '-'}</td>
                    <td className="py-2 pr-3">{c._count?.proyectos ?? 0}</td>
                    <td className="py-2"><Button variant="ghost" size="sm" onClick={() => startEdit(c)}><Pencil className="h-4 w-4" /></Button></td>
                  </tr>
                ))}
                {(!clientes || clientes.length === 0) && <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">Sin clientes.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Editar cliente' : 'Nuevo cliente'}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-3">
            <div><Label>Nombre *</Label><Input value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Código</Label><Input value={form.codigo} onChange={e=>setForm({...form,codigo:e.target.value})} /></div>
              <div><Label>Contacto principal</Label><Input value={form.contacto} onChange={e=>setForm({...form,contacto:e.target.value})} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Email</Label><Input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
              <div><Label>Teléfono</Label><Input value={form.telefono} onChange={e=>setForm({...form,telefono:e.target.value})} /></div>
            </div>
            <div><Label>Dirección</Label><Input value={form.direccion} onChange={e=>setForm({...form,direccion:e.target.value})} /></div>
            <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancelar</Button><Button type="submit">Guardar</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function ContactosTab() {
  const { data: clientes } = useClientes();
  const { data: contactos, isLoading } = useContactos();
  const create = useCreateContacto();
  const update = useUpdateContacto();
  const del = useDeleteContacto();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ clienteId: '', nombre: '', cargo: '', email: '', telefono: '', esPrincipal: false, activo: true, notas: '' });

  const startNew = () => { setEditing(null); setForm({ clienteId: (clientes?.[0] as any)?.id || '', nombre: '', cargo: '', email: '', telefono: '', esPrincipal: false, activo: true, notas: '' }); setOpen(true); };
  const startEdit = (c: any) => { setEditing(c); setForm({ clienteId: c.clienteId, nombre: c.nombre||'', cargo: c.cargo||'', email: c.email||'', telefono: c.telefono||'', esPrincipal: !!c.esPrincipal, activo: c.activo ?? true, notas: c.notas||'' }); setOpen(true); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, cargo: form.cargo || undefined, email: form.email || undefined, telefono: form.telefono || undefined, notas: form.notas || undefined };
    if (editing) await update.mutateAsync({ id: editing.id, data: payload }); else await create.mutateAsync(payload);
    setOpen(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Contactos</CardTitle>
        <Button size="sm" onClick={startNew} disabled={!clientes || clientes.length===0}><Plus className="h-4 w-4 mr-1" />Nuevo contacto</Button>
      </CardHeader>
      <CardContent>
        {isLoading ? <p className="text-sm text-muted-foreground">Cargando...</p> : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-3">Nombre</th><th className="py-2 pr-3">Cliente</th><th className="py-2 pr-3">Cargo</th><th className="py-2 pr-3">Email</th><th className="py-2 pr-3">Teléfono</th><th className="py-2 pr-3">Principal</th><th className="py-2">Acciones</th></tr></thead>
              <tbody>
                {(contactos || []).map((c: any) => (
                  <tr key={c.id} className="border-b hover:bg-slate-50">
                    <td className="py-2 pr-3 font-medium">{c.nombre}</td>
                    <td className="py-2 pr-3">{c.cliente?.nombre || '-'}</td>
                    <td className="py-2 pr-3">{c.cargo || '-'}</td>
                    <td className="py-2 pr-3">{c.email || '-'}</td>
                    <td className="py-2 pr-3">{c.telefono || '-'}</td>
                    <td className="py-2 pr-3">{c.esPrincipal ? <Badge>Principal</Badge> : '-'}</td>
                    <td className="py-2 flex gap-1">
                      <Button variant="ghost" size="sm" onClick={()=>startEdit(c)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={()=>{ if(confirm('¿Eliminar contacto?')) del.mutate(c.id); }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                    </td>
                  </tr>
                ))}
                {(!contactos || contactos.length === 0) && <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">Sin contactos. Crea un cliente primero.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Editar contacto' : 'Nuevo contacto'}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-3">
            <div>
              <Label>Cliente *</Label>
              <select className="w-full rounded-md border px-3 py-2 text-sm" value={form.clienteId} onChange={e=>setForm({...form,clienteId:e.target.value})} required>
                <option value="">Seleccionar...</option>
                {(clientes||[]).map((c:any)=>(<option key={c.id} value={c.id}>{c.nombre}</option>))}
              </select>
            </div>
            <div><Label>Nombre *</Label><Input value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Cargo</Label><Input value={form.cargo} onChange={e=>setForm({...form,cargo:e.target.value})} /></div>
              <div><Label>Teléfono</Label><Input value={form.telefono} onChange={e=>setForm({...form,telefono:e.target.value})} /></div>
            </div>
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
            <div><Label>Notas</Label><Input value={form.notas} onChange={e=>setForm({...form,notas:e.target.value})} /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.esPrincipal} onChange={e=>setForm({...form,esPrincipal:e.target.checked})} /> Contacto principal</label>
            <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancelar</Button><Button type="submit">Guardar</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

export function defaultOfertaDatos() {
  return {
    generales: {
      codigoServicio: '',
      tipoServicio: '',
      lugar: '',
      fechaEstimada: '',
      descripcion: '',
      condiciones: '',
    },
    serviciosIngenieria: [] as any[],
    serviciosCampo: [] as any[],
    suministro: [] as any[],
    logistica: [] as any[],
    serviciosOpcionales: [] as any[],
    resumenCliente: { notas: '', incluirDescuentos: false },
    // campos sensibles (solo roles autorizados)
    costosInternos: { margenObjetivo: 0, observaciones: '' },
  };
}
