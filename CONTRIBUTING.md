# Flujo de trabajo

`main` siempre tiene que funcionar. Nada se sube directo a `main`: todo entra por pull request (PR).

## El ciclo de cada cambio

1. **Issue**: cada tarea arranca como un issue en GitHub, asignado al milestone de su semana (S2, S3…).
2. **Rama**: desde `main` actualizado, una rama por issue:
   ```bash
   git switch main && git pull
   git switch -c feat/samples-reales
   ```
   Prefijos: `feat/` (funcionalidad nueva), `fix/` (arreglo), `docs/` (documentación), `chore/` (configuración, dependencias), `refactor/` (reorganizar código sin cambiar comportamiento).
3. **Commits chicos** con mensajes que digan qué cambia y por qué, con el mismo prefijo:
   `feat: cargar samples reales de batería`, `fix: el swing no se aplicaba al hi-hat`.
4. **PR** hacia `main`. Completar la plantilla y mencionar el issue con `Closes #12` para que se cierre solo al mergear.
5. **CI**: GitHub Actions corre `npm test` y `npm run build` en cada PR. Vercel también corre los tests antes de construir la vista previa, así que el check **Vercel** queda en rojo si un test falla. Si alguno falla, no se mergea.
6. **Vista previa**: Vercel publica la rama del PR en una URL temporal y la comenta en el PR. Probá ahí el cambio (también desde el celular) antes de mergear.
7. **Revisión**: leer el diff completo en GitHub antes de mergear (en un equipo, lo revisa otra persona).
8. **Merge** con *Squash and merge*: el PR entra a `main` como un solo commit prolijo, se borra la rama y Vercel actualiza el sitio publicado.

## Comandos útiles

```bash
npm run dev         # servidor local
npm test            # tests una vez
npm run test:watch  # tests que se re-ejecutan al guardar
npm run build       # build de producción
```

## Qué se testea

La lógica pura (sin audio ni React) tiene tests al lado del archivo: `melody.js` → `melody.test.js`.
El audio y la interfaz se prueban a mano en el navegador.
