---
sourceHash: db5cce1e3ccc
title: Blue CSS
seo:
  title: Blue CSS — escribe buen HTML, sin escribir CSS
  description: CSS semántico y sin clases para desarrolladores independientes que crean MVPs. Da estilo a HTML accesible sin clases, incluye solo el CSS que usa tu build y convive con Tailwind, shadcn y reka-ui.
---

::u-page-hero
---
orientation: horizontal
ui:
  title: text-4xl sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]
---
#headline
:blue-badges

#title
Escribe buen HTML. [Sin escribir CSS]{.text-primary}.

#description
Blue CSS da estilo a HTML semántico y accesible (estructuras de app, formularios, tablas, tarjetas, diálogos, pestañas, menús) sin una sola clase ni línea de CSS. Durante el build analiza lo que publicas y conserva solo los estilos que usan tus páginas.

#links
  :::u-button
  ---
  size: xl
  to: /es/getting-started/installation
  trailing-icon: i-lucide-arrow-right
  ---
  Empezar
  :::

  :::u-button
  ---
  color: neutral
  icon: i-simple-icons-github
  size: xl
  to: https://github.com/razcue/blue-css
  variant: outline
  ---
  Ver en GitHub
  :::

#default
  :::hero-demo
  :::
::

::u-page-section
#title
Solo el CSS que usan tus páginas

#description
Blue analiza la salida de tu build (HTML, cada chunk de JS, incluso lo que renderizan las bibliotecas) e incluye un módulo solo cuando algo en tus páginas lo necesita. Medido en las páginas de ejemplo de este repositorio al compilar esta documentación.

#default
  :::shake-meter
  ---
  source: Tamaños con gzip de blue-css build sobre examples/*.html. El panel incluye 13 de los 22 módulos del núcleo; la página de inicio de sesión, 8.
  ---
  :::

  :::compare-rows
  ---
  rows:
    - topic: Estilos
      without: Clases en cada elemento, o una hoja de estilos que escribes y mantienes.
      with: HTML semántico. Los elementos nativos, el estado ARIA y cinco atributos data hacen el resto.
    - topic: Accesibilidad
      without: Se añade después, si alguien la pide en una revisión.
      with: Integrada — las pestañas, los menús, los campos no válidos y los estados de carga toman su estilo de sus atributos ARIA.
    - topic: Tamaño del bundle
      without: Un framework entero, o una purga que falla con el marcado dinámico.
      with: Tree-shaking por módulo según lo que publicas; blue-css doctor detecta lo que un análisis no puede ver.
    - topic: Tailwind
      without: Dos sistemas que compiten por la especificidad.
      with: Su propia capa de cascada, por debajo de tus utilidades. Cualquier clase que añadas gana.
    - topic: shadcn
      without: Copias los componentes y ajustas su estilo a mano para que combinen con el resto.
      with: Los mismos nombres de tokens — un tema de shadcn cambia también el estilo de Blue; los componentes de shadcn no se tocan.
    - topic: Modo oscuro
      without: Un segundo conjunto de estilos que mantener sincronizado.
      with: Los tokens light-dark() siguen al sistema operativo, a la clase .dark o a data-theme.
  ---
  :::
::

::u-page-section
---
orientation: horizontal
---
#title
Tree-shaking según lo que publicas

#description
El módulo de Nuxt y el plugin de Vite sirven la hoja de estilos completa en desarrollo y la recortan en los builds de producción: incluyen los chunks del cliente, los componentes de servidor y las páginas prerenderizadas. Cualquier otro proyecto ejecuta la CLI después de su build.

#links
  :::u-button
  ---
  color: neutral
  variant: outline
  to: /es/integrations/nuxt
  trailing-icon: i-lucide-arrow-right
  ---
  Integraciones
  :::

#default
  :::terminal-demo
  ---
  title: ~/shop
  lines:
    - { t: cmd, text: "nuxi build" }
    - { t: out, text: "✓ Client built in 1.2s" }
    - { t: out, text: "✓ Server built in 1.0s" }
    - { t: info, text: "[blue-css] blue.HqmS9e2I.css: 13 modules shipped, 9 shaken" }
    - { t: info, text: "           23.4 kB (5.6 kB gzip)" }
    - { t: ok, text: "Nuxt Nitro server built" }
    - { t: gap }
    - { t: cmd, text: "blue-css doctor http://localhost:3000 --crawl" }
    - { t: out, text: "Inspected 12 page(s)" }
    - { t: ok, text: "every element Blue styles had its module shipped" }
  ---
  :::
::

::u-page-section
---
orientation: horizontal
reverse: true
---
#title
Junto a Tailwind, shadcn y reka-ui

#description
Declara el orden de las capas una vez. Las utilidades ganan a Blue, Blue gana al reset de Tailwind, los componentes de shadcn conservan sus clases y el preset de reka-ui da estilo a las primitivas con los mismos tokens.

#links
  :::u-button
  ---
  color: neutral
  variant: outline
  to: /es/getting-started/tailwind-and-shadcn
  trailing-icon: i-lucide-arrow-right
  ---
  Tailwind y shadcn
  :::

#default
```css [main.css]
@layer theme, base, blue, components, utilities;
@import "tailwindcss";

/* Your shadcn theme is unlayered, so it wins —
   one set of tokens drives shadcn and Blue. */
:root {
  --primary: oklch(0.205 0 0);
  --radius: 0.625rem;
}
```
::

::u-page-section
#title
Cómo funciona

#features
  :::u-page-feature
  ---
  icon: i-lucide-code-xml
  to: /es/recipes/app-shell
  ---
  #title
  Escribe HTML semántico

  #description
  `<main>`, `<article>`, `<dialog>`, `<details>`, `role="tablist"`, `aria-invalid`. La estructura es el diseño; ARIA es el estado.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-hammer
  to: /es/integrations/vite
  ---
  #title
  Compila como siempre

  #description
  Nuxt, Vite o cualquier framework. Blue lee la salida, no tu código fuente, así que también cubre las bibliotecas.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-package-check
  to: /es/reference/modules
  ---
  #title
  Incluye lo que se usa

  #description
  Cada módulo declara qué lo activa. Una app sin tablas nunca descarga estilos de tablas.
  :::
::

::u-page-section
#title
Qué obtienes

#features
  :::u-page-feature
  ---
  icon: i-lucide-layout-dashboard
  to: /es/recipes/app-shell
  ---
  #title
  Recetas listas para tu app

  #description
  Barras laterales, cabeceras de página, tarjetas de estadísticas, páginas de inicio de sesión, formularios, tablas y alertas, todo con elementos normales.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-accessibility
  to: /es/recipes/aria-widgets
  ---
  #title
  Widgets ARIA de cualquier biblioteca

  #description
  Pestañas, menús, listas de opciones, interruptores y barras de herramientas con estilo según su rol, de reka-ui, Radix, Ark o tu propio marcado.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-palette
  to: /es/reference/tokens
  ---
  #title
  Tokens de shadcn

  #description
  `--background`, `--primary`, `--radius`… un solo tema para Blue y shadcn, claro y oscuro.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-component
  to: /es/integrations/reka-ui
  ---
  #title
  Preset de reka-ui

  #description
  Diálogos, popovers, selectores, comboboxes, acordeones y avisos emergentes con las primitivas de reka-ui, recortados por componente.
  :::

  :::u-page-feature
  ---
  icon: i-simple-icons-nuxtdotjs
  to: /es/integrations/nuxt
  ---
  #title
  Nuxt y Vite

  #description
  Una línea de configuración. CSS completo en desarrollo; en producción, un archivo recortado con hash.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-stethoscope
  to: /es/integrations/doctor
  ---
  #title
  blue-css doctor

  #description
  Renderiza tus páginas y lista los elementos cuyos estilos se eliminaron: contenido de un CMS, v-html, etiquetas dinámicas.
  :::
::

::u-page-c-t-a
---
title: Empieza con un módulo
description: Nuxt 3.10+ o Vite 5+. No se añade JavaScript a tu app en tiempo de ejecución.
variant: subtle
links:
  - label: Leer la guía de instalación
    to: /es/getting-started/installation
    trailingIcon: i-lucide-arrow-right
  - label: Explorar las recetas
    to: /es/recipes/app-shell
    color: neutral
    variant: outline
---
```ts [nuxt.config.ts]
export default defineNuxtConfig({
  modules: ['@razcue/blue-css/nuxt'],
})
```
::
