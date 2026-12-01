# BancaTCC

Sistema web em React e TypeScript para cadastro de TCCs, envio versionado de PDF, solicitação e agendamento de bancas e registro de avaliações.

## Integrantes

- Gabriel Borges Herênio (`gabriellbh862`)

## Como executar

1. Instale as dependências:

```bash
npm install
```

2. Em um terminal, inicie a API simulada (JSON Server na porta 3001):

```bash
npm run api
```

3. Em outro terminal, inicie a aplicação React:

```bash
npm run dev
```

## Usuários de teste

Todos os usuários de teste utilizam a senha `123`:

| Perfil | E-mail | Senha |
|---|---|---|
| Aluno | `ana@univ.edu.br` | `123` |
| Aluno | `bruno@univ.edu.br` | `123` |
| Professor | `carlos@univ.edu.br` | `123` |
| Professor | `diana@univ.edu.br` | `123` |
| Professor | `eduardo@univ.edu.br` | `123` |
| Professor (externo) | `fernanda@outrauniv.edu.br` | `123` |
| Coordenador | `helena@univ.edu.br` | `123` |

## Requisitos implementados

- **RF01** — Login simulado com redirecionamento por perfil (`ALUNO`, `PROFESSOR`, `COORDENADOR`).
- **RF02** — CRUD completo de salas (com verificação de vínculo em bancas antes da exclusão).
- **RF03** — CRUD completo de períodos letivos (com validação de datas e vínculo em TCCs).
- **RF04** — CRUD completo de professores (incluindo titulação, membro externo e usuário associado).
- **RF05** — Cadastro e listagem de TCC pelo aluno.
- **RF06** — Envio de metadados do PDF do TCC.
- **RF07** — Validação do arquivo enviado (somente PDF de até 20 MB).
- **RF08** — Histórico de versões enviadas com status de cada versão.
- **RF09** — Aprovação e rejeição de PDF pelo orientador (liberando `PRE_BANCA` para `APTO_BANCA`).
- **RF10** — Solicitação de banca pelo aluno (composição de 4 membros e escolha de modalidade).
- **RF11** — Verificação de conflito de horários na mesma sala.
- **RF12** — Agenda de bancas do coordenador (filtro por status, confirmação, reagendamento e cancelamento).
- **RF13** — Registro de avaliação (nota de 0 a 10, parecer e exigência de correções).
- **RF14** — Cálculo automático da média dos membros titulares e definição do resultado final.

## Diferença em relação ao MER

No MER, `BANCA.sala_id` é nulo quando a banca é remota. No JSON Server 0.17.4, qualquer `DELETE` falha com erro 500 se existir uma chave estrangeira `null` no banco (o erro acontece em `getRemovable`, que chama `getById` com valor nulo).

Por isso, `salaId` é opcional no model `Banca` (`salaId?: number`) e as bancas remotas não possuem esse campo no `db.json`. Ao cadastrar ou atualizar uma banca remota, o campo deve ser omitido, nunca enviado como `null`.
