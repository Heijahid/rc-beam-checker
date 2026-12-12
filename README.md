# RC Beam Checker / আরসি বিম চেকার

Browser tool for a **singly reinforced rectangular RC beam** (strength design, SI units): check φMn, find required As, choose bars, and size shear stirrups.

**Live:** https://heijahid.github.io/rc-beam-checker/

## What it does
- Whitney stress block, β1 by f′c, strain-based φ (0.65–0.90), As,min = max(0.25√f′c/fy, 1.4/fy)·b·d
- Required As by solving φMn = Mu (handles φ reduction, As,min, "section too small")
- Bar options with a width/spacing check
- Shear: Vc = 0.17λ√f′c·b·d, φ = 0.75, minimum Av/s, maximum spacing, Vs limit

## Verification
`node tests/test.js`: hand calculation b=300, d=450, f′c=25, fy=420, As=1500 → a = 98.8 mm, φMn ≈ 227.1 kN·m; Vc = 114.75 kN; closed-form As equals the solver; error cases.

## Important limits
Formulas follow the ACI 318 strength-design format, which BNBC 2020 Part 6 builds on. The author has **not** checked them clause by clause against BNBC 2020, so confirm against the Code edition you are required to use. No doubly reinforced, T-beam, torsion, deflection or crack control checks. Educational use only.

## License
MIT
