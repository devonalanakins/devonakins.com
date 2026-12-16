Start at zero on a clock with 12 positions. Move forward five places each time. After 10 comes 15, which lands on 3. The position records only the remainder.

:::demo

## Predict the return

Set the step to 4. The path visits 0, 4, 8 and then 0 again. Set it to 5 and the path reaches every position. The difference is whether the step and the clock size share a factor.

With $n$ positions and step $s$, the position after $k$ steps is $ks \bmod n$. A return to zero means $n$ divides $ks$. Cancel their common factor $g=\gcd(n,s)$ from $n$ and $s$. The remaining factors are coprime, so the smallest positive return time is

$$\frac{n}{\gcd(n,s)}.$$

## Try a prime

Choose 13 positions. Predict which steps visit every position before testing them. Any step from 1 to 12 works because none shares a factor greater than 1 with 13. A step of 13 is different. It leaves the point exactly where it started.

The same idea of repeating a simple change appears in [two oscillators, one curve](/waves/).
