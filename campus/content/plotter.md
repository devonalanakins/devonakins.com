A graph on this site starts as a list of points. Each pair of coordinates describes where the pen goes next. The snippet below takes a frequency pair and a phase in radians.

```js
function point(t, a, b, phase) {
  const x = Math.sin(a * t)
  const y = Math.sin(b * t + phase)
  return [220 + 126 * x, 148 - 126 * y]
}
```

## Why subtract the second coordinate?

In the SVG drawing the vertical coordinate increases as you move down. Subtracting the scaled sine makes positive mathematical values appear above the center. The same scale on both axes keeps a circle round.

## Check the first point

Call `point(0, 1, 1, Math.PI / 2)`. The result is `[220, 22]`, the top of the circle. Connect consecutive samples and the point traces a path. Try those settings in [the working demonstration](/waves/).

To inspect the precise implementation, open the [plotting module](/models.js).
