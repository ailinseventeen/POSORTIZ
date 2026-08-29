# Punto de Venta — Carnicería Ortiz

Sistema de punto de venta hecho a la medida para la Carnicería Ortiz: venta rápida, pedidos
(para recoger o con repartidor), inventario con productos y precios especiales por cliente,
y corte de caja con control de gastos, depósitos y repartidores.

## Estructura del repositorio


├── src/
│   └── pos-ortiz.jsx      # Componente React con toda la aplicación
├── docs/
│   ├── guia-de-usuario.pdf   # Cómo usar el sistema en el día a día del negocio
│   └── guia-de-botones.pdf   # Referencia de qué hace cada botón, sección por sección
└── README.md

## Qué es `src/pos-ortiz.jsx`

Es un componente React de un solo archivo (sin backend ni base de datos externa). Guarda
toda su información — productos, pedidos, ventas, cortes de caja — usando una API de
almacenamiento persistente disponible en el entorno donde corre (actualmente pensado para
ejecutarse como un artifact dentro de Claude, ver la sección de limitaciones abajo).

### Módulos principales dentro del archivo

- **Venta Rápida** — cobro inmediato en mostrador.
- **Pedidos** — pedidos para recoger o para repartidor (Repartidor 1 / Repartidor 2).
- **Inventario** — catálogo de productos por categoría (Res, Puerco, Pollo y Pescado,
  Asada y Extras) y catálogo de precios especiales por cliente.
- **Corte de Caja** — totales por categoría, gastos/retiros, depósitos, gasolina, corte de
  caja de repartidores, conteo de billetes/monedas e historial de días cerrados.
- **Modo Encargado** — un PIN protege la edición de productos, precios e inventario; el
  modo Cajera (por defecto) permite vender y consultar, pero no editar.
- **Respaldo / Restauración** — exporta e importa toda la información en un archivo `.json`.

## Estado actual y limitaciones conocidas

Esta versión corre como una aplicación web (artifact de React) y **no es todavía una
aplicación de escritorio compilada ni usa una base de datos SQLite real**. Los datos se
guardan automáticamente en cada acción, pero viven en el almacenamiento del entorno donde
se ejecuta, no en un archivo `.db` local.

Una futura migración a una aplicación de escritorio real (por ejemplo con Electron + SQLite)
permitiría:
- Un instalador `.exe` independiente del navegador.
- Una base de datos local en un solo archivo, con respaldo automático real.
- Uso sin conexión a ningún servicio externo.

## Documentación

- [`docs/guia-de-usuario.pdf`](docs/guia-de-usuario.pdf) — explica el sistema completo,
  pensado para el dueño del negocio.
- [`docs/guia-de-botones.pdf`](docs/guia-de-botones.pdf) — referencia rápida de cada botón
  y para qué sirve, pantalla por pantalla.

## Cómo probar el archivo

`src/pos-ortiz.jsx` está escrito para renderizarse en un entorno que ya provee `React`,
`lucide-react`, y una API `window.storage` con los métodos `get`, `set`, `delete` y `list`.
Para correrlo fuera de ese entorno (por ejemplo, para seguir desarrollándolo con Claude Code
u otra herramienta), hace falta:

1. Un proyecto React con `lucide-react` instalado.
2. Un reemplazo de `window.storage` por `localStorage`, un archivo, o una base de datos real.
3. Ajustar la impresión de tickets (`window.print`) según el entorno final de impresión.

