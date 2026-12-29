<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/perrylink-dsh-kit-hero-en-dark.webp">
  <img src="docs/assets/perrylink-dsh-kit-hero-en-light.webp" width="100%" alt="perrylink-dsh-kit: instalador de un solo comando para la familia — plugins.txt contiene 95 specs (87 active + 8 frozen), el roster son 98 repositorios con 6 retirados excluidos, ambos instaladores leen la misma lista y node scripts/check-parity.mjs ancla a ella los números del README 87/8/95/98 y las 9 tablas hermanas de la familia">
</picture>

# perrylink-dsh-kit

[English](README-en.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

</div>

[![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-kit)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-kit?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-kit?ref=badge)

[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-kit/ci.yml?branch=main)](https://github.com/PerryLink/dsh-kit/actions)

**Pack de inicio de un solo comando para los plugins de PerryLink DeepSeek Harness que se mantienen activos, más los congelados que siguen siendo instalables.**

[perrylink-dsh-kit](https://github.com/PerryLink/dsh-kit) es el instalador y el roster de la línea principal de [la familia completa de plugins DSH de PerryLink](https://github.com/PerryLink/PerryLink/blob/main/FAMILY.md): estándares y comprobaciones de tres niveles, guías, la cadena de herramientas de desarrollo, plugins de runtime, la suite de cumplimiento de 53 comprobadores, operaciones de dominio, catálogos y la línea de decisión Phocinae, que va por separado. Cada plugin se entrega con un manifiesto `dsh.bundle` completo, documentación en cinco idiomas, CI y publicación en npm.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/perrylink-dsh-kit-flow-v5-dark.svg">
  <img src="docs/assets/perrylink-dsh-kit-flow-v5-light.svg" width="100%" alt="Diagrama de estructura de perrylink-dsh-kit: family.txt (117 specs de instalación) y data/repos.json (98 repositorios de PerryLink) alimentan plugins.txt; install-all.sh e install-all.ps1 leen ese roster y llaman a dsh plugin add; node scripts/check-parity.mjs comprueba 9 tablas hermanas de la familia, los números del README 87/8/95/98 y ambos instaladores, mientras npm run build:market escribe market/index.json en el formato 1 de DSH plugin-market">
</picture>

*Estructura: family.txt + data/repos.json → plugins.txt → install-all → dsh plugin add → compuerta. Las etiquetas del diagrama son nombres reales de archivo, de script y de comando, por eso una sola imagen sirve para los cinco idiomas.*


## Instalar por tarea

Elige un pack en lugar del conjunto inicial de 41 paquetes (3-8 miembros cada uno):

| Pack | Miembros | Instalación |
|---|---:|---|
| Office & Documents | 8 | ./install-all.sh --pack office |
| Legal & Contracts | 7 | ./install-all.sh --pack legal |
| Finance & Reconciliation | 7 | ./install-all.sh --pack finance |
| Tender & Bidding | 8 | ./install-all.sh --pack tender |
| Research & Literature | 8 | ./install-all.sh --pack research |
| Compliance Sampling | 8 | ./install-all.sh --pack compliance |
| Foreign Trade & Customs | 8 | ./install-all.sh --pack foreign-trade |
| Plugin Development | 8 | ./install-all.sh --pack dev |

Usa `./install-all.sh --list-packs` para listar los identificadores. El comportamiento predeterminado y de `--include-checkers` no cambia.

## Inicio rápido

![perrylink-dsh-kit: grabación histórica (2026-11-21) de node scripts/check-parity.mjs --json — las cifras que muestra ya están desactualizadas; las actuales son las que imprime la compuerta desde plugins.txt](docs/assets/perrylink-dsh-kit-demo.gif)

*Animación: grabación histórica de node scripts/check-parity.mjs --json del 2026-11-21. El roster ha cambiado desde entonces; los recuentos actuales son los que imprime la compuerta desde plugins.txt (stdout real; las líneas de resumen para humanos se imprimen antes del JSON).*

Elige un perfil (por ejemplo `web`) e instala todo:

```sh
# Linux / macOS
./install-all.sh web

# Windows PowerShell
.\install-all.ps1 -Profile web
```

O instala plugins individuales:

```sh
dsh plugin --profile web add dsh-checkpoint-rewind   # /rewind equivalent
dsh plugin --profile web add dsh-permission-rules    # allow/deny/ask rules
dsh plugin --profile web add dsh-output-styles       # outputStyles equivalent
```

## Qué incluye (destacados seleccionados — los instaladores cubren 41 specs de npm, más 54 opcionales (95 en total))

Dos de los destacados siguientes están **retirados** y uno está **congelado**. Todos siguen listados y siguen siendo
instalables porque ya hay gente que los usa: 🧊 **FROZEN** significa que no hay nuevas funciones y solo se corrige una rotura real; 🚫 **RETIRED**
significa que el host ya hace esto de forma nativa y el paquete está retirado (sin nuevas versiones) — los paquetes retirados **no** están en
`plugins.txt`, así que una instalación nueva nunca se los trae.

### El trío de paridad con Claude Code

| Plugin | Resumen de una línea |
|---|---|
| [dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind) | Snapshots con Git primero antes de cada mutación, bifurcaciones de sesión y restauración `/rewind` de un solo paso |
| [dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) | Reglas de permisos allow/deny/ask declarativas con auditoría, simulación (dry-run) y recarga en caliente |
| [dsh-output-styles](https://github.com/PerryLink/dsh-output-styles) | Estilos de salida del modelo conmutables en runtime con persistencia por sesión |

### Memoria, agentes y flujo de trabajo

| Plugin | Resumen de una línea | Estado |
|---|---|---|
| [dsh-memento](https://github.com/PerryLink/dsh-memento) | Memoria entre sesiones con aprobación: `ctx.memory` + SQLite + herramienta `memory` | |
| [dsh-background-agents](https://github.com/PerryLink/dsh-background-agents) | Agentes hijos en segundo plano duraderos: progreso en la barra lateral, mensajería, interrupción | 🚫 **RETIRED** — el host ya incluye subagentes continuables nativos |
| [dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck) | Guardián de disciplina de ingeniería: interrogatorio de requisitos, compuertas de test y revisión adversaria | |
| [dsh-auto-review](https://github.com/PerryLink/dsh-auto-review) | Auto-revisión con un segundo modelo en la cadena de aprobación, con fallo cerrado (fail-closed) | |

### Herramientas de desarrollo y seguridad

| Plugin | Resumen de una línea |
|---|---|
| [dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel) | Panel de runtime MCP de solo lectura: `/mcp` + pestaña de Ajustes |
| [dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions) | Diagnósticos LSP, formateo, autocompletado, acciones de código y renombrado |
| [dsh-github-bot](https://github.com/PerryLink/dsh-github-bot) | Integración con PR e issues de GitHub; toda escritura pasa por aprobación humana |
| [dsh-security-pack](https://github.com/PerryLink/dsh-security-pack) | Pack de skills de auditoría de seguridad: escaneo de secretos, revisión de dependencias y de cadena de suministro |

### UX y migración

| Plugin | Resumen de una línea | Estado |
|---|---|---|
| [dsh-session-pin](https://github.com/PerryLink/dsh-session-pin) | Fija sesiones en la barra lateral de la Web con orden duradero | 🚫 **RETIRED** — el host ya incluye la fijación de sesiones de forma nativa |
| [dsh-composer-history](https://github.com/PerryLink/dsh-composer-history) | Historial de entrada estilo terminal para el compositor web: flechas, Ctrl+R | |
| [dsh-primer](https://github.com/PerryLink/dsh-primer) | Base de conocimiento de desarrollo de plugins como skill de agente bajo demanda | |
| [dsh-claude-move](https://github.com/PerryLink/dsh-claude-move) | Migra sesiones, memoria, skills y CLAUDE.md de Claude Code a DSH | 🧊 FROZEN — ver el README del repo |

## Notas

- El conjunto instalado es [`plugins.txt`](plugins.txt) — un spec de npm por línea y el único lugar donde queda escrito el roster. Ambos instaladores lo leen, y `node scripts/check-parity.mjs` los obliga a ellos y a cada recuento de esta página a cuadrar con él.
- **Los paquetes retirados no están en `plugins.txt`**, así que una instalación nueva nunca los trae, y la compuerta falla si alguien vuelve a añadir uno. Los seis nombres retirados, y el motivo, están en el comentario de cabecera del propio archivo.
- **Los paquetes congelados sí están en `plugins.txt`** y se instalan; un comentario final `# 🧊 FROZEN` en su línea los marca, y ambos instaladores quitan ese comentario antes de llamar a `dsh plugin add`.
- Los scripts de instalación son **idempotentes**: se pueden volver a ejecutar sin riesgo.
- `dsh-security-pack` se instala desde npm.
- Las versiones siguen las últimas publicaciones de npm; fija una versión concreta por plugin si necesitas reproducibilidad.
- Los nombres obsoletos no se instalan: `dsh-background-agents`, `dsh-session-pin` y `dsh-team-rooms` (el host ya implementa los tres de forma nativa), y `dsh-plugin-upgrade-015` con su nombre anterior `dsh-plugin-upgrade-rc1` (sustituidos por `dsh-codemod`, que reúne todos los corredores en un solo paquete). Siguen en npm para quien ya los tenga instalados.
- Licencia: Apache-2.0 (la misma de la familia de plugins).

## Índice personal de plugins

[`market/index.json`](market/index.json) es un índice en [formato 1 de plugin-market de DSH](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.md) generado a partir de este roster. Solo lista paquetes de PerryLink y se publica en `https://perrylink.github.io/dsh-kit/index.json`; añádelo en **Plugins → Discover → Add index source** de DSH. Es independiente de cualquier mercado oficial o comunitario y no sustituye a los instaladores.

```sh
npm ci
npm run build:market   # regenerate from plugins.txt + family.txt (reads npm)
npm run check:market   # offline format/coverage checks
npm run test:market    # offline generator fixtures
```

Ver [`market/README.md`](market/README.md) para el soporte de clientes (incluidos los límites de dsh-Go/dsh-TUI), la lista de bloqueo y la capa de visualización.

## Instantánea del catálogo

[`data/catalog.json`](data/catalog.json) es el catálogo de búsqueda renderizado por [dsh-plugin-portal](https://github.com/PerryLink/dsh-plugin-portal). Se genera automáticamente y nunca debe editarse a mano:

```sh
node scripts/gen-catalog.mjs          # write perrylink-dsh-kit/data/catalog.json + the portal copy
node scripts/gen-catalog.mjs --check  # compare without writing (timestamp-only fields ignored)
```

El generador lee [`data/family.json`](data/family.json) e incluye cada repositorio `active`; los elementos `frozen` / `retired` y las entradas externas permanecen en el inventario de la familia. Deriva `tools`, `readmeLines` y `updatedAt` de cada copia local, resuelve el espacio de trabajo hermano relativo a este repositorio y falla indicando la ruta ausente cuando falta el roster, el espacio de trabajo o una copia local. La compuerta del portal vuelve a ejecutar las comprobaciones de autoconsistencia y verifica que ambas copias sean idénticas.

## Comentarios

Las incidencias y peticiones de funciones se abren en el repositorio del plugin correspondiente, o se debate sobre toda la familia en las [Discussions oficiales de DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness/discussions) (categoría «Show Your Plugins!»).


## Familia de plugins PerryLink DSH

Este proyecto forma parte de la familia de plugins de DeepSeek Harness de [PerryLink](https://github.com/PerryLink). La familia tiene tres capas — estándares y guías, cadena de herramientas de desarrollo, plugins de runtime y de dominio — más la línea de decisión Phocinae; el índice completo grupo por grupo está en [FAMILY.md](https://github.com/PerryLink/PerryLink/blob/main/FAMILY.md). El roster de instalación se deja plegado aquí abajo para que todos los README mantengan una primera pantalla corta; despliégalo para ver cada fila y su estado.

<details>
<summary>Expandir todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-catalog](https://github.com/PerryLink/dsh-catalog)** |  |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** |  |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** |  |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-plugin-certification](https://github.com/PerryLink/dsh-plugin-certification)** |  |
| **[dsh-plugin-portal](https://github.com/PerryLink/dsh-plugin-portal)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** |  |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## Fuera del roster de instalación

Dos superficies son solo de catálogo, se instalan por nombre y están deliberadamente ausentes de `plugins.txt` / `family.txt`
(así que `install-all` no las instala):

- **`dsh-translate` 0.3.2** — traducción de página completa en la GUI web sobre tu propia ruta de modelo; el código, las rutas, los comandos,
  los identificadores y los nombres de producto se mantienen tal cual. `dsh plugin --profile <name> add dsh-translate`.
- **La suite de investigación** — 13 paquetes de evidencia, citas, revisión sistemática, manuscritos e informes;
  `dsh plugin --profile <name> add dsh-research-pack`.


## Suite de confianza (Trust Suite)

[`suites/trust/`](suites/trust/README.md) instala la pila de revisión y auditoría como un único punto de entrada: `dsh-auto-review`, `dsh-permission-rules`, `dsh-audit-log` y `dsh-review-inbox`. Los cuatro están en npm a fecha 2026-12-19 (`dsh-audit-log@0.3.1`, `dsh-review-inbox@0.2.1`), y el instalador ahora usa specs de npm. Los recién publicados `dsh-fin-statement`, `dsh-insurance-claim`, `dsh-sanctions` y los cinco bancos de trabajo quedan por ahora fuera del roster principal de 95 specs; podrán añadirse en una futura revisión del roster. Para ver una lista seleccionada de primera ola, consulta [`market/official-ready/`](market/official-ready/README.md).


## Cobertura de compatibilidad

[HCB](https://github.com/PerryLink/dsh-hcb) 0.15.0 registra **143 filas — 129 checked + 14 tested** — el roster completo de 112 paquetes de la familia (34 mainline-default + 53 opt-in + 10 catalog-only + 15 domain) más 31 plugins externos — con **3 FLOW `manual`** y **compuerta 2 blocked · 31 review · 108 pilot · 2 `production-candidate`** (`dsh-auto-review` y `dsh-plugin-guide` son los dos PC; 14 filas pasaron una prueba real de arranque G0–G3 en host 0.2.2-rc.3 y las otras 129 filas están checked), y el checker marca **143/143 filas sobre `dsh-standards@1.7.0`**. La CI puede llamar a `PerryLink/dsh-hcb-action@main`.

Una capa de runtime separada añade **166 filas / 1,131 archivos de evidencia** (83 filas para 0.3.0-rc.2 + 83 para 0.3.0-rc.3; latestHost de runtime=0.3.0-rc.3); no reclasifica la matriz declarada de 143 filas.
