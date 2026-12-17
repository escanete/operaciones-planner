# Genera docs/esquema-sistema.svg (diagrama del sistema, importable en Visio)
from pathlib import Path
import html

W, H = 1800, 1280

def box(x, y, w, h, title, lines, fill='#f8fafc', stroke='#334155'):
    out = []
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" ry="10" fill="{fill}" stroke="{stroke}" stroke-width="1.5"/>')
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="34" rx="10" ry="10" fill="{stroke}"/>')
    out.append(f'<rect x="{x}" y="{y+20}" width="{w}" height="14" fill="{stroke}"/>')
    out.append(f'<text x="{x+w/2}" y="{y+22}" font-family="Segoe UI, Arial" font-size="14" font-weight="700" fill="white" text-anchor="middle">{html.escape(title)}</text>')
    ty = y + 54
    for line in lines:
        out.append(f'<text x="{x+12}" y="{ty}" font-family="Segoe UI, Arial" font-size="12" fill="#1f2937">{html.escape(line)}</text>')
        ty += 18
    return "\n".join(out)

def arrow(x1, y1, x2, y2, label=None, dashed=False, color='#475569'):
    dash = ' stroke-dasharray="6,4"' if dashed else ''
    out = [f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="1.6"{dash} marker-end="url(#arrow)"/>']
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        out.append(f'<rect x="{mx-42}" y="{my-10}" width="84" height="16" rx="4" fill="white" opacity="0.9"/>')
        out.append(f'<text x="{mx}" y="{my+2}" font-family="Segoe UI, Arial" font-size="10" fill="#334155" text-anchor="middle">{html.escape(label)}</text>')
    return "\n".join(out)

parts = [f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs>
  <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
    <path d="M0,0 L0,6 L9,3 z" fill="#475569" />
  </marker>
  <style>
    .note {{ font-family: Segoe UI, Arial; font-size: 12px; fill: #334155; }}
    .section {{ font-family: Segoe UI, Arial; font-size: 18px; font-weight: 700; fill: #0f172a; }}
  </style>
</defs>
<rect width="100%" height="100%" fill="#f1f5f9"/>
<text x="900" y="42" font-family="Segoe UI, Arial" font-size="28" font-weight="800" fill="#0f172a" text-anchor="middle">Operaciones Planner - Esquema del sistema (datos + funciones)</text>
<text x="900" y="66" font-family="Segoe UI, Arial" font-size="13" fill="#475569" text-anchor="middle">Fuente: código real del proyecto (schema Prisma + rutas + páginas). Archivo SVG: se puede importar/abrir en Visio para editar.</text>
''']

parts.append('<text class="section" x="60" y="105">A. Jerarquía de trabajo (WBS / planificación)</text>')
parts.append('<text class="section" x="980" y="105">B. Organización y recursos</text>')
parts.append('<text class="section" x="60" y="760">C. Módulos / pantallas del sistema</text>')

# A. WBS
parts.append(box(60,130,240,170,'CLIENTE',[
 'id (PK)', 'nombre (único)', 'codigo', 'direccion', 'contacto', 'email / telefono', 'activo'
],'#eff6ff','#1d4ed8'))
parts.append(box(360,130,280,250,'PROYECTO',[
 'id (PK)', 'nombre, codigo (único)', 'clienteId (FK -> Cliente)', 'estado (PLANIFICACION/ACTIVO/...)', 'fechaInicio / fechaFin', 'scheduledStart / scheduledEnd', 'percentComplete (0-100)', 'subprojectId (padre) FK', 'dependencies (predecesores)', 'relevante, color, activo'
],'#eff6ff','#2563eb'))
parts.append(box(700,130,260,170,'ACTIVIDAD (WBS nivel 1)',[
 'id (PK)', 'proyectoId (FK)  *depende de Proyecto*', 'nombre, descripcion, orden', 'fechaInicio / fechaFin', 'percentComplete (promedio tareas)', 'relevante'
],'#ecfeff','#0891b2'))
parts.append(box(1020,130,260,170,'TAREA (WBS nivel 2)',[
 'id (PK)', 'actividadId (FK) *depende de Actividad*', 'nombre, descripcion, orden', 'fechaInicio / fechaFin', 'completada / percentComplete', 'relevante'
],'#ecfeff','#0e7490'))
parts.append(box(1340,130,260,150,'SUBTAREA (WBS nivel 3)',[
 'id (PK)', 'tareaId (FK)  *depende de Tarea*', 'nombre, descripcion, orden', 'completada (checkbox)', 'relevante'
],'#ecfeff','#155e75'))

parts.append(arrow(300,215,360,215,'1 : N'))
parts.append(arrow(640,215,700,215,'1 : N'))
parts.append(arrow(960,215,1020,215,'1 : N'))
parts.append(arrow(1280,205,1340,205,'1 : N'))

parts.append('<path d="M 500 130 C 500 90, 560 90, 560 130" fill="none" stroke="#475569" stroke-width="1.4" stroke-dasharray="6,4" marker-end="url(#arrow)"/>')
parts.append('<text x="530" y="88" font-family="Segoe UI, Arial" font-size="10" fill="#334155" text-anchor="middle">subproyecto (padre)</text>')

# Assignment
parts.append(box(360,430,360,300,'ASIGNACION (planificación / calendario)',[
 'id (PK)', 'proyectoId (FK) *obligatorio*', 'recursoId (FK) *obligatorio*', 'tipoActividadId (FK) *obligatorio*', 'creadoPorId (FK -> Usuario)', 'nombre (qué hace)', 'actividadId / tareaId / subtareaId (FK opcional)', 'fechaInicio / fechaFin, horaInicio/horaFin, todoDia', 'ubicacion, region, camionetaId (FK Recurso)', 'alojamiento, vueloId, prioridad, notas', 'estado: BORRADOR/CONFIRMADA/EN_CURSO/...', 'version (optimistic locking)', 'sync Outlook: graphEventId/estado/error'
],'#fff7ed','#c2410c'))

parts.append(arrow(500,380,500,430,'1 : N'))
parts.append(arrow(830,300,650,430,'N : 1 opc.'))
parts.append(arrow(1150,300,700,470,'N : 1 opc.', True))
parts.append(arrow(1470,280,720,500,'N : 1 opc.', True))

# Materials
parts.append(box(60,430,240,170,'MATERIAL (por proyecto)',[
 'id (PK)', 'proyectoId (FK) *depende de Proyecto*', 'nombre, categoria, cantidad, unidad', 'estado: PENDIENTE/SOLICITADO/ENTREGADO/...', 'catalogoId (FK opcional)', 'recursoId (FK activo opcional)', 'notas'
],'#f0fdf4','#15803d'))
parts.append(box(60,640,240,95,'MATERIAL_CATALOGO',[
 'id (PK), nombre (único)', 'categoria, unidadBase, cantidadSugerida', 'recursoId (FK opcional)'
],'#f0fdf4','#166534'))
parts.append(arrow(360,350,180,430,'1 : N'))
parts.append(arrow(180,640,180,600,'1 : N'))

# B. Organization/resources
parts.append(box(980,430,250,150,'DEPARTAMENTO',[
 'id (PK), nombre (único)', 'descripcion, color, orden', 'activo', 'agrupa equipos y recursos'
],'#faf5ff','#7e22ce'))
parts.append(box(1280,430,240,150,'EQUIPO',[
 'id (PK)', 'nombre (único por depto)', 'departamentoId (FK)', 'liderId (FK -> Recurso)', 'orden, activo'
],'#faf5ff','#9333ea'))
parts.append(box(980,620,300,240,'RECURSO (persona/vehículo/equipo)',[
 'id (PK), codigo, nombre, apellido', 'tipo: PERSONA/VEHICULO/EQUIPO_TECNICO/HERRAMIENTA/OTRO', 'departamentoId (FK), equipoId (FK), cargoId (FK)', 'email, telefono', 'patente/marca/modelo/capacidad', 'roleLevel, areaId, colorCalendario', 'fechaIngreso/fechaEgreso, activo', 'recibe asignaciones, ausencias, disponibilidad'
],'#f5f3ff','#6d28d9'))
parts.append(box(1320,620,220,100,'CARGO',[
 'id (PK), nombre (único)', 'nivel, color, activo'
],'#faf5ff','#a855f7'))
parts.append(box(1320,740,220,90,'DISPONIBILIDAD',[
 'recursoId (FK), diaSemana 1..7', 'horaInicio/horaFin, activa'
],'#f8fafc','#64748b'))
parts.append(box(1560,620,200,100,'AUSENCIA',[
 'recursoId (FK), tipo', 'fechaInicio/fechaFin', 'todoDia, aprobada'
],'#f8fafc','#64748b'))
parts.append(box(1560,740,200,120,'USUARIO (cuenta)',[
 'id, email, nombre/apellido', 'rol (SUPER_ADMIN..VISTA_SOLO)', 'roleLevel, departmentId', 'recursoId (FK opcional)', 'activo'
],'#fef2f2','#b91c1c'))

parts.append(arrow(1230,505,1280,505,'1 : N'))
parts.append(arrow(1100,580,1100,620,'1 : N'))
parts.append(arrow(1400,580,1240,620,'1 : N'))
parts.append(arrow(1320,670,1280,700,'N : 1'))
parts.append(arrow(1280,780,1320,785,'1 : N'))
parts.append(arrow(1280,660,1560,660,'1 : N'))
parts.append(arrow(1280,760,1560,790,'1 : 0..1'))

parts.append(box(760,620,180,120,'TIPO_ACTIVIDAD',[
 'id, nombre (único)', 'color, icono', 'billable', 'requiereProyecto'
],'#fff7ed','#ea580c'))
parts.append(arrow(980,700,940,700,'N : 1'))
parts.append(arrow(760,680,720,680,'N : 1'))

parts.append(box(760,500,180,95,'ETIQUETA (transversal)',[
 'id, nombre, color', 'aplica a: Proyecto, Actividad,', 'Tarea, Subtarea, Asignacion'
],'#fefce8','#a16207'))
parts.append(arrow(760,540,640,300,'N : N', True))
parts.append(arrow(760,560,720,560,'N : N', True))

# C. Modules
mods = [
 (60,800,210,150,'Planificación', ['Grilla recursos x tiempo','Timeline / Disponibilidad / Tarjetas','Gantt (MS Project)','Crear/editar/mover asignación','Validar conflictos','Filtros + escalas de tiempo']),
 (290,800,210,150,'Proyectos', ['Listado + CRUD proyecto','Detalle proyecto (WBS)','Actividades/Tareas/Subtareas','Materiales por proyecto','Archivos SharePoint','Importar MS Project XML']),
 (520,800,210,150,'Mi Agenda', ['Mis asignaciones (semana)','Según recurso vinculado','Conectar Outlook (device code)','Estado sync calendario']),
 (750,800,210,150,'Reportes', ['Utilización de recursos','Ocupación por proyectos','Carga por equipos','Próximos a vencer']),
 (980,800,260,150,'Administración', ['Recursos / Departamentos / Equipos','Cargos / Tipos actividad / Clientes','Etiquetas / Catálogo materiales','Usuarios y roles','Auditoría']),
 (1260,800,180,150,'Acceso/Config', ['Login email+contraseña','Perfil de usuario','Configuración / contraseña','Roles y permisos']),
 (1460,800,300,150,'Integraciones / Técnicas', ['Outlook Graph (sincronizar asignaciones)','SharePoint (archivos por proyecto)','Zoho Projects (OAuth/mapeos, base)','MCP local para Claude Desktop','API Hono + Prisma + SQLite/Postgres','Frontend React/Vite; deploy Vercel+Neon']),
]
for x,y,w,h,t,ls in mods:
    parts.append(box(x,y,w,h,t,ls,'#ffffff','#334155'))

parts.append('<rect x="60" y="990" width="1700" height="250" rx="10" fill="#ffffff" stroke="#cbd5e1"/>')
parts.append('<text class="section" x="80" y="1020">D. Reglas clave (para Visio)</text>')
notes = [
 '• Dependencia WBS: Subtarea depende de Tarea; Tarea depende de Actividad; Actividad depende de Proyecto. (borrado en cascada hacia abajo)',
 '• Asignación siempre pertenece a Proyecto + Recurso + TipoActividad + Usuario creador. El vínculo a Actividad/Tarea/Subtarea es OPCIONAL (si se borra el nodo WBS, la asignación queda).',
 '• Un Recurso puede ser PERSONA, VEHICULO, EQUIPO_TECNICO, HERRAMIENTA u OTRO. La camioneta de una asignación es un Recurso tipo VEHICULO.',
 '• Cliente tiene muchos Proyectos. Proyecto puede tener subproyectos (subprojectId) y dependencias (predecesores).',
 '• Material pertenece a Proyecto; opcionalmente viene de MaterialCatalogo y/o se vincula a un Recurso de inventario.',
 '• Etiquetas son transversales (N:N) a Proyecto, Actividad, Tarea, Subtarea y Asignacion.',
 '• Estados proyecto: PLANIFICACION/ACTIVO/EN_PAUSA/FINALIZADO/CANCELADO. Estados asignación: BORRADOR/CONFIRMADA/EN_CURSO/COMPLETADA/CANCELADA/CONFLICTO.',
 '• Conflictos validados: solape, exceso de jornada, vehículo ocupado, ausencia programada. Asignaciones usan campo version (optimistic locking).',
]
yy = 1045
for n in notes:
    parts.append(f'<text class="note" x="80" y="{yy}">{html.escape(n)}</text>')
    yy += 24

parts.append('</svg>')

out = Path('docs/esquema-sistema.svg')
out.write_text('\n'.join(parts), encoding='utf-8')
print(out.resolve())
