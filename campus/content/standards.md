On August 13, 2024, the US National Institute of Standards and Technology released its first three finalized post-quantum cryptography standards.

## Two jobs

**Key establishment.** FIPS 203 specifies ML-KEM, a mechanism for establishing a shared secret. Applications can use that secret to derive keys for protecting messages.

**Digital signatures.** FIPS 204 and 205 specify ML-DSA and SLH-DSA. Signatures let a verifier check the origin and integrity of signed information.

## Why split them up?

Consider a software update. Someone reading it might need to confirm who signed it even when the entire file is public. Confidentiality and authenticity answer different questions.

[Read NIST’s announcement](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards) · [Explore the migration study note](/migration/)
