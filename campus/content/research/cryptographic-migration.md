**Devon Alan Akins · December 6, 2026**

## Start with what the system protects

Someone who records an encrypted connection today could keep the ciphertext and revisit it if the key-establishment scheme later becomes practical to break. For information that must stay confidential for decades, the retention horizon is part of migration planning. Stored information protected by a symmetric key has a different exposure. For example, risk can reappear if a quantum-vulnerable public-key scheme wraps that key.

## Separate the primitives

A sufficiently capable fault-tolerant quantum computer could use Shor’s algorithms against the factoring or discrete-logarithm assumptions underlying common RSA and elliptic-curve schemes. Physical resource estimates depend on hardware, error correction and operating assumptions. Symmetric encryption has a different security analysis.

NIST’s ML-KEM establishes shared secrets. ML-DSA and SLH-DSA are digital signature standards. Signatures help check origin and integrity, while applications normally use symmetric algorithms to encrypt bulk data. These roles belong in separate inventories before migration.

## What I want to reproduce

My starting point is to map which algorithms appear in a synthetic record system, identify dependencies such as certificates and key wrapping, and document a repeatable test of existing implementations. The lattice drawing illustrates geometry. It gives no evidence about the security of a real scheme.

[Explore the lattice model](/lattice/)

## References

- [NIST IR 8547 · Transition to Post-Quantum Cryptography Standards](https://csrc.nist.gov/pubs/ir/8547/final)
- [FIPS 203 · ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [FIPS 204 · ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [FIPS 205 · SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
- [Peter Shor · Quantum computation for factoring and discrete logarithms](https://arxiv.org/abs/quant-ph/9508027)
- [Gidney and Ekerå · An example of conditional quantum resource estimation](https://doi.org/10.22331/q-2021-04-15-433)

[Reading guide](/migration/) · [Research overview](/research/)
