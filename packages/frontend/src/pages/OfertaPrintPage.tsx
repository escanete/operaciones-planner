import { useParams } from 'react-router-dom';
import { useOferta } from '@/hooks/useApi';

function money(v: any, moneda?: string) {
  if (v === null || v === undefined || v === '') return '-';
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  return `${moneda || ''} ${n.toLocaleString('es-CL')}`.trim();
}

export function OfertaPrintPage() {
  const { id = '' } = useParams();
  const { data: oferta, isLoading } = useOferta(id);
  if (isLoading) return <div className="p-8">Cargando...</div>;
  if (!oferta) return <div className="p-8">Oferta no encontrada.</div>;
  const datos: any = (() => { try { return JSON.parse(oferta.datosJson || '{}'); } catch { return {}; } })();
  const sections = [
    { key: 'serviciosIngenieria', title: 'Servicios de Ingenieria' },
    { key: 'serviciosCampo', title: 'Servicios de Campo / Adquisicion de datos' },
    { key: 'suministro', title: 'Suministros' },
    { key: 'logistica', title: 'Logistica y viaticos' },
    { key: 'serviciosOpcionales', title: 'Servicios Opcionales' },
  ];
  return (
    <div className="bg-white text-black min-h-screen p-8 max-w-5xl mx-auto">
      <div className="flex items-start justify-between border-b pb-4 mb-4">
        <div>
          <div className="text-xs text-gray-500">Oferta Tecnica Comercial</div>
          <h1 className="text-2xl font-bold mt-1">{oferta.titulo}</h1>
          <div className="text-sm text-gray-700 mt-1">Oferta N {oferta.folio}-COF-{oferta.versionLabel}</div>
        </div>
        <div className="text-right text-sm">
          <div><b>Fecha:</b> {oferta.fechaEmision ? String(oferta.fechaEmision).slice(0, 10) : '-'}</div>
          <div><b>Validez:</b> {oferta.validezDias || 30} dias</div>
          <div><b>Estado:</b> {oferta.estado}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm mb-6">
        <div className="border rounded p-3">
          <div className="font-semibold mb-1">Cliente</div>
          <div>{(oferta as any).cliente?.nombre || '-'}</div>
          <div>{(oferta as any).cliente?.direccion || ''}</div>
          <div>{(oferta as any).cliente?.email || ''}</div>
        </div>
        <div className="border rounded p-3">
          <div className="font-semibold mb-1">Contacto</div>
          <div>{(oferta as any).contacto?.nombre || (oferta as any).cliente?.contacto || '-'}</div>
          <div>{(oferta as any).contacto?.cargo || ''}</div>
          <div>{(oferta as any).contacto?.email || ''}</div>
        </div>
      </div>

      {datos?.generales?.descripcion && (
        <div className="mb-4">
          <h2 className="font-semibold border-b mb-2">Alcance / Descripcion</h2>
          <p className="text-sm whitespace-pre-wrap">{datos.generales.descripcion}</p>
        </div>
      )}

      {sections.map((sec) => {
        const items = Array.isArray(datos?.[sec.key]) ? datos[sec.key] : [];
        if (items.length === 0) return null;
        return (
          <div key={sec.key} className="mb-4">
            <h2 className="font-semibold border-b mb-2">{sec.title}</h2>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border px-2 py-1 text-left">Item</th>
                  <th className="border px-2 py-1 text-left">Descripcion</th>
                  <th className="border px-2 py-1 text-right">Cant.</th>
                  <th className="border px-2 py-1 text-left">Unidad</th>
                  <th className="border px-2 py-1 text-right">Precio</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it: any, i: number) => (
                  <tr key={i}>
                    <td className="border px-2 py-1">{i + 1}</td>
                    <td className="border px-2 py-1">{it.descripcion || '-'}</td>
                    <td className="border px-2 py-1 text-right">{it.cantidad ?? '-'}</td>
                    <td className="border px-2 py-1">{it.unidad || '-'}</td>
                    <td className="border px-2 py-1 text-right">{money(it.precioUnit, oferta.moneda || '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}

      {datos?.resumenCliente?.notas && (
        <div className="mb-4">
          <h2 className="font-semibold border-b mb-2">Condiciones / Notas</h2>
          <p className="text-sm whitespace-pre-wrap">{datos.resumenCliente.notas}</p>
        </div>
      )}
      {datos?.generales?.condiciones && (
        <div className="mb-4">
          <h2 className="font-semibold border-b mb-2">Condiciones comerciales</h2>
          <p className="text-sm whitespace-pre-wrap">{datos.generales.condiciones}</p>
        </div>
      )}

      <div className="mt-8 text-xs text-gray-500 border-t pt-3 flex justify-between">
        <div>Documento generado desde plataforma Operaciones (CRM).</div>
        <button className="border px-3 py-1 rounded print:hidden" onClick={() => window.print()}>Imprimir / Guardar PDF</button>
      </div>
    </div>
  );
}
