# Genera docs/flujo-oferta-a-proyecto.svg
from pathlib import Path
import html

W,H = 1700, 900
def esc(s): return html.escape(s)

def box(x,y,w,h,title,lines,fill='#fff',stroke='#334155',header=None):
    out=[]
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" ry="12" fill="{fill}" stroke="{stroke}" stroke-width="1.8"/>')
    hh=38
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{hh}" rx="12" ry="12" fill="{stroke}"/>')
    out.append(f'<rect x="{x}" y="{y+22}" width="{w}" height="16" fill="{stroke}"/>')
    out.append(f'<text x="{x+w/2}" y="{y+24}" font-family="Segoe UI, Arial" font-size="14" font-weight="700" fill="white" text-anchor="middle">{esc(title)}</text>')
    ty=y+60
    for line in lines:
        if line.startswith('##'):
            out.append(f'<text x="{x+14}" y="{ty}" font-family="Segoe UI, Arial" font-size="12" font-weight="700" fill="#0f172a">{esc(line[2:].strip())}</text>')
        elif line.startswith('- '):
            out.append(f'<circle cx="{x+18}" cy="{ty-4}" r="2.4" fill="#475569"/>')
            out.append(f'<text x="{x+28}" y="{ty}" font-family="Segoe UI, Arial" font-size="12" fill="#1f2937">{esc(line[2:])}</text>')
        else:
            out.append(f'<text x="{x+14}" y="{ty}" font-family="Segoe UI, Arial" font-size="12" fill="#1f2937">{esc(line)}</text>')
        ty+=19
    return '\n'.join(out)

def diamond(x,y,w,h,text,fill='#fef3c7',stroke='#b45309'):
    cx,cy=x+w/2,y+h/2
    pts=f'{cx},{y} {x+w},{cy} {cx},{y+h} {x},{cy}'
    return (f'<polygon points="{pts}" fill="{fill}" stroke="{stroke}" stroke-width="1.8"/>'
            f'<text x="{cx}" y="{cy+5}" font-family="Segoe UI, Arial" font-size="13" font-weight="700" fill="#78350f" text-anchor="middle">{esc(text)}</text>')

def arrow(x1,y1,x2,y2,label=None,color='#475569',dashed=False):
    dash=' stroke-dasharray="7,4"' if dashed else ''
    out=[f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="1.8"{dash} marker-end="url(#a)"/>']
    if label:
        mx,my=(x1+x2)/2,(y1+y2)/2
        w=max(70,len(label)*5.5)
        out.append(f'<rect x="{mx-w/2}" y="{my-18}" width="{w}" height="16" rx="4" fill="white" opacity="0.95" stroke="{color}" stroke-width="0.6"/>')
        out.append(f'<text x="{mx}" y="{my-7}" font-family="Segoe UI, Arial" font-size="10.5" fill="{color}" text-anchor="middle">{esc(label)}</text>')
    return '\n'.join(out)

parts=[f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs><marker id="a" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#475569"/></marker></defs>
<rect width="100%" height="100%" fill="#f8fafc"/>
<text x="850" y="40" font-family="Segoe UI, Arial" font-size="28" font-weight="800" fill="#0f172a" text-anchor="middle">Flujo: Oferta técnica (CRM) -> Proyecto (Planner) -> Seguimiento</text>
<text x="850" y="64" font-family="Segoe UI, Arial" font-size="13" fill="#475569" text-anchor="middle">Ejemplo de integración que pediste. SVG editable/importable en Visio.</text>
''']

parts.append(box(60,110,350,280,'1. CRM: Oferta técnica (ficha)',[
 '## Contenido de la ficha (tipo Canva)',
 '- Cliente + contacto',
 '- Datos comerciales (responsable, fecha, validez)',
 '- Alcance / propuesta técnica',
 '- Proyecto propuesto',
 '- Actividades / tareas / subtareas ofertadas',
 '- Materiales y costos estimados',
 '- Condiciones y anexos',
 '- Estado: Borrador / Enviada',
],'#fffbeb','#b45309'))

parts.append(arrow(410,250,500,250,'enviar/revisar'))

parts.append(diamond(500,190,170,120,'¿Aprobada?'))

parts.append(arrow(585,310,585,420,'NO', '#b91c1c'))
parts.append(box(470,420,230,90,'Revisión / nueva versión',[
 '- Ajustar oferta',
 '- Cambiar alcance/costos',
 '- Reenviar',
],'#fef2f2','#b91c1c'))
parts.append(arrow(470,465,235,390,'nueva versión', '#b91c1c', True))

parts.append(arrow(670,250,770,250,'SÍ', '#15803d'))

parts.append(box(770,110,360,330,'2. Paso a Planner (Operaciones)',[
 '## Se crea / vincula automáticamente',
 '- Proyecto (desde oferta aprobada)',
 '- Cliente y contacto asociados',
 '- Actividades (WBS nivel 1)',
 '- Tareas (WBS nivel 2)',
 '- Subtareas (WBS nivel 3)',
 '- Materiales comprometidos (lista inicial)',
 '- Fechas estimadas / alcance base',
 '## Luego operación gestiona',
 '- Asignaciones de recursos (personas/vehículos)',
 '- Avance real (% completado)',
 '- Ejecución, materiales, estados',
],'#eff6ff','#1d4ed8'))

parts.append(arrow(1130,250,1230,250,'ejecución'))

parts.append(box(1230,110,390,280,'3. Seguimiento visible en CRM',[
 '## El CRM consulta datos del Planner',
 '- % avance del proyecto (real)',
 '- Estado del proyecto',
 '- Fechas reales / hitos',
 '- Actividades/tareas completadas',
 '- Consumo de materiales (opcional)',
 '- Observaciones de operación',
 '## Beneficio',
 '- Comercial ve cómo va el proyecto',
 '- Operación trabaja desde la oferta aprobada',
 '- Sin volver a cargar todo manualmente',
],'#f0fdf4','#15803d'))

parts.append(arrow(1425,390,1425,470,'actualización continua', '#15803d', True))
parts.append(arrow(1230,470,1130,390,'sync avance/estado', '#7c3aed', True))

parts.append(box(770,500,360,150,'Módulo Inventario (conectado)',[
 '- Recibe materiales requeridos por proyecto/oferta',
 '- Reserva / entrega / devolución',
 '- Devuelve stock y costo real',
 '- Catálogo compartido con Planner',
],'#ecfdf5','#059669'))
parts.append(arrow(950,440,950,500,'materiales requeridos', '#7c3aed'))
parts.append(arrow(1000,500,1000,440,'stock/entrega', '#059669', True))

parts.append(box(60,700,1560,150,'Reglas a definir (para la sesión de diseño)',[
 '- ¿Qué campos de la oferta se copian al proyecto?  |  ¿La oferta aprobada crea el proyecto siempre o se puede vincular a uno existente?',
 '- ¿Si cambia la oferta aprobada, se actualiza el proyecto?  |  ¿Quién aprueba y qué permisos tiene cada módulo?',
 '- ¿El catálogo de clientes/materiales es único compartido?  |  ¿El avance que ve CRM es solo lectura o con comentarios?',
 '- ¿Inventario descuenta stock al reservar o al entregar?  |  ¿Qué pasa con versiones/rechazos de oferta?',
],'#ffffff','#64748b'))

parts.append('</svg>')
Path('docs/flujo-oferta-a-proyecto.svg').write_text('\n'.join(parts), encoding='utf-8')
print('ok')
