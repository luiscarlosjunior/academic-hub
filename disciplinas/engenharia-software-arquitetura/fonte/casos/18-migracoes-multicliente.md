title: Banco em evolução: migrações sem parada e dados de vários clientes
desc: Como mudar o esquema com o sistema no ar, conferir a ordem entre banco e aplicação e impedir que um cliente veja dados de outro, com simulações executáveis, checklist e exercícios.
icon: fa-code-branch
favicon: 🧬
topic: bd/18-migracoes-multicliente
disciplina: modelagem-dados-sql
nome_disciplina: Modelagem de Dados e SQL
---

## Visão geral {fa-eye}

O modelo de dados de um sistema em uso nunca fica pronto. Colunas mudam de nome, tabelas se dividem e novos clientes chegam. Esta aula trata de dois riscos dessa fase: **quebrar o sistema ao mudar o esquema** e **misturar dados de clientes** que dividem o mesmo banco.

O cenário continua sendo uma plataforma fictícia de agenda, usada por várias clínicas.

:::mapa

## 1. A migração que derruba o sistema {fa-triangle-exclamation}

### 1.1 O incidente

Uma versão nova da aplicação espera uma coluna que ainda não existe no banco. Ao subir, ela confere o esquema e se recusa a iniciar. O gerenciador de contêineres reinicia o processo, que falha de novo, e assim por diante. Do lado de fora, os alarmes mostram apenas **CPU a 100%**, e a primeira suspeita recai sobre excesso de usuários.

A aplicação fez certo ao parar: seguir com o esquema errado produziria erros espalhados. O defeito está no processo, que publicou o código antes do banco.

### 1.2 Expandir e contrair

Durante uma publicação, a versão antiga e a nova do código convivem por alguns minutos. O esquema precisa servir às duas. O padrão *Parallel Change*, descrito por Sato no site de Martin Fowler, divide a mudança em três etapas:

:::mermaid
flowchart LR
    E["1. Expandir<br/>coluna nova, opcional"] --> M["2. Migrar<br/>código grava nas duas<br/>e copia o passado"]
    M --> C["3. Contrair<br/>remove a antiga"]
    M -.->|problema? volte o código| E
:::

:::run casos/migracoes/01-expandir-contrair.py

Na renomeação direta, não existe momento em que as versões 1 e 3 funcionem juntas. No outro caminho, as três versões funcionam durante toda a transição, e voltar atrás é simples até a etapa 3.

> [!info] Por que a versão 2 grava nas duas colunas
> Enquanto a versão 1 ainda roda, ela só enxerga a coluna antiga. Se a versão 2 gravasse apenas na nova, a versão 1 leria dados desatualizados. A cópia do passado roda **depois** que a versão 2 está em todos os servidores; senão, a versão 1 continua criando linhas sem a coluna nova.

:::quiz CP-18-01 | 2 | expandir e contrair
P: Qual é a ordem segura para publicar uma coluna nova usada pela próxima versão do código?
A) Publicar o código e depois criar a coluna.
*B) Criar a coluna de forma compatível com o código atual e só então publicar o código que a usa.
C) Fazer as duas coisas no mesmo instante.
D) Parar o sistema, porque não há ordem segura.
X: A coluna opcional não incomoda o código antigo. O inverso falha: o código novo procura algo que ainda não existe.
:::

### 1.3 Operações que travam a tabela

Algumas mudanças são instantâneas e outras seguram uma trava enquanto percorrem a tabela inteira. No PostgreSQL:

| Mudança | Risco | Alternativa |
|---|---|---|
| Criar índice comum | Bloqueia gravações até terminar | `CREATE INDEX CONCURRENTLY` |
| Tornar coluna obrigatória | Percorre a tabela sob trava forte | `CHECK ... NOT VALID`, validar e depois `SET NOT NULL` |
| Atualizar milhões de linhas | Transação longa e muito espaço temporário | Lotes pequenos, com pausa |
| Trocar o tipo da coluna | Pode reescrever a tabela | Expandir e contrair |

Defina `lock_timeout` na sessão da migração. É melhor a migração desistir em cinco segundos do que formar uma fila de requisições atrás dela.

> [!warn] Migração manual também precisa de registro
> Scripts executados à mão devem ser repetíveis sem dano (`IF NOT EXISTS`), ter autor e data registrados e nunca engolir erros. Um `try/except` que só escreve um aviso faz a tabela não existir e o sistema subir assim mesmo. A aula 14 de Engenharia de Software reproduz esse caso.

## 2. Vários clientes no mesmo banco {fa-building-user}

### 2.1 Três modelos de separação

| Modelo | Isolamento | Custo por cliente | Mudança de esquema |
|---|---|---|---|
| Um banco por cliente | Forte | Alto | Repetida em cada banco |
| Um esquema por cliente | Médio | Médio | Repetida em cada esquema |
| Tabelas compartilhadas com coluna do cliente | Depende do código e das restrições | Baixo | Uma vez |

Chong, Carraro e Wolter (2006) sistematizaram essas opções. Muitos produtos começam no terceiro modelo pelo custo. A partir daí, **um filtro esquecido vira vazamento de dados**.

### 2.2 O filtro esquecido

A rota `/pacientes/2` busca pelo id e devolve o registro. O teste passa, porque o teste só tem uma clínica. Com duas, qualquer usuário autenticado lê pacientes alheios trocando o número na URL. A OWASP lista essa falha em primeiro lugar entre os riscos de APIs, com o nome *Broken Object Level Authorization*.

:::run casos/migracoes/02-isolamento-cliente.py

A chave estrangeira simples aceita uma consulta da clínica 100 apontando para um paciente da clínica 200: os dois existem, e o banco não sabe que não deveriam se encontrar. A chave **composta** ensina essa regra ao banco.

Na leitura, a resposta para um registro de outro cliente deve ser `404`, e não `403`. O `403` confirma que aquele número existe.

> [!warn] O cliente vem do token, nunca do corpo da requisição
> Se a API aceitar `clinica_id` enviado pela tela, basta alterá-lo. O valor confiável é o que o servidor colocou no token ao autenticar.

### 2.3 Camadas de defesa

:::mermaid
flowchart TB
    R["Requisição"] --> T["Token define a clínica"]
    T --> F["Filtro automático no ORM"]
    F --> Q["WHERE explícito nas consultas sensíveis"]
    Q --> B["Banco: FK composta ou Row Level Security"]
    B --> D["Dados da clínica"]
:::

Nenhuma camada basta sozinha. O filtro automático não vale para SQL escrito à mão, tarefas noturnas costumam rodar sem usuário, e o *Row Level Security* precisa que a aplicação não se conecte como dona das tabelas. Três cuidados completam o desenho:

- **Exceções declaradas.** Consultas que cruzam clientes, como um comparativo anônimo, devem desligar o filtro de forma explícita e registrar o motivo.
- **Chaves de cache com o cliente.** `config:100` e `config:200`. Uma chave sem o cliente entrega a configuração de um ao outro.
- **Links públicos.** Um link com token enviado por e-mail deve usar o cliente do próprio token do link, e não o da sessão aberta no navegador. Quem está logado em outra clínica receberia "não encontrado".

:::quiz CP-18-02 | 2 | isolamento
P: Um teste automatizado de isolamento entre clientes precisa, no mínimo, de quê?
A) Um cliente com muitos registros.
*B) Dois clientes com dados, e uma tentativa de ler, alterar e excluir com o usuário de um os registros do outro.
C) Um banco em memória sem restrições.
D) Um usuário administrador.
X: Com um cliente só, um filtro ausente não muda o resultado. O defeito só aparece quando existe algo alheio para vazar.
:::

### 2.4 O filtro automático e o desempenho

Um filtro genérico costuma gerar uma condição como `(:cliente IS NULL OR clinica_id = :cliente)`. Quando o banco reaproveita um plano genérico, ele pode não usar o índice, porque a condição também precisa servir ao caso nulo. Mantenha o `WHERE clinica_id = ?` explícito nas consultas quentes e confira o plano com volume realista.

Pelo mesmo motivo, os índices de tabelas compartilhadas costumam começar pela coluna do cliente: `(clinica_id, inicio)`.

## 3. Importar dados de um cliente novo {fa-file-import}

A implantação costuma começar com planilhas. Problemas frequentes e a defesa de cada um:

| Problema na planilha | Defesa |
|---|---|
| Código com zeros à esquerda que o editor removeu | Ler como texto e normalizar em um só lugar |
| Mesmo número em prédios ou alas diferentes | Identificar pelo par (ala, número), nunca só pelo número |
| Mesma pessoa com nomes grafados de dois jeitos | Relatório de prováveis repetições para decisão humana |
| Falha na linha 812 de 900 | Transação única ou importação que pode ser repetida |
| E-mails de teste misturados aos reais | Bloquear domínios reservados, como `example.com` |

> [!tip] Ensaio geral
> Carregue primeiro em uma base descartável e gere um relatório: linhas lidas, aceitas, recusadas e o motivo. O cliente aprova o relatório, e a mesma carga roda em produção.

## 4. Checklist de publicação {fa-list-check}

1. A migração é compatível com o código que está no ar agora?
2. Há cópia de segurança recente, e alguém já testou a restauração?
3. Quanto tempo ela leva em uma cópia com volume parecido?
4. Existe `lock_timeout`?
5. A ordem está escrita: banco, back-end e front-end?
6. Qual é o plano de volta, e até qual etapa ele funciona?
7. Que consulta prova que deu certo?

## 5. Exercícios {fa-pen-ruler}

:::exercicio CP-18-E1 | 2 | expandir e contrair
A coluna `nome_completo` deve virar `nome` e `sobrenome`. Descreva as etapas e diga o que pode dar errado na cópia dos dados antigos.
:::gabarito
Expandir: criar `nome` e `sobrenome` opcionais. Publicar o código que grava nas três colunas. Copiar o passado em lotes. Publicar o código que lê só das novas. Contrair: remover `nome_completo`. Na cópia, separar no primeiro espaço erra nomes compostos ("Ana Clara Souza"), e há pessoas com um nome só. Guarde a coluna antiga até a conferência terminar e gere uma lista de casos duvidosos.
:::

:::exercicio CP-18-E2 | 3 | isolamento
Um relatório noturno roda sem usuário autenticado e envia um resumo por e-mail a cada clínica. Que risco existe se o filtro automático considerar "sem cliente" como "sem restrição"? Proponha um desenho.
:::gabarito
Sem cliente definido, uma consulta esquecida lê todas as clínicas, e o resumo de uma pode conter dados das outras. O desenho seguro percorre a lista de clínicas e, para cada uma, abre um escopo com o cliente definido, de modo que o mesmo filtro da web se aplique. Falha em uma clínica não deve impedir as demais. O teste cria duas clínicas e confere que nenhum e-mail cita dados da outra. Uma alternativa mais rígida é tratar "sem cliente" como erro e exigir declaração explícita para acesso global.
:::

## 6. No mercado de trabalho {fa-briefcase}

Produtos vendidos por assinatura (SaaS) usam alguma forma de banco compartilhado, e a pergunta "como vocês isolam os clientes?" aparece em auditorias e contratos. O *SaaS Lens* do AWS Well-Architected dedica seções ao isolamento. Ferramentas como Flyway, Liquibase, Alembic e EF Core Migrations versionam o esquema, mas nenhuma decide a ordem segura por você.

**Para pesquisar:** *expand and contract*, *zero-downtime migration*, *noisy neighbor*, *Row Level Security*, BOLA/IDOR, `lock_timeout`.

## Resumo da aula {fa-square-check}

- Durante a publicação, duas versões do código convivem; o esquema precisa servir a ambas.
- Expandir, migrar e contrair troca uma mudança arriscada por três reversíveis.
- Em banco compartilhado, a regra de isolamento deve existir no código **e** no banco.
- Testes de isolamento exigem pelo menos dois clientes.
- Importação boa produz um relatório antes de produzir dados.

## Referências {fa-book}

**Livros e artigos**

- AMBLER, S. W.; SADALAGE, P. J. *Refactoring Databases: Evolutionary Database Design*. Boston: Addison-Wesley, 2006.
- CHONG, F.; CARRARO, G.; WOLTER, R. *Multi-tenant data architecture*. Microsoft MSDN, 2006.
- KLEPPMANN, M. *Designing Data-Intensive Applications*. Sebastopol: O'Reilly, 2017. (Capítulo 4, evolução de esquemas.)

**Prática e mercado**

- AWS. *SaaS Lens, Well-Architected Framework*. [docs.aws.amazon.com](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/saas-lens.html)
- OWASP. *API1:2023 Broken Object Level Authorization*. [owasp.org](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)
- POSTGRESQL. *Row security policies*. [postgresql.org/docs/current/ddl-rowsecurity.html](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- SATO, D. *Parallel Change*. [martinfowler.com/bliki/ParallelChange.html](https://martinfowler.com/bliki/ParallelChange.html)
