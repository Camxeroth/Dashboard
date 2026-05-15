# React + TypeScript + Vite

Esta plantilla proporciona una configuración mínima para trabajar con React en Vite, con soporte para HMR (Hot Module Replacement) y algunas reglas de ESLint preconfiguradas.

## Plugins disponibles

Actualmente existen dos plugins oficiales para React en Vite:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) — utiliza [Babel](https://babeljs.io/) (o [oxc](https://oxc.rs/) cuando se usa con [rolldown-vite](https://vite.dev/guide/rolldown)) para Fast Refresh.
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) — utiliza [SWC](https://swc.rs/) para Fast Refresh, con tiempos de compilación más rápidos.

## React Compiler

El React Compiler no está habilitado en esta plantilla por su impacto en el rendimiento durante el desarrollo y la compilación. Para activarlo, consulta la [documentación oficial](https://react.dev/learn/react-compiler/installation).

---

## Configuración de ESLint

### Reglas con verificación de tipos (recomendado para producción)

Si estás desarrollando una aplicación de producción, se recomienda habilitar reglas de lint con verificación de tipos. Actualiza tu `eslint.config.js` de la siguiente manera:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Reemplaza tseslint.configs.recommended con una de las siguientes opciones:
      tseslint.configs.recommendedTypeChecked,  // Recomendado
      tseslint.configs.strictTypeChecked,       // Más estricto
      tseslint.configs.stylisticTypeChecked,    // Reglas estilísticas (opcional)
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
])
```

### Plugins adicionales para React

Para añadir reglas de lint específicas de React y del DOM, instala los siguientes plugins:

```bash
npm install -D eslint-plugin-react-x eslint-plugin-react-dom
```

Luego actualiza tu configuración:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      reactX.configs['recommended-typescript'], // Reglas para React
      reactDom.configs.recommended,             // Reglas para React DOM
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
])
```

---

## Tecnologías

![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
