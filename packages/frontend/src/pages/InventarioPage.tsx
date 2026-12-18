import { useState } from 'react';
import { useInventarioItems, useCreateInventarioItem, useUpdateInventarioItem, useDeleteInventarioItem, useInventarioMovimientos, useCreateInventarioMovimiento, useProyectos } from '@/hooks/useApi';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, ArrowLeftRight, Package } from 'lucide-react';

const estadoColor: Record<string,string> = { DISPONIBLE:'bg-green-100 text-green-800', EN_USO:'bg-blue-100 text-blue-800', MANTENCION:'bg-amber-100 text-amber-800', BAJA:'bg-red-100 text-red-800' };

export function InventarioPage() {
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState('');
  const { data: items, isLoading } = useInventarioItems({ q: q || undefined, tipo: tipo || undefined });
  const create = useCreateInventarioItem();
  const update = useUpdateInventarioItem();
  const del = useDeleteInventarioItem();
  const { data: proyectos } = useProyectos();
  const [open, setOpen] = useState(false);
  const [movOpen, setMovOpen] = useState<any>(null);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({ codigo:'', nombre:'', tipo:'CONSUMIBLE', categoria:'', unidad:'UN', stockActual:0, stockMinimo:0, estado:'DISPONIBLE', ubicacion:'', serial:'', proyectoId:'', costoRef:'', notas:'' });

  const startNew = () => { setEditing(null); setForm({ codigo:'', nombre:'', tipo:'CONSUMIBLE', categoria:'', unidad:'UN', stockActual:0, stockMinimo:0, estado:'DISPONIBLE', ubicacion:'', serial:'', proyectoId:'', costoRef:'', notas:'' }); setOpen(true); };
  const startEdit = (it:any) => { setEditing(it); setForm({ codigo:it.codigo||'', nombre:it.nombre||'', tipo:it.tipo||'CONSUMIBLE', categoria:it.categoria||'', unidad:it.unidad||'UN', stockActual:it.stockActual??0, stockMinimo:it.stockMinimo??0, estado:it.estado||'DISPONIBLE', ubicacion:it.ubicacion||'', serial:it.serial||'', proyectoId:it.proyectoId||'', costoRef:it.costoRef??'', notas:it.notas||'' }); setOpen(true); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload:any = { ...form, stockActual:Number(form.stockActual||0), stockMinimo:Number(form.stockMinimo||0), costoRef: form.costoRef===''?null:Number(form.costoRef), proyectoId: form.proyectoId||null, codigo: form.codigo||null, categoria: form.categoria||null, ubicacion: form.ubicacion||null, serial: form.serial||null, notas: form.notas||null };
    if (editing) await update.mutateAsync({ id: editing.id, data: payload }); else await create.mutateAsync(payload);
    setOpen(false);
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Inventario</h1>
          <p className="text-sm text-muted-foreground">Activos y consumibles unificados. Conectado a proyectos (Planner) y clientes/ofertas (CRM).</p>
        </div>
        <Button onClick={startNew}><Plus className="h-4 w-4 mr-1" />Nuevo ítem</Button>
      </div>

      <div className="flex gap-2">
        <Input placeholder="Buscar por nombre, código, serial..." value={q} onChange={e=>setQ(e.target.value)} className="max-w-sm" />
        <select className="rounded-md border px-3 py-2 text-sm" value={tipo} onChange={e=>setTipo(e.target.value)}>
          <option value="">Todos los tipos</option>
          <option value="CONSUMIBLE">Consumible</option>
          <option value="ACTIVO">Activo serializado</option>
        </select>
      </div>

      <Card>
        <CardHeader className="py-3"><CardTitle className="text-base flex items-center gap-2"><Package className="h-4 w-4" />Ítems</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <p className="text-sm text-muted-foreground">Cargando...</p> : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 pr-2">Código</th><th className="py-2 pr-2">Nombre</th><th className="py-2 pr-2">Tipo</th><th className="py-2 pr-2">Stock</th><th className="py-2 pr-2">Estado</th><th className="py-2 pr-2">Ubicación</th><th className="py-2 pr-2">Proyecto asignado</th><th className="py-2">Acciones</th>
                </tr></thead>
                <tbody>
                  {(items||[]).map((it:any)=>(
                    <tr key={it.id} className="border-b hover:bg-slate-50">
                      <td className="py-2 pr-2">{it.codigo||'-'}</td>
                      <td className="py-2 pr-2 font-medium">{it.nombre}{it.serial ? <span className="ml-2 text-xs text-muted-foreground">S/N: {it.serial}</span> : null}</td>
                      <td className="py-2 pr-2">{it.tipo}</td>
                      <td className="py-2 pr-2">{it.stockActual} {it.unidad||''} {it.stockMinimo>0 && it.stockActual<=it.stockMinimo ? <span className="text-xs text-red-600">(mín)</span>:''}</td>
                      <td className="py-2 pr-2"><span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${estadoColor[it.estado]||'bg-slate-100'}`}>{it.estado}</span></td>
                      <td className="py-2 pr-2">{it.ubicacion||'-'}</td>
                      <td className="py-2 pr-2">{it.proyecto ? (it.proyecto.codigo||it.proyecto.nombre) : '-'}</td>
                      <td className="py-2 flex gap-1">
                        <Button variant="ghost" size="sm" title="Movimiento" onClick={()=>setMovOpen(it)}><ArrowLeftRight className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={()=>startEdit(it)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={()=>{ if(confirm('¿Eliminar ítem?')) del.mutate(it.id); }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                      </td>
                    </tr>
                  ))}
                  {(!items||items.length===0) && <tr><td colSpan={8} className="py-8 text-center text-muted-foreground">Sin ítems de inventario.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? 'Editar ítem' : 'Nuevo ítem de inventario'}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="grid grid-cols-2 gap-3">
            <div><Label>Nombre *</Label><Input value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} required /></div>
            <div><Label>Código</Label><Input value={form.codigo} onChange={e=>setForm({...form,codigo:e.target.value})} /></div>
            <div><Label>Tipo</Label><select className="w-full rounded-md border px-3 py-2 text-sm" value={form.tipo} onChange={e=>setForm({...form,tipo:e.target.value})}><option value="CONSUMIBLE">Consumible</option><option value="ACTIVO">Activo serializado</option></select></div>
            <div><Label>Estado</Label><select className="w-full rounded-md border px-3 py-2 text-sm" value={form.estado} onChange={e=>setForm({...form,estado:e.target.value})}><option value="DISPONIBLE">Disponible</option><option value="EN_USO">En uso</option><option value="MANTENCION">Mantención</option><option value="BAJA">Baja</option></select></div>
            <div><Label>Categoría</Label><Input value={form.categoria} onChange={e=>setForm({...form,categoria:e.target.value})} /></div>
            <div><Label>Unidad</Label><Input value={form.unidad} onChange={e=>setForm({...form,unidad:e.target.value})} /></div>
            <div><Label>Stock actual</Label><Input type="number" value={form.stockActual} onChange={e=>setForm({...form,stockActual:e.target.value})} /></div>
            <div><Label>Stock mínimo</Label><Input type="number" value={form.stockMinimo} onChange={e=>setForm({...form,stockMinimo:e.target.value})} /></div>
            <div><Label>Ubicación</Label><Input value={form.ubicacion} onChange={e=>setForm({...form,ubicacion:e.target.value})} /></div>
            <div><Label>Serial (activos)</Label><Input value={form.serial} onChange={e=>setForm({...form,serial:e.target.value})} /></div>
            <div><Label>Proyecto asignado</Label><select className="w-full rounded-md border px-3 py-2 text-sm" value={form.proyectoId} onChange={e=>setForm({...form,proyectoId:e.target.value})}><option value="">(Ninguno)</option>{(proyectos||[]).map((p:any)=>(<option key={p.id} value={p.id}>{p.codigo?`${p.codigo} - `:''}{p.nombre}</option>))}</select></div>
            <div><Label>Costo ref.</Label><Input type="number" value={form.costoRef} onChange={e=>setForm({...form,costoRef:e.target.value})} /></div>
            <div className="col-span-2"><Label>Notas</Label><Input value={form.notas} onChange={e=>setForm({...form,notas:e.target.value})} /></div>
            <div className="col-span-2 flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancelar</Button><Button type="submit">Guardar</Button></div>
          </form>
        </DialogContent>
      </Dialog>

      <MovimientoDialog item={movOpen} onClose={()=>setMovOpen(null)} proyectos={proyectos||[]} />
    </div>
  );
}

function MovimientoDialog({ item, onClose, proyectos }: { item:any; onClose:()=>void; proyectos:any[] }) {
  const { data: movs } = useInventarioMovimientos(item?.id);
  const create = useCreateInventarioMovimiento();
  const [form, setForm] = useState({ tipo:'INGRESO', cantidad:1, proyectoId:'', notas:'' });
  if (!item) return null;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await create.mutateAsync({ itemId: item.id, data: { ...form, cantidad:Number(form.cantidad), proyectoId: form.proyectoId || null, notas: form.notas || null } });
    setForm({ tipo:'INGRESO', cantidad:1, proyectoId:'', notas:'' });
  };
  return (
    <Dialog open={!!item} onOpenChange={(o)=>{ if(!o) onClose(); }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>Movimientos: {item.nombre}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-4 gap-2 items-end border rounded-md p-3 bg-slate-50">
          <div><Label>Tipo</Label><select className="w-full rounded-md border px-3 py-2 text-sm" value={form.tipo} onChange={e=>setForm({...form,tipo:e.target.value})}><option value="INGRESO">Ingreso</option><option value="EGRESO">Egreso</option><option value="AJUSTE">Ajuste (set stock)</option><option value="ASIGNACION">Asignación a proyecto</option><option value="DEVOLUCION">Devolución</option><option value="BAJA">Baja</option></select></div>
          <div><Label>Cantidad</Label><Input type="number" value={form.cantidad} onChange={e=>setForm({...form,cantidad:Number(e.target.value)})} /></div>
          <div><Label>Proyecto</Label><select className="w-full rounded-md border px-3 py-2 text-sm" value={form.proyectoId} onChange={e=>setForm({...form,proyectoId:e.target.value})}><option value="">(Ninguno)</option>{proyectos.map((p:any)=>(<option key={p.id} value={p.id}>{p.codigo||p.nombre}</option>))}</select></div>
          <div><Button type="submit" className="w-full" disabled={create.isPending}>Registrar</Button></div>
          <div className="col-span-4"><Label>Notas</Label><Input value={form.notas} onChange={e=>setForm({...form,notas:e.target.value})} /></div>
        </form>
        <div className="max-h-64 overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-2">Fecha</th><th className="py-2 pr-2">Tipo</th><th className="py-2 pr-2">Cant.</th><th className="py-2 pr-2">Proyecto</th><th className="py-2 pr-2">Notas</th></tr></thead>
            <tbody>
              {(movs||[]).map((m:any)=>(<tr key={m.id} className="border-b"><td className="py-2 pr-2">{new Date(m.fecha).toLocaleString()}</td><td className="py-2 pr-2">{m.tipo}</td><td className="py-2 pr-2">{m.cantidad}</td><td className="py-2 pr-2">{m.proyecto?.codigo||m.proyecto?.nombre||'-'}</td><td className="py-2 pr-2">{m.notas||'-'}</td></tr>))}
              {(!movs||movs.length===0) && <tr><td colSpan={5} className="py-4 text-center text-muted-foreground">Sin movimientos.</td></tr>}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
