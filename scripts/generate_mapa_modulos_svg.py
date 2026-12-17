# Genera docs/mapa-modulos-integracion.svg
# Diagrama de módulos (actual + propuestos) y sincronizaciones, editable en Visio.
from pathlib import Path
import html

W, H = 1900, 1360

def esc(s):
    return html.escape(s)

def box(x, y, w, h, title, lines, fill='#f8fafc', stroke='#334155', subtitle=None):
    out = []
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" ry="12" fill="{fill}" stroke="{stroke}" stroke-width="1.8"/>')
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="40" rx="12" ry="12" fill="{stroke}"/>')
    out.append(f'<rect x="{x}" y="{y+24}" width="{w}" height="16" fill="{stroke}"/>')
    out.append(f'<text x="{x+w/2}" y="{y+25}" font-family="Segoe UI, Arial" font-size="16" font-weight="700" fill="white" text-anchor="middle">{esc(title)}</text>')
    ty = y + 62
    if subtitle:
        out.append(f'<text x="{x+14}" y="{ty-2}" font-family="Segoe UI, Arial" font-size="12" font-style="italic" fill="#475569">{esc(subtitle)}</text>')
        ty += 18
    for line in lines:
        if line.startswith('##'):
            out.append(f'<text x="{x+14}" y="{ty}" font-family="Segoe UI, Arial" font-size="12" font-weight="700" fill="#0f172a">{esc(line[2:].strip())}</text>')
        elif line.startswith('- '):
            out.append(f'<circle cx="{x+18}" cy="{ty-4}" r="2.5" fill="#475569"/>')
            out.append(f'<text x="{x+28}" y="{ty}" font-family="Segoe UI, Arial" font-size="12" fill="#1f2937">{esc(line[2:])}</text>')
        else:
            out.append(f'<text x="{x+14}" y="{ty}" font-family="Segoe UI, Arial" font-size="12" fill="#1f2937">{esc(line)}</text>')
        ty += 19
    return "\n".join(out), ty

def arrow(x1, y1, x2, y2, label=None, color='#7c3aed', dashed=False, width=1.8):
    dash = ' stroke-dasharray="8,5"' if dashed else ''
    out = [f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{width}"{dash} marker-end="url(#arrow)" />']
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        # offset label a bit
        ly = my - 8
        pad = 6
        w = max(90, len(label) * 5.6)
        out.append(f'<rect x="{mx-w/2}" y="{ly-12}" width="{w}" height="18" rx="4" fill="#ffffff" stroke="{color}" stroke-width="0.8" opacity="0.96"/>')
        out.append(f'<text x="{mx}" y="{ly+1}" font-family="Segoe UI, Arial" font-size="10.5" font-weight="600" fill="{color}" text-anchor="middle">{esc(label)}</text>')
    return "\n".join(out)

def badge(x,y,text,fill,stroke='#334155'):
    w = max(110, len(text)*8 + 24)
    return (f'<rect x="{x}" y="{y}" width="{w}" height="34" rx="17" fill="{fill}" stroke="{stroke}" stroke-width="1.2"/>'
            f'<text x="{x+w/2}" y="{y+22}" font-family="Segoe UI, Arial" font-size="13" font-weight="700" fill="#0f172a" text-anchor="middle">{esc(text)}</text>')

parts = [f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs>
  <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
    <path d="M0,0 L0,6 L9,3 z" fill="#7c3aed" />
  </marker>
  <marker id="arrowGray" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
    <path d="M0,0 L0,6 L9,3 z" fill="#475569" />
  </marker>
  <style>
    .note {{ font-family: Segoe UI, Arial; font-size: 12px; fill: #334155; }}
    .section {{ font-family: Segoe UI, Arial; font-size: 18px; font-weight: 700; fill: #0f172a; }}
    .small {{ font-family: Segoe UI, Arial; font-size: 11px; fill: #475569; }}
  </style>
</defs>
<rect width="100%" height="100%" fill="#f8fafc"/>
<text x="950" y="42" font-family="Segoe UI, Arial" font-size="30" font-weight="800" fill="#0f172a" text-anchor="middle">Plataforma Operaciones - Mapa de módulos e integración (visión objetivo)</text>
<text x="950" y="68" font-family="Segoe UI, Arial" font-size="13" fill="#475569" text-anchor="middle">Borrador editable para Visio: define qué tiene el módulo actual, qué módulos nuevos crear y qué datos se sincronizan.</text>
''']

# Top navigation / shell
parts.append('<rect x="60" y="90" width="1780" height="90" rx="14" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>')
parts.append('<text x="90" y="125" font-family="Segoe UI, Arial" font-size="16" font-weight="700" fill="#0f172a">Panel principal / selector de módulos</text>')
parts.append('<text x="90" y="150" class="small">El usuario entra a la plataforma y se mueve entre módulos. Administración define permisos por módulo.</text>')
parts.append(badge(520,113,'CRM (nuevo)', '#fde68a'))
parts.append(badge(700,113,'Planner / Operaciones (actual)', '#bfdbfe'))
parts.append(badge(980,113,'Inventario (nuevo)', '#bbf7d0'))
parts.append(badge(1190,113,'Administración (transversal)', '#e9d5ff'))

# CRM module
crm_lines = [
 '## Oferta técnica (ficha tipo "Canva")',
 '- Plantilla visual de oferta (portada, secciones, imágenes)',
 '- Datos: cliente, contacto, fecha, responsable comercial',
 '- Alcance/propuesta: descripción, condiciones, validez',
 '- Proyecto propuesto (nombre, código, fechas estimadas)',
 '- Actividades / tareas / subtareas ofertadas',
 '- Materiales/servicios cotizados y montos',
 '- Estado: BORRADOR → ENVIADA → APROBADA / RECHAZADA',
 '- Versionado de oferta y PDF/compartir',
 '## Gestión comercial',
 '- Clientes y contactos (maestro comercial)',
 '- Oportunidades / seguimiento / pipeline',
 '- Historial de ofertas por cliente',
 '## Lo que debe ver del Planner',
 '- % avance real del proyecto',
 '- Estado, fechas reales, hitos cumplidos',
 '- Consumo/materiales y observaciones',
]
b, _ = box(60,220,520,520,'MÓDULO CRM (PROPUESTO)', crm_lines, '#fffbeb', '#b45309', 'Origen comercial. Crea la oferta y, al aprobarse, dispara la ejecución.')
parts.append(b)

# Planner module
planner_lines = [
 '## Ya existe hoy (Operaciones Planner)',
 '- Clientes (nombre, código, contacto, email, teléfono)',
 '- Proyectos (estado, fechas, % avance, subproyectos, dependencias)',
 '- WBS: Actividad → Tarea → Subtarea (avance por roll-up)',
 '- Asignaciones: recurso + proyecto + tipo actividad + fechas/horas',
 '- Recursos: personas, vehículos, equipos, herramientas',
 '- Organización: departamentos, equipos, cargos',
 '- Catálogos: tipos actividad, etiquetas, catálogo materiales',
 '- Materiales por proyecto (estado, cantidad, unidad)',
 '- Reportes: utilización, ocupación, carga, próximos a vencer',
 '- Integraciones actuales: Outlook, SharePoint, Zoho (base), MCP',
 '## Lo que debe recibir del CRM',
 '- Proyecto creado desde oferta aprobada',
 '- Cliente/contacto y datos comerciales base',
 '- Actividades/tareas/subtareas ofertadas (estructura inicial)',
 '- Materiales/alcance comprometido',
]
b, _ = box(690,220,560,520,'MÓDULO PLANNER / OPERACIONES (ACTUAL)', planner_lines, '#eff6ff', '#1d4ed8', 'Ejecución y planificación real. Fuente de verdad del avance operativo.')
parts.append(b)

# Inventory module
inv_lines = [
 '## Inventario (propuesto)',
 '- Catálogo maestro de ítems/materiales/herramientas',
 '- Bodegas/ubicaciones y stock por ubicación',
 '- Movimientos: ingreso, egreso, reserva, devolución, ajuste',
 '- Stock mínimo, alertas y trazabilidad',
 '- Asignación/reserva de materiales a proyecto',
 '- Estado del material en proyecto (solicitado/entregado/instalado/devuelto)',
 '- Herramientas/activos serializados (vinculo a Recurso/Herramienta)',
 '## Lo que debe ver del Planner',
 '- Qué proyecto/actividad necesita materiales',
 '- Fechas de uso y responsable/recurso',
 '- Cantidades planificadas vs consumidas',
 '## Lo que debe entregar al Planner/CRM',
 '- Disponibilidad real de stock',
 '- Costo/valorización (si se requiere)',
 '- Confirmación de entrega/devolución',
]
b, _ = box(1320,220,520,520,'MÓDULO INVENTARIO (PROPUESTO)', inv_lines, '#f0fdf4', '#15803d', 'Control de stock y materiales. Se conecta con materiales de proyecto y ofertas.')
parts.append(b)

# Admin module
admin_lines = [
 '## Administración transversal',
 '- Usuarios, roles y permisos por módulo (CRM/Planner/Inventario)',
 '- Empresas/sucursales/áreas (si aplica)',
 '- Catálogos compartidos: clientes, contactos, tipos, etiquetas',
 '- Plantillas de oferta técnica (diseño Canva-like)',
 '- Reglas de sincronización y aprobación',
 '- Auditoría global / bitácora de cambios',
 '- Integraciones y parámetros (correo, SharePoint, etc.)',
]
b, _ = box(60,800,620,220,'MÓDULO ADMINISTRACIÓN (PROPUESTO TRANSVERSAL)', admin_lines, '#faf5ff', '#7e22ce', 'Gobierna accesos, catálogos comunes y configuración.')
parts.append(b)

# Sync box
sync_lines = [
 '## Sincronizaciones clave (definir regla por cada una)',
 '1) Cliente/Contacto: CRM ↔ Planner (maestro compartido, evitar duplicados).',
 '2) Oferta aprobada: CRM → Planner crea Proyecto + WBS inicial + materiales comprometidos.',
 '3) Avance ejecución: Planner → CRM actualiza % avance, estado, fechas reales, hitos.',
 '4) Materiales solicitados: Planner → Inventario reserva/solicita stock para proyecto.',
 '5) Stock/movimientos: Inventario → Planner confirma entrega, devolución y disponibilidad.',
 '6) Catálogo materiales: Inventario ↔ Planner (mismo ítem, misma unidad/código).',
 '7) Usuarios/permisos: Administración → todos los módulos.',
 '8) Documentos/oferta: CRM guarda oferta; Planner puede ver la oferta aprobada asociada.',
]
b, _ = box(730,800,1110,220,'FLUJO DE INTEGRACIÓN / QUÉ SE SINCRONIZA', sync_lines, '#ffffff', '#7c3aed', 'Esto es lo que hay que definir en detalle en la sesión de diseño.')
parts.append(b)

# Arrows between modules
# CRM -> Planner (approved offer)
parts.append(arrow(580,360,690,360,'Oferta aprobada -> crea Proyecto/WBS', '#7c3aed', False, 2.2))
# Planner -> CRM (progress)
parts.append(arrow(690,430,580,430,'Avance/estado/fechas reales', '#2563eb', True, 1.8))
# Planner <-> Inventory materials
parts.append(arrow(1250,430,1320,430,'Solicitud/reserva materiales', '#7c3aed', False, 2.0))
parts.append(arrow(1320,500,1250,500,'Stock/entrega/devolución', '#15803d', True, 1.8))
# CRM <-> Inventory catalog/cost optional
parts.append('<path d="M 320 740 C 320 770, 1580 770, 1580 740" fill="none" stroke="#7c3aed" stroke-width="1.6" stroke-dasharray="8,5" marker-end="url(#arrow)"/>')
parts.append('<rect x="860" y="752" width="210" height="18" rx="4" fill="#ffffff" stroke="#7c3aed" stroke-width="0.8" opacity="0.96"/>')
parts.append('<text x="965" y="765" font-family="Segoe UI, Arial" font-size="10.5" font-weight="600" fill="#7c3aed" text-anchor="middle">Catálogo/precios/disponibilidad (opcional)</text>')
# Admin to modules
parts.append(arrow(370,800,370,740,'permisos/config', '#6d28d9', True, 1.5))
parts.append(arrow(620,860,970,740,'permisos/config', '#6d28d9', True, 1.5))
parts.append(arrow(680,940,1580,740,'permisos/config', '#6d28d9', True, 1.5))

# Footer: data contract
parts.append('<rect x="60" y="1050" width="1780" height="280" rx="12" fill="#ffffff" stroke="#cbd5e1"/>')
parts.append('<text class="section" x="90" y="1082">Datos a definir para la integración (checklist para la próxima sesión)</text>')

cols = [
 (90, [
  'IDENTIDAD COMÚN (IDs compartidos)',
  '- Cliente: ¿un maestro único o sincronizado?',
  '- Contacto: ¿pertenece a cliente? ¿múltiples?',
  '- Proyecto: ID origen CRM + ID Planner',
  '- Usuario responsable comercial / operacional',
  '- Catálogo de materiales: código/SKU único',
 ]),
 (560, [
  'OFERTA TÉCNICA (CRM) -> PLANNER',
  '- ¿Qué campos de la oferta pasan al proyecto?',
  '- ¿Las tareas ofertadas crean WBS automáticamente?',
  '- ¿Qué pasa si la oferta se modifica después de aprobada?',
  '- ¿Se aprueba 1 vez o por versiones?',
  '- ¿Qué estados disparan la sincronización?',
 ]),
 (1030, [
  'PLANNER -> CRM (SEGUIMIENTO)',
  '- % avance: ¿del proyecto o por actividad/tarea?',
  '- ¿Qué hitos se muestran al comercial?',
  '- Fechas reales vs estimadas',
  '- Incidencias/observaciones visibles en CRM',
  '- ¿CRM solo lee o también puede comentar?',
 ]),
 (1500, [
  'INVENTARIO <-> PLANNER',
  '- ¿Reserva de stock al planificar o al aprobar?',
  '- Unidad de medida y equivalencias',
  '- Material consumible vs herramienta retornable',
  '- Quién autoriza salida/entrega',
  '- Cómo impacta en costo del proyecto/oferta',
 ]),
]
for x, items in cols:
    y = 1110
    for i, it in enumerate(items):
        if i == 0:
            parts.append(f'<text x="{x}" y="{y}" font-family="Segoe UI, Arial" font-size="12" font-weight="700" fill="#0f172a">{esc(it)}</text>')
        else:
            parts.append(f'<text x="{x}" y="{y}" font-family="Segoe UI, Arial" font-size="11.5" fill="#334155">{esc(it)}</text>')
        y += 24

parts.append('<text x="90" y="1310" font-family="Segoe UI, Arial" font-size="11" fill="#64748b">Nota: el módulo "Planner / Operaciones" es el que ya existe hoy en este proyecto. CRM, Inventario y Administración transversal son la propuesta a definir.</text>')
parts.append('</svg>')

out = Path('docs/mapa-modulos-integracion.svg')
out.write_text('\n'.join(parts), encoding='utf-8')
print(out.resolve())
