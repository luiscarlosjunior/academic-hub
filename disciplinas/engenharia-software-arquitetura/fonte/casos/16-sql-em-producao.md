title: SQL em produção: paginação, busca, contagem, fuso e plano de execução
desc: Problemas de SQL que só aparecem com dados reais: linhas que somem na paginação, busca que esconde o resultado certo, contagem feita na aplicação e relatório com o dia errado, com exemplos executáveis e exercícios.
icon: fa-database
favicon: 🗄️
topic: bd/16-sql-em-producao
disciplina: modelagem-dados-sql
nome_disciplina: Modelagem de Dados e SQL
---

## Visão geral {fa-eye}

Uma consulta pode estar correta no exercício e errada em produção. Com dez linhas, quase tudo funciona. Com cem mil linhas, importações em lote e pessoas usando o sistema ao mesmo tempo, aparecem defeitos que não geram mensagem de erro: o relatório abre, mas falta gente nele.

Esta aula reúne cinco desses problemas. Todos os exemplos usam o mesmo cenário: uma **plataforma de agenda usada por várias clínicas**.

> [!info] Sobre o cenário
> A plataforma, os nomes e os números são fictícios. Os tipos de problema são recorrentes em sistemas reais. As saídas mostradas vêm da execução dos programas em SQLite.

Ao final, você deverá ser capaz de:

- escrever uma paginação que não perde nem repete linhas;
- fazer uma busca por código que tolera zeros à esquerda e mostra o resultado exato primeiro;
- decidir o que contar no banco e o que contar na aplicação;
- agrupar por dia no fuso de quem lê o relatório;
- ler o plano de execução antes de criar um índice.

:::mapa

## 1. A linha que some entre duas páginas {fa-file-lines}

### 1.1 O sintoma

Uma gestora exporta a lista de consultas do mês e percebe que faltam três pacientes. Na tela, eles aparecem se ela procurar pelo nome. O programa que exporta lê a lista página por página, com `LIMIT` e `OFFSET`, ordenando pela data de criação.

### 1.2 A causa

Seis consultas foram importadas em lote e têm **exatamente a mesma data**. `ORDER BY criado_em` não diz qual delas vem primeiro, então o banco pode escolher uma ordem em cada execução. A documentação do PostgreSQL avisa que, sem uma ordem única, páginas diferentes podem trazer subconjuntos inconsistentes. Basta o plano mudar entre uma página e outra.

:::run casos/sql/01-paginacao.py

Leia as quatro linhas da saída:

- **Ordem com empate**: as consultas 4 e 6 nunca foram lidas, e as 2 e 3 vieram duas vezes. O total de linhas é 9, então uma conferência só pela quantidade não acusa nada.
- **Desempate pelo id**: basta acrescentar uma coluna única ao final do `ORDER BY`.
- **Cursor sem desempate**: a paginação por cursor também falha. A condição `criado_em < ?` pula todas as linhas empatadas com a última.
- **Cursor com desempate**: a comparação usa o par `(criado_em, id)` e lê tudo uma vez.

> [!tip] Regra prática
> Toda consulta paginada termina a ordenação com uma coluna única. Vale para `ORDER BY nome`, `ORDER BY valor` e qualquer coluna que o usuário possa escolher na tela.

### 1.3 OFFSET ou cursor?

| Critério | OFFSET | Cursor (*keyset*) |
|---|---|---|
| Pular para a página 37 | Sim | Não, só próxima e anterior |
| Custo da página 1.000 | Lê e descarta todas as anteriores | Parecido com o da página 1, se houver índice |
| Linha nova durante a leitura | Empurra as demais e pode repetir | Não afeta o que já foi lido |
| Indicado para | Telas administrativas pequenas | Rolagem infinita, exportação, API pública |

Winand (2012) discute esse custo em *SQL Performance Explained* e mantém uma página dedicada ao problema do `OFFSET`.

> [!warn] O outro lado do mesmo defeito
> Uma tela que recebe apenas a primeira página e calcula totais, gráficos ou tendências sobre ela apresenta números errados sem avisar. Ou o total vem do banco, ou a tela informa que mostra só os 20 mais recentes.

:::quiz CP-16-01 | 2 | paginação
P: Uma listagem usa `ORDER BY criado_em DESC LIMIT 20 OFFSET 20`. Qual mudança garante que nenhuma linha se perca entre as páginas por causa de empates?
A) Aumentar o LIMIT para 100.
B) Criar um índice em criado_em.
*C) Acrescentar uma coluna única ao final da ordenação: `ORDER BY criado_em DESC, id DESC`.
D) Usar SELECT DISTINCT.
X: O problema é a ordem indefinida entre linhas empatadas. Um índice pode até mudar essa ordem, como a simulação mostrou. Só o desempate por coluna única define uma ordem total.
:::

## 2. A busca que não acha quem existe {fa-magnifying-glass}

A recepcionista digita `7` e não encontra a paciente do prontuário 7. No banco, o prontuário está gravado como `000007`, porque veio de uma importação antiga. O primeiro conserto costuma ser trocar a igualdade por "contém". Ele cria um defeito novo.

:::run casos/sql/02-busca-codigo.py

Na segunda tentativa a consulta trouxe dez linhas, e a pessoa certa não estava entre elas. Os prontuários 17, 27, 70 e outros também contêm "7", vêm antes na ordem alfabética, e o `LIMIT 10` cortou o resultado exato. A busca parece funcionar, pois devolve gente. Só devolve a gente errada.

Há três níveis de correção:

1. **Na consulta**: comparar sem os zeros e ordenar o resultado exato primeiro.
2. **Na gravação**: normalizar o código em um único lugar, para que `7` e `000007` virem o mesmo valor.
3. **No esquema**: impedir a volta do problema com uma restrição, como `CHECK (prontuario = ltrim(prontuario, '0'))`, ou com um índice único sobre a forma normalizada.

> [!warn] Corrigir só os dados não resolve
> Um `UPDATE` que remove os zeros funciona até a próxima importação. Enquanto o ponto de entrada aceitar as duas formas, o defeito volta.

:::quiz CP-16-02 | 2 | busca
P: Por que ordenar por "resultado exato primeiro" importa mais quando existe um LIMIT?
A) Porque o LIMIT só funciona com ORDER BY.
*B) Porque sem essa ordem o resultado exato pode ficar fora das linhas devolvidas, e a tela parece dizer que ele não existe.
C) Porque a ordenação torna a consulta mais rápida.
D) Porque o LIKE exige ordenação.
X: O corte acontece depois da ordenação. Se o critério for o nome, a linha mais relevante pode ser descartada antes de chegar à tela.
:::

## 3. Contar no banco, não na aplicação {fa-calculator}

O sininho da tela mostra quantos avisos não foram lidos, e cada navegador aberto pergunta isso a cada 30 segundos. A primeira versão buscava todos os avisos do usuário e contava em memória. O custo crescia com o **histórico** da pessoa, embora a resposta fosse sempre um número pequeno.

:::run casos/sql/03-indice-e-contagem.py

As duas primeiras linhas dão a mesma resposta: 200. A diferença está em 400 linhas trafegadas contra uma. O índice **parcial**, que guarda só os avisos não lidos, permite responder sem tocar na tabela.

As duas últimas mostram um erro comum: aplicar função sobre a coluna. `substr(criado_em, 1, 10) = '2030-01-05'` obriga a ler tudo (`SCAN`), enquanto a faixa equivalente usa o índice para ir direto ao trecho (`SEARCH`).

> [!tip] Antes de comprar cache
> Um cache esconde uma consulta ruim, mas não a corrige: quando ele expira, o custo volta. Primeiro reduza o que a consulta lê. Depois decida se o cache ainda compensa.

### Medir antes de otimizar

No PostgreSQL, a extensão `pg_stat_statements` acumula o tempo gasto por tipo de consulta. Uma pergunta útil é: **que fatia do tempo total esta consulta representa?** Se for 3%, deixá-la duas vezes mais rápida melhora o banco em 1,5%. É a lei de Amdahl (1967) aplicada ao banco.

```sql
SELECT round((100 * total_exec_time / sum(total_exec_time) OVER ())::numeric, 1) AS pct,
       calls,
       round(mean_exec_time::numeric, 2) AS media_ms,
       left(query, 60) AS consulta
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;
```

> [!info] Uma otimização pode piorar o caso comum
> Mover uma paginação para o banco reduz o trabalho de quem tem milhares de avisos, mas pode deixar mais lenta a consulta de quem tem setenta, que é a maioria. Meça o caso típico e o extremo. Se o típico piorar e o extremo quase não existir, a mudança não deve entrar.

:::quiz CP-16-03 | 2 | plano de execução
P: Qual filtro consegue usar um índice comum em `criado_em` para ler só o dia desejado?
A) `WHERE date(criado_em) = '2030-01-05'`
B) `WHERE substr(criado_em, 1, 10) = '2030-01-05'`
*C) `WHERE criado_em >= '2030-01-05' AND criado_em < '2030-01-06'`
D) `WHERE criado_em LIKE '%01-05%'`
X: O índice está ordenado pelo valor da coluna. Uma faixa sobre a própria coluna aproveita essa ordem. Uma função sobre a coluna produz outro valor, que o índice comum não conhece.
:::

## 4. O dia que começa às nove da noite {fa-clock}

É comum gravar horários em UTC, e é uma boa prática. O erro aparece na **leitura**. Às 21h de São Paulo já é meia-noite em UTC, e um agrupamento por dia joga o atendimento da noite para o dia seguinte.

:::run casos/sql/04-fuso.py

O total é o mesmo, cinco atendimentos, mas a distribuição muda de 2 e 3 para 4 e 1. Ninguém percebe olhando a soma.

- **Em dados enviados ao navegador**: mande o instante em UTC com o sufixo `Z` e deixe o navegador converter.
- **Em texto montado no servidor** (e-mail, PDF, planilha): converta explicitamente para o fuso do cliente. É o caminho mais esquecido, porque não passa pelo navegador.
- **Em agrupamento por dia**: converta antes de agrupar. No PostgreSQL, `date_trunc('day', inicio AT TIME ZONE 'America/Sao_Paulo')`.

O exemplo usa `-3 hours` por simplicidade. Em código real, use o **nome** do fuso: o deslocamento de uma região pode mudar por lei, e a base de fusos registra essas mudanças.

:::quiz CP-16-04 | 2 | fuso horário
P: Um e-mail de confirmação mostra a consulta das 7h como se fosse às 10h. A tela mostra 7h. Qual é a causa mais provável?
A) O banco gravou o horário errado.
*B) O texto do e-mail foi montado no servidor com o valor em UTC, sem converter para o fuso local.
C) O navegador do paciente está com o relógio adiantado.
D) O índice da coluna está corrompido.
X: Se a tela está certa, o dado está certo. A tela converte no navegador. O e-mail é formatado no servidor e precisa de conversão explícita.
:::

## 5. Roteiro de investigação {fa-route}

Use esta sequência quando alguém disser que "o relatório está errado":

:::passos
SELECT ...
FROM consulta c
LEFT JOIN paciente p ON p.id = c.paciente_id
WHERE c.clinica_id = 100
  AND c.inicio >= '2030-05-01'
GROUP BY ...
ORDER BY c.criado_em DESC
LIMIT 20;
===
0 | O número esperado | Combine com o usuário um caso concreto: qual linha falta? Um exemplo vale mais que "está errado".
2 | A junção multiplica ou descarta? | Conte as linhas antes e depois de cada JOIN. Um LEFT JOIN de um para muitos repete a linha principal e infla as somas.
3 | O escopo está certo? | Confirme o cliente (clínica) e as linhas excluídas logicamente.
4 | A borda da data | Verifique o fuso e se o limite inclui ou exclui o último dia.
5 | O agrupamento | Confira se o dia foi calculado no fuso de quem lê.
6 | A ordem é total? | Sem coluna única no final, a paginação não é confiável.
7 | A tela mostra tudo? | Veja se alguém soma apenas a primeira página.
:::

## 6. Exercícios {fa-pen-ruler}

:::exercicio CP-16-E1 | 2 | paginação
Uma API devolve pedidos com `ORDER BY valor DESC LIMIT 50 OFFSET :n`. Muitos pedidos têm o mesmo valor. Reescreva a consulta com cursor e diga qual índice ela precisa.
:::gabarito
A ordenação precisa de desempate, e o cursor deve comparar as duas colunas juntas:

```sql
SELECT id, valor FROM pedido
WHERE (valor, id) < (:ultimo_valor, :ultimo_id)
ORDER BY valor DESC, id DESC
LIMIT 50;
```

O índice é `(valor, id)`. O banco pode percorrê-lo de trás para a frente. Uma resposta incompleta usa apenas `valor < :ultimo_valor`, que pula os pedidos empatados.
:::

:::exercicio CP-16-E2 | 3 | diagnóstico
Um painel mostra "tempo médio de espera: 9 dias". A equipe acha o número absurdo, porque quase todos esperam um ou dois. Que duas hipóteses você verificaria primeiro, e com quais consultas?
:::gabarito
Primeira hipótese: poucos valores extremos puxam a média. Compare a média com a mediana, usando `percentile_cont(0.5) WITHIN GROUP (ORDER BY espera)` no PostgreSQL, e liste os dez maiores. Um registro esquecido em aberto por meses explica o efeito. Segunda hipótese: uma junção um para muitos repete linhas. Compare `count(*)` com `count(DISTINCT c.id)`. Se forem diferentes, a média está ponderada por repetições. Uma boa resposta não apaga os extremos sem entender por que existem.
:::

## 7. No mercado de trabalho {fa-briefcase}

APIs públicas de grande volume costumam oferecer paginação por cursor, pelos motivos da seção 1. Em entrevistas para vagas de dados e back-end, é comum pedir a leitura de um plano de execução e a correção de uma consulta lenta. O diferencial está em explicar **como você soube** onde estava o custo.

**Para pesquisar:** *keyset pagination*, *partial index*, *covering index*, *sargable query*, `EXPLAIN (ANALYZE, BUFFERS)`, `pg_stat_statements`, IANA *time zone database*.

## Resumo da aula {fa-square-check}

- Paginação exige ordem total: termine o `ORDER BY` com uma coluna única.
- Com `LIMIT`, a relevância precisa entrar na ordenação, ou o resultado exato some.
- Conte e filtre no banco; não traga linhas para contar.
- Não aplique função sobre a coluna filtrada quando uma faixa resolve.
- Grave em UTC, agrupe e escreva textos no fuso de quem lê.

## Referências {fa-book}

**Acadêmicas e livros**

- AMDAHL, G. M. Validity of the single processor approach to achieving large scale computing capabilities. In: *AFIPS Spring Joint Computer Conference*, 1967, p. 483–485.
- KLEPPMANN, M. *Designing Data-Intensive Applications*. Sebastopol: O'Reilly, 2017.
- WINAND, M. *SQL Performance Explained*. Viena: Markus Winand, 2012.

**Prática e mercado**

- POSTGRESQL. *LIMIT and OFFSET*. [postgresql.org/docs/current/queries-limit.html](https://www.postgresql.org/docs/current/queries-limit.html)
- POSTGRESQL. *Partial indexes*. [postgresql.org/docs/current/indexes-partial.html](https://www.postgresql.org/docs/current/indexes-partial.html)
- POSTGRESQL. *pg_stat_statements*. [postgresql.org/docs/current/pgstatstatements.html](https://www.postgresql.org/docs/current/pgstatstatements.html)
- WINAND, M. *We need tool support for keyset pagination*. [use-the-index-luke.com/no-offset](https://use-the-index-luke.com/no-offset)
