A car’s average speed comes from a distance and a time interval. To estimate speed at an instant, shrink the interval. Here the position function is $f(x)=x^2$, and the interval has length $h$.

:::demo

## Find the slope

The blue secant connects the points at $x$ and $x+h$. Its slope is the vertical change divided by the horizontal change.

$$\frac{(x+h)^2-x^2}{h}=2x+h \quad (h\ne 0).$$

The gold tangent has slope $2x$. Reduce $h$ and watch the two lines approach each other. You can make the error as small as you like because it is exactly $h$ in this example.

## Why stop short of zero?

At $h=0$ the original fraction asks you to divide zero by zero. The simplified expression gives a way to take the limit *through nonzero values*.

$$f'(x)=\lim_{h\to 0}(2x+h)=2x.$$

Try $x=-1$ and $h=1$. The secant slopes down at $-1$. Reduce the interval to $0.1$ and its slope becomes $-1.9$. Which value does it approach?

Find more practice on [the mathematics shelf](/shelf/).
