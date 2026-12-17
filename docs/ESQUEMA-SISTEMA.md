# Esquema funcional y de datos — Operaciones Planner

> Documento de referencia para entender el sistema completo.  
> **Objetivo:** que puedas copiar/rehacer este contenido en Visio y seguir editándolo.  
> **Fuente:** código real del proyecto (`prisma/schema.prisma`, rutas API y páginas frontend) al 2026-12-17.

---

## 1. Resumen del sistema

**Operaciones Planner** es una aplicación web para planificar y controlar recursos del departamento de Operaciones.

Permite:
- Planificar asignaciones de personas/vehículos/equipos en un calendario tipo grilla (Gantt de recursos).
- Gestionar proyectos con estructura WBS: **Proyecto → Actividad → Tarea → Subtarea**.
- Controlar materiales por proyecto y un catálogo global de materiales.
- Administrar catálogos (departamentos, equipos, cargos, tipos de actividad, clientes, etiquetas, usuarios).
- Ver reportes de carga/ocupación y próximos vencimientos.
- Sincronizar asignaciones con Outlook (Microsoft Graph) y vincular archivos en SharePoint (opcional).
- Integración base con Zoho Projects (OAuth/mapeos, en evolución).
- Asistente local por MCP para Claude Desktop (consultar/cargar datos con la sesión del usuario).

---

## 2. Mapa de módulos (pantallas / opciones)

```text
Operaciones Planner
├── Login (/login)
│   └── Iniciar sesión con email + contraseña
│
├── Planificación (/planning)  [pantalla principal]
│   ├── Vista Grilla (recursos x días/semanas)
│   ├── Vista Timeline
│   ├── Vista Disponibilidad
│   ├── Vista Tarjetas
│   ├── Vista Gantt (MS Project)
│   ├── Filtros: departamento, equipo, recurso, proyecto, cliente, tipo actividad,
│   │            estado, región, camioneta, área, etiqueta, solo conflictos, solo sin asignar
│   ├── Escala de tiempo: día / semanal / quincenal / mensual / trimestral / anual
│   ├── Navegar periodo (anterior/siguiente/hoy)
│   ├── Clic en celda vacía → crear asignación rápida
│   ├── Clic en asignación → panel de detalle (ver/editar/eliminar)
│   └── Validación de conflictos al crear/mover/editar
│
├── Proyectos (/proyectos)
│   ├── Listar proyectos (filtro por estado)
│   ├── Crear / editar / eliminar proyecto
│   ├── Abrir detalle de proyecto (/proyectos/:id)
│   │   ├── Datos del proyecto (cliente, estado, fechas, avance, relevante, etiquetas)
│   │   ├── WBS: Actividades → Tareas → Subtareas (crear/editar/eliminar, completar)
│   │   ├── Asignaciones vinculadas al proyecto/WBS
│   │   ├── Materiales del proyecto (agregar desde catálogo o libre)
│   │   ├── Archivos del proyecto (SharePoint: subir/listar/enlace/descargar)
│   │   └── Importar desde MS Project (XML)
│   └── Gantt de proyecto (fechas programadas, dependencias, % avance)
│
├── Mi Agenda (/mi-agenda)
│   ├── Ver mis asignaciones (según recurso vinculado al usuario)
│   └── Conectar Outlook (Microsoft Graph, device code) y ver estado de sincronización
│
├── Reportes (/reportes)
│   ├── Utilización de recursos (por periodo)
│   ├── Ocupación por proyectos (por periodo)
│   ├── Carga por equipos (por periodo)
│   └── Próximos a vencer (asignaciones y proyectos, por días)
│
├── Administración (/admin) [solo roles con permiso]
│   ├── Recursos (personas, vehículos, equipos técnicos, herramientas)
│   ├── Departamentos
│   ├── Equipos
│   ├── Cargos
│   ├── Tipos de actividad
│   ├── Clientes
│   ├── Etiquetas
│   ├── Catálogo de materiales
│   ├── Usuarios y roles
│   └── Auditoría
│
├── Perfil (/perfil)
│   └── Datos del usuario actual
│
└── Configuración (/configuracion)
    └── Preferencias / contraseña
```

---

## 3. Jerarquía principal (la que pediste)

### 3.1 Estructura de trabajo (WBS)

Dependencia en cadena (de abajo hacia arriba):

```text
Subtarea  ──depende de──>  Tarea  ──depende de──>  Actividad  ──depende de──>  Proyecto
```

Reglas clave:
- Una **Actividad** pertenece a **1 Proyecto**.
- Una **Tarea** pertenece a **1 Actividad**.
- Una **Subtarea** pertenece a **1 Tarea**.
- Si se borra el nivel superior, se borran sus hijos (cascada).
- El **avance (%)** sube por roll-up:
  - Tarea sin subtareas: se completa por checkbox (0% o 100%).
  - Tarea con subtareas: % = promedio de subtareas completadas.
  - Actividad: % = promedio de tareas.
  - Proyecto: tiene `percentComplete` propio (editable/importable).

### 3.2 Planificación (asignaciones) y su vínculo con la WBS

```text
Asignación (planificación en calendario)
├── pertenece a 1 Proyecto        (obligatorio)
├── pertenece a 1 Recurso         (obligatorio: persona/vehículo/equipo)
├── pertenece a 1 TipoActividad   (obligatorio)
├── creada por 1 Usuario          (obligatorio)
├── puede usar 1 Camioneta        (opcional, es un Recurso tipo VEHICULO)
└── vínculo WBS opcional (uno o varios niveles de referencia)
    ├── Actividad (opcional)
    ├── Tarea (opcional)
    └── Subtarea (opcional)
```

Nota: la asignación siempre cuelga del proyecto; el vínculo a actividad/tarea/subtarea es opcional. Si se borra el nodo WBS, la asignación se conserva (el vínculo queda nulo).

### 3.3 Organización y recursos

```text
Departamento
├── tiene muchos Equipos
├── tiene muchos Recursos
└── puede tener Usuarios asociados (alcance)

Equipo
├── pertenece a 1 Departamento
├── puede tener 1 Líder (Recurso)
└── tiene muchos Recursos

Cargo
└── lo pueden tener muchos Recursos

Recurso (puede ser de tipo PERSONA, VEHICULO, EQUIPO_TECNICO, HERRAMIENTA, OTRO)
├── pertenece a 1 Departamento
├── puede pertenecer a 1 Equipo
├── puede tener 1 Cargo
├── puede estar vinculado a 1 Usuario (cuenta de acceso)
├── tiene Disponibilidades (por día de semana)
├── tiene Ausencias
└── recibe Asignaciones
```

### 3.4 Cliente y proyecto

```text
Cliente
├── nombre, codigo, direccion, contacto, email, telefono
└── tiene muchos Proyectos

Proyecto
├── pertenece a 0..1 Cliente
├── tiene estado, fechas, color, % avance
├── puede tener Proyecto padre (subprojectId) -> jerarquía de subproyectos
├── tiene dependencias (IDs de predecesores)
├── tiene Actividades (WBS)
├── tiene Materiales
├── tiene Etiquetas
└── tiene Asignaciones
```

---

## 4. Modelo de datos (entidades, campos y relaciones)

> Tipos simplificados. PK = clave primaria, FK = clave foránea, UQ = único, NN = obligatorio.

### 4.1 Catálogos / organización

#### Departamento (`departamentos`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| nombre | string (UQ, NN) | |
| descripcion | string? | |
| color | string? | hex UI |
| orden | int | default 0 |
| activo | bool | default true |
| createdAt/updatedAt | datetime | |

Relaciones: 1-N con `Equipo`, 1-N con `Recurso`, 1-N con `User`.

#### Equipo (`equipos`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| nombre | string (NN) | único por departamento |
| departamentoId | FK -> Departamento | NN |
| descripcion | string? | |
| liderId | FK -> Recurso? | recurso líder |
| orden | int | |
| activo | bool | |

#### Cargo (`cargos`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| nombre | string (UQ) | |
| descripcion | string? | |
| nivel | int | jerarquía (1 operativo, 2 supervisor, etc.) |
| color | string? | |
| activo | bool | |

#### TipoActividad (`tipos_actividad`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| nombre | string (UQ) | Ej: Despliegue terreno, Informe, Capacitación |
| color | string | hex, default #00B050 |
| icono | string? | |
| billable | bool | cuenta como carga |
| requiereProyecto | bool | |
| orden | int | |
| activo | bool | |

#### Cliente (`clientes`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| nombre | string (UQ, NN) | |
| codigo | string? (UQ) | |
| direccion | string? | |
| contacto | string? | nombre de contacto |
| email | string? | |
| telefono | string? | |
| activo | bool | |

Relación: 1-N con `Proyecto`.

### 4.2 Proyecto y WBS

#### Proyecto (`proyectos`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| nombre | string (NN) | |
| codigo | string? (UQ) | |
| clienteId | FK -> Cliente? | |
| descripcion | string? | |
| fechaInicio / fechaFin | datetime? | fechas reales/plan |
| estado | string | `PLANIFICACION`, `ACTIVO`, `EN_PAUSA`, `FINALIZADO`, `CANCELADO` |
| color | string? | |
| activo | bool | |
| scheduledStart / scheduledEnd | datetime? | fechas programadas (Gantt) |
| percentComplete | float? | 0-100 |
| subprojectId | FK -> Proyecto? | proyecto padre (jerarquía) |
| dependencies | string? | JSON con IDs predecesores |
| relevante | bool | marcación manual de importancia |

Relaciones: N-1 Cliente, 1-N Actividad, 1-N Material, 1-N Asignacion, N-N Etiqueta, auto-relación padre/hijos.

#### Actividad (`actividades`) — WBS nivel 1
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| proyectoId | FK -> Proyecto (NN) | **depende de Proyecto** |
| nombre | string | |
| descripcion | string? | |
| orden | int | |
| fechaInicio / fechaFin | datetime? | |
| percentComplete | float | promedio automático de tareas |
| relevante | bool | |

Relaciones: N-1 Proyecto, 1-N Tarea, 1-N Asignacion (opcional), N-N Etiqueta.

#### Tarea (`tareas`) — WBS nivel 2
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| actividadId | FK -> Actividad (NN) | **depende de Actividad** |
| nombre | string | |
| descripcion | string? | |
| orden | int | |
| fechaInicio / fechaFin | datetime? | |
| completada | bool | checkbox directo si no tiene subtareas |
| percentComplete | float | roll-up / 0-100 |
| relevante | bool | |

Relaciones: N-1 Actividad, 1-N Subtarea, 1-N TareaAsignado, 1-N Asignacion (opcional), N-N Etiqueta.

#### Subtarea (`subtareas`) — WBS nivel 3
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| tareaId | FK -> Tarea (NN) | **depende de Tarea** |
| nombre | string | |
| descripcion | string? | |
| orden | int | |
| completada | bool | |
| relevante | bool | |

Relaciones: N-1 Tarea, 1-N Asignacion (opcional), N-N Etiqueta.

#### TareaAsignado (`tareas_asignados`) — asignación de responsables a tarea WBS
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| tareaId | FK -> Tarea | |
| recursoId | FK -> Recurso | |
| (tareaId, recursoId) | UQ | evita duplicados |

### 4.3 Recursos y disponibilidad

#### Recurso (`recursos`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| codigo | string? (UQ) | código interno |
| nombre | string (NN) | |
| apellido | string? | |
| email | string? (UQ) | |
| telefono | string? | |
| tipo | string | `PERSONA`, `VEHICULO`, `EQUIPO_TECNICO`, `HERRAMIENTA`, `OTRO` |
| cargoId | FK -> Cargo? | |
| departamentoId | FK -> Departamento (NN) | |
| equipoId | FK -> Equipo? | |
| patente | string? (UQ) | vehículos |
| marca / modelo / capacidad | string? | vehículos/equipos |
| roleLevel | int | nivel jerárquico |
| areaId | string? | área/zona |
| fechaIngreso / fechaEgreso | datetime? | |
| activo | bool | |
| colorCalendario | string? | |

Relaciones: N-1 Cargo/Departamento/Equipo, 1-N Asignacion, 1-N Ausencia, 1-N Disponibilidad, 1-1 User (opcional).

#### Disponibilidad (`disponibilidades`)
| Campo | Tipo | Nota |
|---|---|---|
| recursoId | FK -> Recurso | |
| diaSemana | int | 1=Lun ... 7=Dom (UQ por recurso) |
| horaInicio / horaFin | string | "08:00" / "18:00" |
| activa | bool | |

#### Ausencia (`ausencias`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| recursoId | FK -> Recurso | |
| tipo | string | `VACACIONES`, `ENFERMEDAD`, `PERMISO`, `CAPACITACION`, `COMISION_SERVICIO`, `OTRO` |
| fechaInicio / fechaFin | datetime | |
| todoDia | bool | |
| horaInicio / horaFin | string? | |
| descripcion | string? | |
| aprobada | bool | |
| aprobadorId | string? | |

### 4.4 Asignación (planificación)

#### Asignacion (`asignaciones`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| proyectoId | FK -> Proyecto (NN) | **siempre pertenece a un proyecto** |
| recursoId | FK -> Recurso (NN) | persona/vehículo/equipo asignado |
| tipoActividadId | FK -> TipoActividad (NN) | |
| nombre | string? | qué hace específicamente |
| actividadId | FK -> Actividad? | vínculo WBS opcional |
| tareaId | FK -> Tarea? | vínculo WBS opcional |
| subtareaId | FK -> Subtarea? | vínculo WBS opcional |
| fechaInicio / fechaFin | datetime (NN) | |
| horaInicio / horaFin | string? | |
| todoDia | bool | |
| ubicacion | string? | sitio/cliente/dirección |
| region | string? | |
| camionetaId | FK -> Recurso? | recurso tipo VEHICULO |
| alojamiento | bool | |
| vueloId | string? | |
| estado | string | `BORRADOR`, `CONFIRMADA`, `EN_CURSO`, `COMPLETADA`, `CANCELADA`, `CONFLICTO` |
| prioridad | int | |
| notas | string? | |
| creadoPorId | FK -> User (NN) | |
| version | int | optimistic locking |
| graphEventId / graphEventWebLink / graphEventUserId | string? | sincronización Outlook |
| graphSyncEstado / graphSyncError / graphSyncAt | string?/datetime? | `PENDIENTE/SINCRONIZADO/ERROR/OMITIDO` |

### 4.5 Materiales e inventario (base)

#### MaterialCatalogo (`material_catalogos`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| nombre | string (UQ) | definición reutilizable ("Cable coaxial", etc.) |
| categoria | string? | |
| unidadBase | string? | un/mt/kg... |
| cantidadSugerida | float? | |
| descripcion | string? | |
| recursoId | FK -> Recurso? | vínculo a herramienta/equipo del inventario |
| activo | bool | |

#### Material (`materiales`) — instancia por proyecto
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| proyectoId | FK -> Proyecto (NN) | **depende de Proyecto** |
| nombre | string | |
| descripcion / categoria / unidad | string? | |
| cantidad | float | default 1 |
| estado | string | `PENDIENTE`, `SOLICITADO`, `ENTREGADO`, `INSTALADO`, `DEVUELTO` |
| recursoId | FK -> Recurso? | activo del catálogo |
| catalogoId | FK -> MaterialCatalogo? | ítem del catálogo global |
| notas | string? | |
| creadoPorId | string? | |

### 4.6 Etiquetas (transversales)

#### Etiqueta (`etiquetas`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| nombre | string (UQ) | |
| color | string | hex |
| descripcion | string? | |
| activo | bool | |

Se pueden aplicar a: **Proyecto, Actividad, Tarea, Subtarea, Asignacion** (tablas puente N-N: `proyecto_etiquetas`, `actividad_etiquetas`, `tarea_etiquetas`, `subtarea_etiquetas`, `asignacion_etiquetas`).

### 4.7 Usuarios, seguridad e integraciones

#### User (`users`)
| Campo | Tipo | Nota |
|---|---|---|
| id | string (PK) | |
| email | string (UQ) | |
| name / apellido | string | |
| rol | string | `SUPER_ADMIN`, `ADMIN_DEPTO`, `PLANIFICADOR`, `COMERCIAL`, `JEFE_AREA`, `OPERADOR`, `VISTA_SOLO` |
| roleLevel | int | nivel jerárquico |
| departmentId | FK -> Departamento? | alcance |
| areaId | string? | |
| recursoId | FK -> Recurso? (UQ) | vincula cuenta con persona/recurso |
| activo | bool | |

Tablas de auth (Better-Auth): `sessions`, `accounts`, `verifications`, `user_preferencias`.

#### Integraciones
- **GraphToken (`graph_tokens`)**: token Microsoft Graph por usuario (refresh cifrado) para Outlook.
- **ZohoToken (`zoho_tokens`)**: token Zoho por usuario.
- **ZohoMapping (`zoho_mappings`)**: mapeo entidad local ↔ entidad Zoho.

#### Auditoría (`auditorias`)
Registra cambios: `userId`, `accion` (CREATE/UPDATE/DELETE/DRAG_DROP/BULK_UPDATE), `entidad`, `entidadId`, `antes/despues` (JSON), ip, userAgent, fecha.

---

## 5. Diagrama ER (Mermaid, editable)

> Puedes copiar este bloque en un editor Mermaid o usarlo como guía para Visio.

```mermaid
erDiagram
    CLIENTE ||--o{ PROYECTO : tiene
    PROYECTO ||--o{ ACTIVIDAD : contiene
    ACTIVIDAD ||--o{ TAREA : contiene
    TAREA ||--o{ SUBTAREA : contiene
    PROYECTO ||--o{ ASIGNACION : planifica
    PROYECTO ||--o{ MATERIAL : usa
    PROYECTO ||--o{ PROYECTO : subproyecto_de

    DEPARTAMENTO ||--o{ EQUIPO : agrupa
    DEPARTAMENTO ||--o{ RECURSO : pertenece
    DEPARTAMENTO ||--o{ USUARIO : alcance
    EQUIPO ||--o{ RECURSO : contiene
    CARGO ||--o{ RECURSO : define
    RECURSO ||--o{ ASIGNACION : recibe
    RECURSO ||--o{ DISPONIBILIDAD : define
    RECURSO ||--o{ AUSENCIA : registra
    RECURSO ||--o| USUARIO : vinculado_a
    RECURSO ||--o{ TAREA_ASIGNADO : responsable

    TIPO_ACTIVIDAD ||--o{ ASIGNACION : clasifica
    USUARIO ||--o{ ASIGNACION : crea
    USUARIO ||--o| GRAPH_TOKEN : conecta_outlook
    USUARIO ||--o| ZOHO_TOKEN : conecta_zoho

    ACTIVIDAD ||--o{ ASIGNACION : vinculo_wbs_opcional
    TAREA ||--o{ ASIGNACION : vinculo_wbs_opcional
    SUBTAREA ||--o{ ASIGNACION : vinculo_wbs_opcional
    TAREA ||--o{ TAREA_ASIGNADO : asigna

    MATERIAL_CATALOGO ||--o{ MATERIAL : instancia
    RECURSO ||--o{ MATERIAL : activo_inventario

    ETIQUETA ||--o{ PROYECTO_ETIQUETA : etiqueta
    ETIQUETA ||--o{ ACTIVIDAD_ETIQUETA : etiqueta
    ETIQUETA ||--o{ TAREA_ETIQUETA : etiqueta
    ETIQUETA ||--o{ SUBTAREA_ETIQUETA : etiqueta
    ETIQUETA ||--o{ ASIGNACION_ETIQUETA : etiqueta

    CLIENTE {
      string id PK
      string nombre UK
      string codigo
      string contacto
      string email
      string telefono
      string direccion
    }
    PROYECTO {
      string id PK
      string nombre
      string codigo UK
      string clienteId FK
      string estado
      date fechaInicio
      date fechaFin
      date scheduledStart
      date scheduledEnd
      float percentComplete
      string subprojectId FK
      bool relevante
    }
    ACTIVIDAD {
      string id PK
      string proyectoId FK
      string nombre
      int orden
      float percentComplete
    }
    TAREA {
      string id PK
      string actividadId FK
      string nombre
      bool completada
      float percentComplete
    }
    SUBTAREA {
      string id PK
      string tareaId FK
      string nombre
      bool completada
    }
    RECURSO {
      string id PK
      string nombre
      string tipo
      string departamentoId FK
      string equipoId FK
      string cargoId FK
      string email
      string patente
    }
    ASIGNACION {
      string id PK
      string proyectoId FK
      string recursoId FK
      string tipoActividadId FK
      string actividadId FK
      string tareaId FK
      string subtareaId FK
      datetime fechaInicio
      datetime fechaFin
      string estado
      string creadoPorId FK
    }
```

---

## 6. Flujos principales

### 6.1 Crear una asignación (planificación)
1. Usuario abre **Planificación**.
2. Filtra por departamento/equipo/proyecto/recurso (opcional).
3. Hace clic en una celda vacía (recurso + día).
4. Completa formulario: proyecto, recurso(s), tipo de actividad, fechas, horario, ubicación, camioneta, notas, (opcional) vínculo WBS.
5. Sistema valida conflictos (`/asignaciones/validar-conflicto`).
6. Se guarda la asignación (`POST /api/asignaciones`).
7. Si hay integración Outlook activa para ese recurso/usuario, se intenta sincronizar evento.

### 6.2 Gestionar WBS de un proyecto
1. Abrir **Proyectos** → seleccionar proyecto.
2. Crear **Actividad** (nivel 1).
3. Dentro de la actividad crear **Tareas**.
4. Dentro de la tarea crear **Subtareas**.
5. Marcar completadas las subtareas/tareas.
6. El sistema recalcula `% avance` hacia arriba (tarea → actividad → proyecto).

### 6.3 Alta de recurso y uso en planificación
1. Admin crea **Departamento/Equipo/Cargo** (si faltan).
2. Admin crea **Recurso** (PERSONA/VEHICULO/etc.) y lo asocia a depto/equipo/cargo.
3. (Opcional) Se vincula Usuario ↔ Recurso (por admin o por coincidencia de email).
4. El recurso aparece en la grilla de planificación y puede recibir asignaciones.

### 6.4 Proyecto con cliente y materiales
1. Crear **Cliente** (nombre, contacto, email, teléfono, dirección).
2. Crear **Proyecto** asociado al cliente.
3. Agregar **Materiales** al proyecto (desde catálogo global o manual).
4. Planificar asignaciones y seguimiento WBS.

---

## 7. Roles y permisos (resumen)

Roles del sistema (`Rol`):
- `SUPER_ADMIN`: acceso total.
- `ADMIN_DEPTO`: administración dentro de su ámbito/departamento.
- `PLANIFICADOR`: planifica y gestiona asignaciones/proyectos.
- `COMERCIAL`: perfil comercial (acceso según rutas habilitadas).
- `JEFE_AREA`: visión/gestión de área.
- `OPERADOR`: operación/consulta y funciones acotadas.
- `VISTA_SOLO`: solo lectura.

> El enforcement exacto está en middleware/rutas (`requireRole`, checks por endpoint). Para Visio conviene representar: *quién puede ver / crear / editar / eliminar / administrar* por módulo.

---

## 8. Estados y catálogos clave

### Estados de proyecto
`PLANIFICACION` → `ACTIVO` → `EN_PAUSA` / `FINALIZADO` / `CANCELADO`

### Estados de asignación
`BORRADOR`, `CONFIRMADA`, `EN_CURSO`, `COMPLETADA`, `CANCELADA`, `CONFLICTO`

### Tipos de recurso
`PERSONA`, `VEHICULO`, `EQUIPO_TECNICO`, `HERRAMIENTA`, `OTRO`

### Tipos de ausencia
`VACACIONES`, `ENFERMEDAD`, `PERMISO`, `CAPACITACION`, `COMISION_SERVICIO`, `OTRO`

### Estados de material
`PENDIENTE`, `SOLICITADO`, `ENTREGADO`, `INSTALADO`, `DEVUELTO`

### Escalas de tiempo (planificación)
Día, Semanal, Quincenal, Mensual, Trimestral, Anual.

---

## 9. Reglas / restricciones importantes

- **Unicidad**: nombre de departamento; nombre de equipo por departamento; nombre de cargo/tipo actividad/cliente/etiqueta/catálogo material; código de proyecto; email/código/patente de recurso (según campo).
- **Cascada**: borrar proyecto borra sus actividades/materiales/asignaciones; borrar actividad borra tareas; borrar tarea borra subtareas.
- **Vínculo WBS en asignación es opcional**: si se elimina el nodo WBS, la asignación queda (SetNull).
- **Conflictos**: el sistema valida solapes/exceso de jornada/vehículo ocupado/ausencia (según lógica de `validar-conflicto`).
- **Optimistic locking**: las asignaciones usan `version` para evitar pisadas.
- **Auditoría**: acciones relevantes quedan registradas en `auditorias`.

---

## 10. Inventario rápido de API (para mapa funcional)

| Módulo | Ruta base | Uso |
|---|---|---|
| Auth | `/api/auth/*` | sesión, login, msgraph, zoho |
| Departamentos | `/api/departamentos` | CRUD catálogo |
| Equipos | `/api/equipos` | CRUD catálogo |
| Cargos | `/api/cargos` | CRUD catálogo |
| Recursos | `/api/recursos` | CRUD personas/vehículos/equipos |
| Proyectos | `/api/proyectos` | CRUD proyectos + import MS Project |
| Clientes | `/api/clientes` | CRUD clientes |
| Tipos actividad | `/api/tipos-actividad` | CRUD catálogo |
| Asignaciones | `/api/asignaciones` | CRUD, mover, extender, validar conflicto |
| Actividades/WBS | `/api/actividades` | actividades, tareas, subtareas |
| Materiales | `/api/materiales` | materiales por proyecto |
| Catálogo materiales | `/api/materiales-catalogo` | catálogo global |
| Etiquetas | `/api/etiquetas` | CRUD etiquetas |
| Planning | `/api/planning` | grid y gantt |
| Usuarios | `/api/usuarios` | gestión usuarios/roles/vínculo recurso |
| Auditoría | `/api/auditoria` | consulta de auditoría |
| Reportes | `/api/reportes` | utilización, ocupación, carga, vencimientos |
| Archivos proyecto | `/api/proyectos/:id/archivos` | SharePoint/Graph |
| MCP | `/api/mcp` | descarga servidor MCP local |
| Health | `/api/health` | estado del servicio |

---

## 11. Sugerencia para armarlo en Visio

1. **Página 1 (Jerarquía):** diagrama de árbol con `Cliente → Proyecto → Actividad → Tarea → Subtarea` y una rama lateral `Proyecto → Material`.
2. **Página 2 (Planificación):** bloque central `Asignación` conectado a Proyecto, Recurso, TipoActividad, Usuario y (opcional) Actividad/Tarea/Subtarea/Camioneta.
3. **Página 3 (Organización):** `Departamento → Equipo → Recurso → (Disponibilidad/Ausencia/Usuario)`.
4. **Página 4 (Módulos UI):** mapa de navegación con las pantallas de la sección 2.
5. **Página 5 (Estados):** máquinas de estado simples para Proyecto y Asignación.

> Tip: usa este archivo como “lista maestra” de cajas y relaciones; en Visio crea una forma por entidad y conéctalas con flechas etiquetadas (1-N, opcional, depende de). 
