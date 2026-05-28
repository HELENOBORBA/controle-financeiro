# Strict Governed Runtime (PR7)

Este repositório executa dois pipelines:

- `.github/workflows/ci.yml`: CI público (install → lint → test → build).
- `.github/workflows/governed-ci.yml`: CI governado com etapa `notify`, que envia POST para `__GOVERNED_RUNTIME_CALLBACK__` com header `x-callback-token`.

## Contrato
- A build deve ser determinística.
- `lint` roda com `--max-warnings=0`.
- `test` roda em modo CI (`vitest run`).
- `build` deve produzir `dist/` via Vite.

## Segurança
- Não commitar segredos. Use `.env` local e `.env.example`.