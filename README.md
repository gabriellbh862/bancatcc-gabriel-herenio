# BancaTCC

> Projeto acadêmico de gestão de bancas de Trabalho de Conclusão de Curso.

**Autor** · Gabriel Borges Herênio (`gabriellbh862`)

## Objetivo

O BancaTCC simula o processo de defesa de um TCC, do cadastro do trabalho à divulgação do resultado.

**Cadastro do TCC → Revisão pelo orientador → Agendamento → Avaliação → Resultado**

## Perfis e funcionalidades

| Perfil | O que pode fazer |
| --- | --- |
| **Aluno** | Criar conta, cadastrar o TCC, registrar versões do PDF, solicitar banca e consultar o resultado. |
| **Professor** | Criar conta, aprovar ou rejeitar versões dos trabalhos que orienta e avaliar as bancas das quais participa. |
| **Coordenador** | Cadastrar cursos, alunos, professores, salas e períodos letivos. Confirmar, reagendar ou cancelar bancas. |

A banca é composta por um presidente e dois avaliadores. O suplente é opcional. O sistema verifica conflitos de horário na mesma sala e calcula a nota final com base na média dos membros titulares.

## Tecnologias utilizadas

- **Interface** · React, TypeScript e Bootstrap
- **Navegação** · React Router
- **API simulada** · JSON Server com dados no `db.json`
- **Ambiente de desenvolvimento** · Vite

## Como executar

1. Instale as dependências na pasta do projeto.

   ```bash
   npm install
   ```

2. Inicie a API em um terminal.

   ```bash
   npm run api
   ```

3. Inicie a interface em outro terminal e abra o endereço exibido pelo Vite.

   ```bash
   npm run dev
   ```

### Conta de demonstração

Entre como **coordenador** com o e-mail `helena@univ.edu.br` e a senha `123`.

Cadastre um curso em **Alunos → Cadastrar curso** antes de testar o autocadastro de aluno. Alunos e professores criam suas contas pelo link **Criar conta de aluno ou professor**, na tela de login.

> O login é simulado. O sistema guarda os metadados do PDF, como nome, tamanho e versão. O conteúdo do arquivo fica fora do banco.
