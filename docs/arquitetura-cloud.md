Vamos estar trabalhando com AWS nesse projeto, seguindo a estratégia abaixo para os recursos na nuvem.

## Visão geral

```
                                      INTERNET
                                         │
                                         ▼
                                ┌─────────────────┐
                                │ Amazon CloudFront│
                                └────────┬────────┘
                                         │
                                         ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                              AWS VPC                                     │
│                         (10.0.0.0/16)                                    │
│                                                                          │
│                         ┌─────────────────┐                              │
│                         │ Internet Gateway│                              │
│                         └────────┬────────┘                              │
│                                  │                                       │
│  ┌──────────────────────── PUBLIC SUBNETS ─────────────────────────────┐ │
│  │  Route table: 0.0.0.0/0 → Internet Gateway                          │ │
│  │                                                                     │ │
│  │   AZ-a (10.0.0.0/24)              AZ-b (10.0.1.0/24)                │ │
│  │   ┌────────────────────┐          ┌────────────────────┐            │ │
│  │   │ NAT Gateway        │          │                    │            │ │
│  │   │ Application Load   │◄────────►│ Application Load   │            │ │
│  │   │ Balancer (ALB)     │          │ Balancer (ALB)     │            │ │
│  │   └─────────┬──────────┘          └─────────┬──────────┘            │ │
│  │             │                               │                       │ │
│  └─────────────┼───────────────────────────────┼───────────────────────┘ │
│                │                               │                         │
│                ▼                               ▼                         │
│  ┌──────────────────────── PRIVATE SUBNETS ────────────────────────────┐ │
│  │  Route table: 0.0.0.0/0 → NAT Gateway                               │ │
│  │                                                                     │ │
│  │   AZ-a (10.0.10.0/24)             AZ-b (10.0.11.0/24)               │ │
│  │   ┌────────────────────┐          ┌────────────────────┐            │ │
│  │   │ ECS / Fargate      │          │ ECS / Fargate      │            │ │
│  │   │ Next.js task       │          │ Next.js task       │            │ │
│  │   └─────────┬──────────┘          └─────────┬──────────┘            │ │
│  │             │                               │                       │ │
│  │             └───────────────┬───────────────┘                       │ │
│  │                             ▼                                       │ │
│  │                    ┌─────────────────┐                              │ │
│  │                    │   Amazon RDS    │                              │ │
│  │                    │ PostgreSQL      │                              │ │
│  │                    └────────┬────────┘                              │ │
│  │                             ▼                                       │ │
│  │                       Snapshots / Backup                            │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────┘

        ┌─────────────────────┐       ┌─────────────────────┐
        │   Secrets Manager   │       │  Systems Manager    │
        │                     │       │  Parameter Store    │
        └──────────┬──────────┘       └──────────┬──────────┘
                   │                             │
                   └──────────────┬──────────────┘
                                  ▼
                           Task Definition
                                  │
                                  ▼
                            Next.js Tasks


        Fargate Tasks
              │
              ├──────────────► CloudWatch Logs
              │
              └──────────────► Monitoring / Observability
```

## Rede (VPC)

A VPC é exclusiva deste projeto. O Application Load Balancer e o RDS exigem subnets em **pelo menos duas Availability Zones**. Por isso a rede não é uma subnet pública e uma privada: são **quatro subnets**, duas em cada AZ.

| Subnet | CIDR | AZ | Função |
|---|---|---|---|
| Public AZ-a | `10.0.0.0/24` | a | ALB, NAT Gateway |
| Public AZ-b | `10.0.1.0/24` | b | ALB |
| Private AZ-a | `10.0.10.0/24` | a | Fargate, RDS |
| Private AZ-b | `10.0.11.0/24` | b | Fargate, RDS |

### Subnets públicas

Recebem tráfego da internet. Precisam de:

- **Internet Gateway** associado à VPC
- **Route table** com `0.0.0.0/0` apontando para o Internet Gateway
- **ALB internet-facing**, distribuído nas duas subnets públicas (requisito da AWS para o load balancer subir)
- **NAT Gateway** na subnet pública da AZ-a, para as tasks privadas terem saída à internet

### Subnets privadas

Não têm IP público e não recebem tráfego direto da internet. O ALB encaminha o tráfego até o Fargate. Precisam de:

- **Route table** com `0.0.0.0/0` apontando para o NAT Gateway
- **ECS/Fargate (Next.js)** sem IP público
- **RDS** em um DB subnet group que cubra as duas AZs (requisito da AWS para o banco subir)

A subnet privada não é “sem internet”. Ela não aceita entrada da internet, mas as tasks precisam de saída para puxar imagem no ECR, ler Secrets Manager e Parameter Store, enviar logs ao CloudWatch e chamar APIs externas. Isso passa pelo NAT Gateway.

### Fluxo de tráfego

```
Internet → CloudFront → ALB (subnets públicas) → Fargate (subnets privadas) → RDS (subnets privadas)

Fargate (privada) → NAT Gateway (pública) → Internet Gateway → ECR / Secrets / APIs
```

## Demais recursos

Secrets Manager e Parameter Store ficam fora da VPC e são lidos na inicialização da task. Logs e observabilidade saem das tasks Fargate para o CloudWatch.

## CI/CD

A infraestrutura será descrita como código (CloudFormation). O fluxo de entrega da aplicação usa GitHub Actions:

```
GitHub / Bitbucket
        │
        ▼
   CI/CD Pipeline
        │
        ▼
   Docker Build
        │
        ▼
   Amazon ECR
        │
        ▼
ECS Task Definition
        │
        ▼
  Fargate Tasks
```
