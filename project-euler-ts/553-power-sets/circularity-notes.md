New algorithm (on a test case that fails due to infinite recursion):

```
Computing for n=2 with 2 components
Term in the sum (first elt = 1): computing for n=2 with 2 components, containing 1
Term in the sum (component has size 2): computing full connected graphs for n=2
Computing all before subtracting non-full: computing for n=2 with 1 component
Subtracting non-connected: computing for n=2 with 2 components
...repeat (infinite recursion)
```

Old algorithm (on the same test case):
```
Computing for n=2 with 2 components and components of size >= 1
Term in the sum (minimum not attained): n=2, 2 components, with 2 component of size 2
```

Fixed one bug (above is now invalid).

```
Computing for n=2 with 2 components
Term in the sum (smallest elt = 1)
```