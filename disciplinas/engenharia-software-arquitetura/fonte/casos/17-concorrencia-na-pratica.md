title: Concorrência na prática: reservas, travas, versões e idempotência
desc: Como impedir que duas pessoas reservem o mesmo horário, que uma aprovação apague um cancelamento e que um reenvio cobre duas vezes, com programas que reproduzem cada defeito e cada correção.
icon: fa-user-lock
favicon: 🔐
topic: bd/17-concorrencia-na-pratica
disciplina: modelagem-dados-sql
nome_disciplina: Modelagem de Dados e SQL
---

## Visão geral {fa-eye}

A aula 15 apresentou as anomalias e os níveis de isolamento. Aqui eles viram decisões de projeto. O cenário é a **agenda de uma clínica fictícia** na manhã em que as vagas do mês são abertas: dezenas de pessoas tentam reservar ao mesmo tempo.

Três defeitos diferentes aparecem, e cada um pede uma ferramenta diferente:

| Defeito | O que acontece | Ferramenta |
|---|---|---|
| Reserva dupla | Dois pacientes confirmados na mesma sala e horário | Restrição única ou trava |
| Decisão atropelada | A aprovação apaga um cancelamento feito segundos antes | Número de versão |
| Efeito repetido | O celular reenvia o pedido e a cobrança sai duas vezes | Chave de idempotência |

> [!info] Sobre o cenário
> A clínica e os números são fictícios. Os programas usam SQLite e `threading` e foram executados para gerar as saídas. Os trechos em PostgreSQL aparecem como referência e não foram executados nesta página.

:::mapa

## 1. Reserva dupla: olhar não é reservar {fa-calendar-xmark}

O código ingênuo segue o raciocínio de uma pessoa: verifica se o horário está livre e, se estiver, grava. Entre o olhar e o gravar existe um intervalo, e outra pessoa cabe nele.

:::mermaid
sequenceDiagram
    participant A as Ana
    participant B as Beto
    participant BD as Banco
    A->>BD: o horário das 10h está livre?
    B->>BD: o horário das 10h está livre?
    BD-->>A: sim
    BD-->>B: sim
    A->>BD: grava a reserva
    B->>BD: grava a reserva
    Note over BD: duas reservas para as 10h
:::

:::run casos/concorrencia/01-reserva-dupla.py

As três versões recebem os mesmos dois pedidos. A primeira confirma os dois. As outras confirmam um e recusam o outro, por caminhos distintos:

- **Trava antes de olhar**: quem chega depois espera o primeiro terminar e só então verifica. No SQLite, `BEGIN IMMEDIATE` trava o banco inteiro para escrita. No PostgreSQL, a trava pode valer só para a sala.
- **Índice único**: ninguém espera nem verifica. O banco recusa a segunda gravação, e a aplicação traduz a recusa em "horário ocupado".

> [!tip] Comece pela restrição
> Se a regra cabe em `UNIQUE`, use `UNIQUE`. Ela vale para todos os caminhos de escrita, inclusive o script que alguém rodará à mão daqui a um ano.

### 1.1 Quando o UNIQUE não basta

Horários com início e fim livres podem se **sobrepor** sem serem iguais: 10h às 11h e 10h30 às 11h30. O PostgreSQL resolve isso com uma restrição de exclusão sobre intervalos:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE reserva ADD CONSTRAINT sem_sobreposicao
  EXCLUDE USING gist (sala_id WITH =, periodo WITH &&)
  WHERE (situacao IN ('PENDENTE', 'APROVADA'));
```

Regras que dependem de **contagem**, como "no máximo três reservas por mês", não cabem em nenhuma das duas. Para elas, use uma trava que cubra a verificação e a gravação:

```sql
BEGIN;
SELECT pg_advisory_xact_lock(:sala_id);   -- um por vez, só nesta sala
-- verifica conflito, cota e rodízio
-- grava
COMMIT;                                   -- a trava é liberada aqui
```

> [!warn] A verificação precisa estar dentro da trava
> Um erro frequente é proteger a gravação e deixar a cota do lado de fora. Oito pedidos simultâneos passam pela verificação antes de qualquer um gravar, e a cota de três vira oito.

:::quiz CP-17-01 | 2 | reserva dupla
P: A equipe acrescentou uma transação comum (READ COMMITTED) em volta de "verifica e depois grava". A reserva dupla está resolvida?
A) Sim, porque transações são executadas uma de cada vez.
*B) Não. Nesse nível as duas transações podem ler "livre" antes de qualquer confirmação; falta uma restrição ou uma trava.
C) Sim, desde que o banco use índices.
D) Não, porque o SQLite não tem transações.
X: A transação garante que o conjunto é gravado inteiro ou não é gravado. Ela não impede, por si só, que duas transações leiam o mesmo estado e decidam com base nele.
:::

## 2. Por que "SERIALIZABLE e tentar de novo" pode frustrar {fa-repeat}

O nível `SERIALIZABLE` evita a reserva dupla: o banco detecta o risco e aborta uma das transações com o erro `40001`. A aplicação deve tentar de novo. Berenson et al. (1995) descrevem as anomalias, e Ports e Grittner (2012) explicam como o PostgreSQL implementa essa detecção.

O problema aparece em rajadas. Se quarenta pessoas reservam **horários diferentes** da mesma sala, o banco pode enxergar conflito entre elas e abortar várias, mesmo sem disputa real. Com um limite de três tentativas, algumas esgotam a cota. Se a aplicação ainda traduz qualquer `40001` como "horário já reservado", pessoas são recusadas em **horários livres**.

Duas lições saem daí:

1. **Conflito técnico não é conflito de negócio.** Só a violação da restrição de sala e horário significa "ocupado". O `40001` significa "tente de novo".
2. **Sob disputa alta, uma fila curta vence a repetição.** A trava por sala faz cada pedido esperar milissegundos e ser atendido uma vez.

Kung e Robinson (1981) já apontavam essa fronteira: métodos otimistas valem quando o conflito é raro.

:::quiz CP-17-02 | 3 | tradução de erros
P: O banco devolveu o erro 40001 (falha de serialização). O que a aplicação deve fazer?
A) Responder "horário ocupado".
B) Ignorar o erro, porque os dados foram gravados.
*C) Repetir a transação inteira, um número limitado de vezes, e responder "tente novamente" se não conseguir.
D) Repetir só o último comando.
X: A transação foi desfeita, então precisa ser refeita desde a leitura. Nada indica que o horário esteja ocupado.
:::

## 3. A última gravação não pode vencer em silêncio {fa-code-compare}

O paciente cancela pelo celular enquanto o gestor aprova pelo computador. As duas telas leram "pendente". Sem proteção, vale quem gravar por último, e o outro nunca fica sabendo.

:::run casos/concorrencia/02-versao-otimista.py

O número de versão transforma o conflito em algo visível: zero linhas alteradas. A resposta HTTP adequada é `409 Conflict`, e a tela deve recarregar o registro antes de oferecer a ação de novo.

No PostgreSQL, a coluna de sistema `xmin` pode fazer o papel da versão sem mudar a tabela, e vários ORMs aceitam essa configuração. Uma coluna `versao` explícita tem a vantagem de funcionar em qualquer banco.

> [!warn] Cuidado com a cópia velha na memória
> Depois de um conflito, muitos ORMs devolvem o objeto que já estava na memória, e não o que está no banco. Antes de reler, descarte o contexto ou force a recarga. Caso contrário, a segunda tentativa decide com os mesmos dados antigos.

### Mais de uma trava: combine a ordem

Se uma operação trava a sala e depois a reserva, e outra faz o inverso, as duas podem esperar uma pela outra para sempre (*deadlock*). A solução é uma ordem única, escrita e seguida por todos: primeiro a sala, depois a reserva.

:::mermaid
flowchart LR
    A["Operação 1<br/>tem a sala, quer a reserva"] -->|espera| B["Operação 2<br/>tem a reserva, quer a sala"]
    B -->|espera| A
    C["Regra: sala antes da reserva"] --> D["Ninguém espera em círculo"]
:::

:::quiz CP-17-03 | 2 | versão otimista
P: Um UPDATE com `WHERE id = 1 AND versao = 4` alterou zero linhas. O registro 1 existe. O que isso significa?
A) O banco está fora do ar.
*B) Outra pessoa alterou o registro depois da leitura, e a decisão precisa ser revista com os dados atuais.
C) A coluna versao deve ser removida do WHERE.
D) O índice da tabela está incompleto.
X: Zero linhas é o sinal do conflito. Remover a versão do WHERE faria o conflito sumir da tela, mas não do mundo: a gravação alheia seria apagada.
:::

## 4. O reenvio que cobra duas vezes {fa-rotate}

O aplicativo envia a cobrança, o servidor grava e a resposta se perde no elevador. O aplicativo não sabe se funcionou e envia de novo. Repetir é o comportamento correto do cliente; reconhecer a repetição é responsabilidade do servidor.

:::run casos/concorrencia/03-idempotencia.py

Observe três decisões no programa:

- a **chave** nasce no cliente, uma por intenção do usuário, e se mantém nos reenvios;
- a chave e o efeito são gravados na **mesma transação**. Separados, uma queda entre os dois recria o problema;
- a mesma chave com **outro conteúdo** é recusada, porque indica um defeito em quem chamou.

Helland (2012) discute por que a repetição é inevitável em sistemas distribuídos. O artigo de engenharia da Stripe, nas referências, mostra o mesmo desenho em uma API de pagamentos.

:::quiz CP-17-04 | 2 | idempotência
P: Onde a chave de idempotência deve ser gerada?
A) No servidor, a cada requisição recebida.
*B) No cliente, uma vez por ação do usuário, e reutilizada em todos os reenvios daquela ação.
C) No banco, com AUTOINCREMENT.
D) No balanceador de carga.
X: Se o servidor gerasse a chave, cada reenvio pareceria um pedido novo. A chave precisa identificar a intenção, e só o cliente sabe que as duas requisições são a mesma.
:::

## 5. Como testar o que só falha às vezes {fa-vial}

Um teste que cria uma reserva e depois outra não encontra nada disso. Para provar a correção:

1. **Force o encontro.** Use uma barreira para que os dois participantes passem da leitura antes de qualquer gravação, como no primeiro programa.
2. **Use o banco de verdade.** Bancos em memória para testes costumam ignorar índices únicos, travas e isolamento. Eles aprovam o código com defeito.
3. **Confira o banco, não só a resposta.** O teste deve contar as reservas gravadas.
4. **Teste também o caso feliz sob carga.** Quarenta pedidos para quarenta horários diferentes devem gerar quarenta confirmações. Esse teste revela a recusa indevida da seção 2.

> [!warn] Antes de rodar, confirme em que banco você está
> `localhost:5432` pode ser um túnel aberto para o banco da empresa. Faça a suíte exigir uma variável própria de teste e checar um marcador que só o servidor descartável tem. Endereço local não prova que o banco é local.

## 6. Exercícios {fa-pen-ruler}

:::exercicio CP-17-E1 | 2 | escolha da ferramenta
Para cada regra, escolha entre restrição única, restrição de exclusão, trava, versão ou idempotência: (a) um CPF por clínica; (b) no máximo 30 pessoas por palestra; (c) dois médicos editando o mesmo laudo; (d) salas com períodos livres que não podem se sobrepor; (e) botão "pagar" tocado duas vezes.
:::gabarito
(a) `UNIQUE (clinica_id, cpf)`. (b) Trava na linha da palestra, pois a regra é uma contagem; outra opção é um `UPDATE palestra SET vagas = vagas - 1 WHERE id = ? AND vagas > 0`, que verifica e grava em um só comando. (c) Versão, com aviso de conflito. (d) Restrição de exclusão sobre intervalos. (e) Idempotência; desabilitar o botão melhora a experiência, mas não garante nada.
:::

:::exercicio CP-17-E2 | 3 | projeto
O empréstimo de equipamento tem uma regra: cada aparelho só pode ter um empréstimo aberto. Escreva a restrição no banco e descreva o que a API responde quando ela é violada.
:::gabarito
Um índice único **parcial** expressa a regra e permite guardar o histórico:

```sql
CREATE UNIQUE INDEX ux_emprestimo_aberto
ON emprestimo (aparelho_id) WHERE devolvido_em IS NULL;
```

A API captura a violação desse índice específico, pelo nome, e responde `409` com uma mensagem como "este aparelho já está emprestado". Outras violações não devem cair na mesma mensagem.
:::

## 7. No mercado de trabalho {fa-briefcase}

Venda de ingressos, reserva de assentos, estoque e pagamentos dependem dessas decisões. Em entrevistas de *system design*, "projete um sistema de reservas" é um enunciado clássico, e a parte difícil é explicar o que acontece com dois pedidos simultâneos.

**Para pesquisar:** *double booking*, *lost update*, *optimistic locking*, `SELECT ... FOR UPDATE SKIP LOCKED`, *advisory locks*, *write skew*, *Idempotency-Key*.

## Resumo da aula {fa-square-check}

- Verificar antes de gravar não garante nada; a regra precisa valer na gravação.
- Prefira restrições do banco; use trava quando a regra depende de contagem.
- Falha de serialização pede nova tentativa, e não uma mensagem de "ocupado".
- A versão torna visível a gravação atropelada.
- A chave de idempotência e o efeito são gravados na mesma transação.

## Referências {fa-book}

**Acadêmicas**

- BERENSON, H. et al. A critique of ANSI SQL isolation levels. In: *ACM SIGMOD*, 1995, p. 1–10.
- HELLAND, P. Idempotence is not a medical condition. *ACM Queue*, v. 10, n. 4, 2012.
- KUNG, H. T.; ROBINSON, J. T. On optimistic methods for concurrency control. *ACM Transactions on Database Systems*, v. 6, n. 2, p. 213–226, 1981.
- PORTS, D. R. K.; GRITTNER, K. Serializable snapshot isolation in PostgreSQL. *Proceedings of the VLDB Endowment*, v. 5, n. 12, p. 1850–1861, 2012.

**Prática e mercado**

- POSTGRESQL. *Explicit locking*. [postgresql.org/docs/current/explicit-locking.html](https://www.postgresql.org/docs/current/explicit-locking.html)
- POSTGRESQL. *Transaction isolation*. [postgresql.org/docs/current/transaction-iso.html](https://www.postgresql.org/docs/current/transaction-iso.html)
- POSTGRESQL. *Range types*. [postgresql.org/docs/current/rangetypes.html](https://www.postgresql.org/docs/current/rangetypes.html)
- STRIPE. *Designing robust and predictable APIs with idempotency*. [stripe.com/blog/idempotency](https://stripe.com/blog/idempotency)
