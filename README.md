# pyspark-cluster

Cluster PySpark local com Docker Compose (Spark 4.1) e DX de orquestração em TypeScript.

## Pré-requisitos

- Docker e Docker Compose
- Node.js 18+
- 8GB+ RAM (16GB recomendado)

## Setup

```bash
npm install
npm run build
npm run up
```

## Comandos

| Comando | Descrição |
|---------|-----------|
| `npm run build` | Build da imagem Docker |
| `npm run up` | Sobe master + workers + history |
| `npm run down` | Para o cluster |
| `npm run down -- -v` | Para e remove volumes |
| `npm run scale -- 3` | Escala workers |
| `npm run submit -- hello.py` | Submete um job |
| `npm run hello` | Smoke test |
| `npm run wordcount` | Exemplo word count |
| `npm run status` | Config + status dos containers |
| `npm run shell` | PySpark interativo |
| `npm run typecheck` | Typecheck do CLI TS |

## UIs

- **Master:** http://localhost:8080
- **History:** http://localhost:18080

## Estrutura

```
├── Dockerfile
├── docker-compose.yml
├── entrypoint.sh
├── conf/spark-defaults.conf
├── apps/                 # jobs PySpark
├── scripts/              # CLI TypeScript (orquestração)
│   ├── cluster.ts
│   └── lib/
├── data/                 # volumes de dados
└── package.json
```

Jobs ficam em Python (PySpark). TypeScript só orquestra o cluster no host.
