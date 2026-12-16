Imagine marking a floor by taking whole steps in two directions. Each direction has a length and an angle. Take any integer number of steps, forward or backward, and mark the landing point.

:::demo

## The pattern and the cell

The gold shape is one fundamental cell. Its sides are the blue and gold vectors $u=(3,1)$ and $v=(a,b)$. All the marked points have the form

$$p=mu+nv,\qquad m,n\in\mathbb{Z}.$$

The determinant counts signed area. A negative sign records orientation. For the area itself take the absolute value.

$$A=\left|\det\begin{pmatrix}3&a\\1&b\end{pmatrix}\right|=|3b-a|.$$

## Make the plane collapse

Set $a=3$ and $b=1$. The two vectors now point the same way. Every landing point lies on a line, the cell has area zero and the vectors no longer form a basis of the plane.

Now try $(a,b)=(0,2)$ and $(3,3)$. The second vector has changed by exactly one copy of $u$. The two drawings have different cells but the same set of points. Can you undo that change with an integer step?

This illustration explains geometry. Real lattice-based cryptography involves much higher dimensions and carefully specified computational problems. See [the research overview](/research/).
