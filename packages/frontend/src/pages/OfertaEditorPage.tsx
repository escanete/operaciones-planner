import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useClientes, useContactos, useOferta, useUpdateOferta, useNuevaVersionOferta } from '@/hooks/useApi';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Save, Send, CheckCircle2, Copy, Lock } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { defaultOfertaDatos } from './CrmPage';

type LineItem = { descripcion: string; cantidad: number; unidad: string; precioUnit?: number; costoUnit?: number; comentarios?: string };

function safeParse(json: string | undefined) {
  try { return { ...defaultOfertaDatos(), ...(JSON.parse(json || '{}') || {}) }; } catch { return defaultOfertaDatos(); }
}

export function OfertaEditorPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { data: oferta, isLoading } = useOferta(id);
  const { data: clientes } = useClientes();
  const update = useUpdateOferta();
  const nuevaVersion = useNuevaVersionOferta();

  const [form, setForm] = useState<any>(null);
  const [datos, setDatos] = useState<any>(defaultOfertaDatos());
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (oferta) {
      setForm({
        titulo: oferta.titulo || '',
        referencia: oferta.referencia || '',
        clienteId: oferta.clienteId || '',
        contactoId: oferta.contactoId || '',
        fechaEmision: oferta.fechaEmision ? String(oferta.fechaEmision).slice(0,10) : '',
        validezDias: oferta.validezDias ?? 30,
        moneda: oferta.moneda || 'UF',
        estado: oferta.estado,
        notasInternas: (oferta as any).notasInternas || '',
        totalOferta: (oferta as any).totalOferta ?? '',
      });
      setDatos(safeParse(oferta.datosJson));
      setDirty(false);
    }
  }, [oferta]);

  const { data: contactos } = useContactos(form?.clienteId || undefined);

  const canSeeSensitive = ['SUPER_ADMIN','GERENCIA','COMERCIAL','ADMIN_DEPTO'].includes(user?.rol || '') || !!(oferta as any)?._perms?.canSeeSensitive;
  const canApprove = ['SUPER_ADMIN','GERENCIA','ADMIN_DEPTO'].includes(user?.rol || '');
  const readOnly = oferta?.estado === 'APROBADA';

  if (isLoading || !form) return <div className="p-6 text-sm text-muted-foreground">Cargando oferta...</div>;
  if (!oferta) return <div className="p-6">Oferta no encontrada.</div>;

  const setF = (k: string, v: any) => { setForm((p: any) => ({ ...p, [k]: v })); setDirty(true); };
  const setD = (section: string, value: any) => { setDatos((p: any) => ({ ...p, [section]: value })); setDirty(true); };
  const setDG = (section: string, key: string, value: any) => { setDatos((p: any) => ({ ...p, [section]: { ...(p[section]||{}), [key]: value } })); setDirty(true); };

  const save = async (extra?: any) => {
    await update.mutateAsync({
      id,
      data: {
        titulo: form.titulo,
        referencia: form.referencia || null,
        clienteId: form.clienteId || null,
        contactoId: form.contactoId || null,
        fechaEmision: form.fechaEmision || null,
        validezDias: form.validezDias ? Number(form.validezDias) : null,
        moneda: form.moneda || 'UF',
        notasInternas: canSeeSensitive ? (form.notasInternas || null) : undefined,
        totalOferta: canSeeSensitive && form.totalOferta !== '' ? Number(form.totalOferta) : undefined,
        datosJson: JSON.stringify(datos),
        ...(extra || {}),
      },
    });
    setDirty(false);
  };

  const addLine = (section: keyof typeof datos) => {
    const arr = Array.isArray((datos as any)[section]) ? [...(datos as any)[section]] : [];
    arr.push({ descripcion: '', cantidad: 1, unidad: 'HH', precioUnit: 0, costoUnit: 0, comentarios: '' });
    setD(section as string, arr);
  };
  const updateLine = (section: string, idx: number, key: string, value: any) => {
    const arr = [...((datos as any)[section] || [])];
    arr[idx] = { ...arr[idx], [key]: value };
    setD(section, arr);
  };
  const removeLine = (section: string, idx: number) => {
    const arr = [...((datos as any)[section] || [])];
    arr.splice(idx, 1);
    setD(section, arr);
  };

  const renderLines = (section: string, title: string, showCost: boolean) => {
    const items: LineItem[] = (datos as any)[section] || [];
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-3">
          <CardTitle className="text-base">{title}</CardTitle>
          {!readOnly && <Button size="sm" variant="outline" onClick={() => addLine(section as any)}>+ Ítem</Button>}
        </CardHeader>
        <CardContent className="space-y-2">
          {items.length === 0 && <p className="text-sm text-muted-foreground">Sin ítems. Agrega líneas según lo que requiera esta oferta.</p>}
          {items.map((it, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-end border rounded-md p-2 bg-slate-50">
              <div className="col-span-4"><Label className="text-xs">Descripción</Label><Input value={it.descripcion} disabled={readOnly} onChange={e=>updateLine(section,idx,'descripcion',e.target.value)} /></div>
              <div className="col-span-1"><Label className="text-xs">Cant.</Label><Input type="number" value={it.cantidad} disabled={readOnly} onChange={e=>updateLine(section,idx,'cantidad',Number(e.target.value))} /></div>
              <div className="col-span-1"><Label className="text-xs">Unidad</Label><Input value={it.unidad} disabled={readOnly} onChange={e=>updateLine(section,idx,'unidad',e.target.value)} /></div>
              <div className="col-span-2"><Label className="text-xs">Precio venta</Label><Input type="number" value={it.precioUnit ?? 0} disabled={readOnly} onChange={e=>updateLine(section,idx,'precioUnit',Number(e.target.value))} /></div>
              {showCost && canSeeSensitive && <div className="col-span-2"><Label className="text-xs">Costo interno</Label><Input type="number" value={it.costoUnit ?? 0} disabled={readOnly} onChange={e=>updateLine(section,idx,'costoUnit',Number(e.target.value))} /></div>}
              <div className={showCost && canSeeSensitive ? 'col-span-1' : 'col-span-3'}><Label className="text-xs">Comentario</Label><Input value={it.comentarios || ''} disabled={readOnly} onChange={e=>updateLine(section,idx,'comentarios',e.target.value)} /></div>
              {!readOnly && <div className="col-span-1 flex justify-end"><Button variant="ghost" size="sm" onClick={()=>removeLine(section,idx)}>X</Button></div>}
            </div>
          ))}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/crm')}><ArrowLeft className="h-4 w-4 mr-1" />Volver</Button>
          <div>
            <h1 className="text-xl font-bold">{oferta.folio}-COF-{oferta.versionLabel} <span className="text-muted-foreground font-normal">/ {oferta.titulo}</span></h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge className="bg-slate-100 text-slate-800 hover:bg-slate-100">{oferta.estado}</Badge>
              {dirty && <span className="text-xs text-amber-600">Cambios sin guardar</span>}
              {readOnly && <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" />Aprobada: para editar crea una nueva versión</span>}
              {(oferta as any).proyecto && (
                <a className="text-xs text-primary hover:underline" href={`/proyectos/${(oferta as any).proyecto.id}`}>
                  Proyecto vinculado: {(oferta as any).proyecto.codigo || (oferta as any).proyecto.nombre}
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {!readOnly && <Button variant="outline" onClick={() => save()} disabled={update.isPending}><Save className="h-4 w-4 mr-1" />Guardar borrador</Button>}
          {!readOnly && oferta.estado !== 'EN_REVISION' && <Button variant="outline" onClick={() => save({ estado: 'EN_REVISION' })}><Send className="h-4 w-4 mr-1" />Enviar a revisión</Button>}
          {canApprove && oferta.estado !== 'APROBADA' && <Button onClick={() => save({ estado: 'APROBADA' })}><CheckCircle2 className="h-4 w-4 mr-1" />Aprobar</Button>}
          <Button variant="secondary" onClick={async ()=>{ const nv:any = await nuevaVersion.mutateAsync(id); navigate(`/crm/ofertas/${nv.id}`); }}><Copy className="h-4 w-4 mr-1" />Nueva versión</Button>
          <Button variant="outline" onClick={() => window.open(`/crm/ofertas/${id}/print`, '_blank')}>Vista cliente / Imprimir</Button>
        </div>
      </div>

      <Card>
        <CardHeader className="py-3"><CardTitle className="text-base">Datos generales (cabecera oferta)</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2"><Label>Título *</Label><Input value={form.titulo} disabled={readOnly} onChange={e=>setF('titulo',e.target.value)} /></div>
          <div><Label>Referencia / Código servicio</Label><Input value={form.referencia} disabled={readOnly} onChange={e=>setF('referencia',e.target.value)} /></div>
          <div><Label>Moneda</Label><Input value={form.moneda} disabled={readOnly} onChange={e=>setF('moneda',e.target.value)} /></div>
          <div>
            <Label>Cliente</Label>
            <select className="w-full rounded-md border px-3 py-2 text-sm" value={form.clienteId} disabled={readOnly} onChange={e=>{ setF('clienteId', e.target.value); setF('contactoId',''); }}>
              <option value="">(Sin cliente / prospecto)</option>
              {(clientes||[]).map((c:any)=>(<option key={c.id} value={c.id}>{c.nombre}</option>))}
            </select>
          </div>
          <div>
            <Label>Contacto</Label>
            <select className="w-full rounded-md border px-3 py-2 text-sm" value={form.contactoId} disabled={readOnly || !form.clienteId} onChange={e=>setF('contactoId',e.target.value)}>
              <option value="">(Seleccionar)</option>
              {(contactos||[]).map((c:any)=>(<option key={c.id} value={c.id}>{c.nombre}{c.cargo ? ` - ${c.cargo}` : ''}</option>))}
            </select>
          </div>
          <div><Label>Fecha emisión</Label><Input type="date" value={form.fechaEmision} disabled={readOnly} onChange={e=>setF('fechaEmision',e.target.value)} /></div>
          <div><Label>Validez (días)</Label><Input type="number" value={form.validezDias} disabled={readOnly} onChange={e=>setF('validezDias',e.target.value)} /></div>
          <div className="md:col-span-2"><Label>Descripción / Alcance</Label><Textarea value={datos.generales?.descripcion || ''} disabled={readOnly} onChange={e=>setDG('generales','descripcion',e.target.value)} /></div>
          <div className="md:col-span-2"><Label>Condiciones / Observaciones para cliente</Label><Textarea value={datos.generales?.condiciones || ''} disabled={readOnly} onChange={e=>setDG('generales','condiciones',e.target.value)} /></div>
        </CardContent>
      </Card>

      {renderLines('serviciosIngenieria', 'Servicios de ingeniería (HH)', true)}
      {renderLines('serviciosCampo', 'Servicios de campo / Adquisición de datos (HH / días)', true)}
      {renderLines('suministro', 'Suministros / Materiales / Equipos', true)}
      {renderLines('logistica', 'Logística y viáticos', true)}
      {renderLines('serviciosOpcionales', 'Servicios opcionales', true)}

      <Card>
        <CardHeader className="py-3"><CardTitle className="text-base">Resumen y salida al cliente</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2"><Label>Notas para documento cliente</Label><Textarea value={datos.resumenCliente?.notas || ''} disabled={readOnly} onChange={e=>setDG('resumenCliente','notas',e.target.value)} placeholder="Texto que aparecerá en la propuesta Word/PDF para el cliente." /></div>
          <div>
            <Label>Total oferta (visible según permisos)</Label>
            <Input type="number" value={form.totalOferta} disabled={readOnly || !canSeeSensitive} onChange={e=>setF('totalOferta',e.target.value)} />
            {!canSeeSensitive && <p className="text-xs text-muted-foreground mt-1">Oculto por permisos (monto sensible).</p>}
          </div>
        </CardContent>
      </Card>

      {canSeeSensitive && (
        <Card className="border-amber-200 bg-amber-50/30">
          <CardHeader className="py-3"><CardTitle className="text-base flex items-center gap-2">Interno (sensible) <span className="text-xs font-normal text-amber-700">solo roles autorizados</span></CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div><Label>Margen objetivo (%)</Label><Input type="number" value={datos.costosInternos?.margenObjetivo ?? 0} disabled={readOnly} onChange={e=>setDG('costosInternos','margenObjetivo',Number(e.target.value))} /></div>
            <div className="md:col-span-2"><Label>Notas internas</Label><Textarea value={form.notasInternas} disabled={readOnly} onChange={e=>setF('notasInternas',e.target.value)} /></div>
            <p className="md:col-span-3 text-xs text-amber-800">Estos campos no se muestran a roles sin permiso y no se incluyen en la salida cliente. La configuración fina por rol/campo se administrará en Administración Global.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
