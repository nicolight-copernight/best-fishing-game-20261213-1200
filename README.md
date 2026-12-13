# best-fishing-game-20261213-1200

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/nicolight-copernight/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/nicolight-copernight/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

La Pesca del Ilopango: un día de pesca en el muelle del lago de Ilopango, El Salvador. Lanza entre los juncos, en la punta del muelle o en el hondo; clava cuando pique, pelea leyendo la tensión del sedal y vende tu pesca en la tienda de doña Carmen.

## Run it

```sh
cd game && python3 -m http.server 8000
```

Luego abre http://localhost:8000 en el navegador.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ejbh07vj&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

## Cómo se juega

- **A/D o ←/→** — caminar por el muelle (la zona sigue tus pasos) e inclinar la caña al pelear.
- **1/2/3** — saltar a Los juncos, Punta del muelle o El hondo. Cada zona cambia qué pica.
- **Mantén ESPACIO o clic** — cargar el lance; suelta para lanzar. La franja verde es el punto dulce.
- **ESPACIO o clic en el ¡!** — clavar la picada justo a tiempo.
- **Mantén para recoger, suelta cuando el pez corra** — la tensión manda: en verde se cansa el pez, en rojo se rompe el sedal.
- **T** — tienda de doña Carmen y bitácora del día: vende la canasta, compra carnada de camarón, sedal reforzado, caña de bambú fino o un café que alarga el día.
- **M** sonido · **ESC** recoger el sedal o salir de la tienda.

Ocho especies del lago y los ríos: pepesca, mojarra, tilapia, machaca, guapote tigre, bagre, pez diablo y róbalo. Al atardecer salen los grandes. Todo se dibuja y se suena en código: sin librerías, sin imágenes prestadas, sin red. La misma semilla siembra el mismo lago (`?seed=7`; `?shot=fight|cast|caught|shop` muestra las escenas de las capturas).
