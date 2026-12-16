Give the horizontal and vertical coordinates their own oscillators. The point moves left and right at one rate, up and down at another. The path it leaves behind is a Lissajous figure.

:::demo

## Read the controls

The frequencies $a$ and $b$ count cycles per $2\pi$ units of time. The phase $\phi$ changes the starting point of the vertical motion.

$$x(t)=\sin(at),\quad y(t)=\sin(bt+\phi).$$

Set the frequencies to 1 and the phase to 90°. Since $\sin(t+\pi/2)=\cos(t)$, the curve satisfies $x^2+y^2=1$. Set the phase to zero. The coordinates are now identical, and the circle becomes a diagonal segment.

## Why the curve closes

Both coordinates must repeat together. For these positive integer frequencies the smallest shared period is

$$T=\frac{2\pi}{\gcd(a,b)}.$$

Compare 2 and 3 with 4 and 6. The second pair draws the same figure twice as quickly. The chart uses equal axis scales and samples a single period. Press **Trace** to follow the point or move the time slider by hand.

See [how the plot is drawn](/plotter/) or read the [fieldnote guide](/signals/).
