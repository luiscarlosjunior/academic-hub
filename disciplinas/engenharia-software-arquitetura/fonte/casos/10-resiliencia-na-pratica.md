title: Resiliência na prática: quedas, filas, limites, cache e modo offline
desc: O que acontece quando uma parte do sistema para: tempo limite, fila limitada, limite de tentativas atrás de CDN, cache por cliente e operação sem internet, com simulações executáveis e exercícios.
icon: fa-shield-heart
favicon: 🛟
topic: arq/10-resiliencia-na-pratica
disciplina: arquitetura-sistemas
nome_disciplina: Arquitetura de Sistemas e System Design
---

## Visão geral {fa-eye}

Um sistema resiliente falha em partes, e não de uma vez. Esta aula percorre cinco situações da plataforma fictícia de clínicas apresentada na aula 9. Em cada uma, uma proteção bem-intencionada também pode causar um problema novo.

Waldo et al. (1994) já alertavam que uma chamada remota não é uma chamada local lenta: ela pode falhar pela metade, e quem chamou não sabe o que aconteceu.

> [!info] Sobre os números
> Os programas são simulações pequenas, com premissas visíveis no código. Eles mostram o mecanismo, e não a medição de um sistema real.

:::mapa

## 1. A dependência que para {fa-hourglass-half}

O serviço de e-mail fica dez minutos fora. Marcar consulta não depende de e-mail, mas o sistema inteiro para. O envio estava **dentro** da requisição, e o cliente HTTP esperava até cem segundos.

:::run casos/resiliencia/02-fila-limitada.py

São três decisões, e cada uma tem um preço:

| Decisão | O que resolve | O que você aceita |
|---|---|---|
| Tempo limite curto | Libera a requisição | Desistir de envios que dariam certo |
| Fila fora da requisição | O usuário não espera | O aviso pode atrasar |
| Limite na fila | A memória não estoura | Escolher o que recusar quando encher |

> [!warn] Fila em memória some na publicação
> Uma fila dentro do processo resolve a espera, mas perde o conteúdo a cada reinício. Para o que não pode se perder, grave a tarefa no banco na mesma transação ou use um serviço de filas. E conte as recusas: descartar em silêncio é outra forma de perder dados.

:::quiz CP-10-01 | 2 | filas
P: Por que uma fila sem limite pode derrubar o sistema que ela deveria proteger?
A) Porque filas são lentas.
*B) Porque, com o consumidor parado, ela cresce até esgotar a memória do processo, e tudo o que roda nele cai junto.
C) Porque a ordem das mensagens se perde.
D) Porque o produtor precisa esperar.
X: O limite transforma uma queda total em uma recusa parcial e visível. Dá para alertar, tentar depois ou avisar o usuário.
:::

## 2. Limite de tentativas atrás de uma CDN {fa-user-shield}

Para conter ataques de senha, a API limita tentativas por endereço IP. Na segunda-feira, uma clínica inteira recebe "muitas tentativas" sem ninguém ter errado a senha.

A causa: com uma CDN na frente, quem se conecta ao servidor é a CDN. Todos dividem o mesmo contador. O endereço original vem no cabeçalho `X-Forwarded-For`, que é uma lista, e **qual posição ler** é uma decisão de segurança.

:::run casos/resiliencia/01-limite-por-ip.py

- **IP da conexão**: barra pessoas legítimas, porque todas parecem ser a CDN.
- **Primeiro da lista**: o começo é escrito por quem envia. O atacante inventa um valor por tentativa e nunca é barrado.
- **Último da lista**: é o trecho acrescentado pelo intermediário em que você confia. Com **um** intermediário, é a escolha correta.

> [!warn] A resposta certa muda com a topologia
> Se amanhã um balanceador entrar entre a CDN e a API, o último valor passa a ser o da CDN, e o defeito volta sem nenhuma mudança no código. Configure explicitamente quantos intermediários são confiáveis e bloqueie o acesso direto ao servidor. Sem esse bloqueio, basta contornar a CDN para forjar o cabeçalho.

Duas observações completam o desenho. Muitas pessoas podem sair pelo **mesmo** IP, como em uma clínica ou universidade; por isso o limite por IP deve ser folgado, e o limite por **conta**, rígido. E um contador na memória vale por máquina: com quatro máquinas, cinco tentativas viram vinte.

:::quiz CP-10-02 | 3 | X-Forwarded-For
P: O teste automatizado do limite por IP passava, mas o defeito continuou em produção. Qual é a explicação mais provável?
A) O teste usava outra linguagem.
*B) O teste simulava uma topologia, como um proxy local com IP privado, diferente da real, em que o intermediário é uma CDN com IP público.
C) Testes não funcionam para segurança.
D) O limite era alto demais.
X: Um arquivo de configuração sem uso no repositório pode induzir a essa premissa. Confirme a topologia pelo que está publicado.
:::

## 3. Cache: rápido, e às vezes errado {fa-bolt}

O cache troca frescor por velocidade. Antes de escolher a ferramenta, responda a quatro perguntas:

1. **Quem compartilha este valor?** Se depende do cliente, o cliente entra na chave.
2. **Quanto tempo pode ficar velho?** Permissão revogada tolera segundos; nome da clínica, horas.
3. **Quem o invalida?** Toda gravação que muda o dado precisa apagar a chave. Se duas telas alteram o mesmo registro, as duas invalidam.
4. **O que acontece quando ele some?** Se mil requisições recalculam juntas, há uma avalanche. Deixe uma recalcular e as outras esperarem, ou varie os prazos.

:::passos
chave = f"config:{clinica_id}"
valor = cache.get(chave)
if valor is None:
    valor = banco.le_config(clinica_id)
    cache.set(chave, valor, ttl=90)
return valor
===
0 | A chave | Sem `clinica_id`, a configuração da primeira clínica seria servida a todas. É um vazamento de dados, e não um detalhe de desempenho.
1 | A leitura | Um acerto evita a ida ao banco. Meça a taxa de acerto: abaixo de certo ponto, o cache só acrescenta complexidade.
2 | A falta | Na falta simultânea de muitas requisições, proteja o recálculo.
4 | O prazo | O TTL é a rede de segurança para a invalidação esquecida.
5 | O valor devolvido | Em memória, o objeto é compartilhado. Se alguém o modificar, altera o cache de todos. Devolva cópia ou objeto imutável.
:::

Para telas que perguntam "mudou algo?" a cada poucos segundos, `ETag` ajuda: o servidor responde `304` sem corpo quando nada mudou. A economia é de **tráfego**. O servidor ainda precisa calcular a etiqueta, então a consulta ao banco pode continuar igual.

:::quiz CP-10-03 | 2 | cache
P: Com uma única máquina e poucos dados, qual é o argumento mais fraco para adotar um cache distribuído?
A) Uma segunda máquina entrará no mês que vem.
*B) "É mais rápido que o cache em memória."
C) O cache precisa sobreviver a reinícios.
D) O limite de tentativas precisará ser compartilhado.
X: O cache em memória não atravessa a rede e costuma ser mais rápido. O distribuído se justifica por compartilhamento e sobrevivência.
:::

## 4. Quando a internet cai na recepção {fa-wifi}

A recepção precisa registrar chegadas mesmo sem rede. A ideia parece simples: guardar as ações no aparelho e reenviar. Os detalhes decidem se ela é segura.

:::run casos/resiliencia/03-fila-offline.py

- **Ingênua**: a CDN respondeu `200` com a página de erro do aplicativo. A fila entendeu "enviado" e apagou a ação. Nada foi gravado, e ninguém ficou sabendo.
- **Confere o tipo**: não se engana com o HTML, mas repete um envio que já havia funcionado e grava duas vezes.
- **Confere e usa chave**: uma ação, um efeito.

### 4.1 Nem tudo pode ir para a fila

| Ação | Pode aguardar offline? | Motivo |
|---|---|---|
| Registrar chegada | Sim | É um fato que já aconteceu; guarde o horário real |
| Marcar horário | Não | Depende de disponibilidade que só o servidor conhece |
| Botão de emergência | **Nunca** | Dizer "enviado" sem ter enviado põe alguém em risco; mostre o telefone |
| Cobrança | Com muita cautela | Só com chave de idempotência e situação visível |

Use uma **lista de permitidos**. Se a fila aceitar tudo por padrão, cada função nova entra nela sem que ninguém decida.

### 4.2 "Estou online?"

A propriedade `navigator.onLine` indica se há conexão com alguma rede, e não se o **seu servidor** responde. Modele ao menos quatro situações: online, lento, sem rede e servidor fora. Para distingui-las, faça uma chamada leve de verificação, só quando houver suspeita, com intervalos crescentes e aleatórios. Sem isso, a volta do servidor é recebida por todos os aparelhos ao mesmo tempo.

> [!info] Para ir além
> Kleppmann et al. (2019) propõem o software *local-first*, em que o aparelho tem a cópia principal, e a nuvem sincroniza. É um caminho poderoso para documentos pessoais e difícil para recursos disputados, como horários.

:::quiz CP-10-04 | 2 | offline
P: O que o aplicativo deve mostrar depois de guardar uma chegada sem internet?
A) "Chegada registrada com sucesso."
B) Nada, para não preocupar.
*C) "Guardada neste aparelho. Será enviada quando a conexão voltar", com a lista de pendências visível.
D) "Erro desconhecido."
X: A interface precisa dizer a verdade sobre onde o dado está. Se o aparelho quebrar, a pessoa sabe o que ainda não chegou ao servidor.
:::

## 5. O efeito colateral que derruba a operação principal {fa-link-slash}

Registrar uma chegada também avisa o médico, atualiza o painel e grava estatísticas. Se qualquer uma falhar, a chegada deve falhar? Quase sempre não.

:::mermaid
flowchart LR
    A["Registrar chegada"] --> T["Transação confirmada"]
    T --> E{{"Evento: ChegadaRegistrada"}}
    E --> N["Avisar o médico"]
    E --> P["Atualizar painel"]
    E --> S["Estatísticas"]
    N -. falhou .-> R["Tarefa de conferência<br/>reenvia o que faltou"]
:::

1. Efeitos secundários rodam **depois** da confirmação e isolados entre si.
2. Uma tarefa periódica procura chegadas sem aviso e reenvia (conciliação).
3. O reenvio precisa reconhecer o que já foi feito: um índice único por chegada e tipo de aviso.

A conciliação vale muito: ela corrige inclusive as falhas que você não previu.

## 6. Exercícios {fa-pen-ruler}

:::exercicio CP-10-E1 | 2 | tempo limite
Uma API chama três serviços em sequência, cada um com tempo limite de 10 s e três tentativas. Quanto tempo o usuário pode esperar no pior caso? Proponha um limite melhor.
:::gabarito
No pior caso, 3 serviços × 3 tentativas × 10 s = 90 s, sem contar os intervalos. Defina um orçamento total, por exemplo 3 s para a requisição inteira, e distribua: tempo limite perto do percentil 99 de cada serviço, no máximo uma repetição e somente onde a operação é idempotente. O que não for essencial sai da requisição. Se um serviço falhar seguidamente, um disjuntor evita novas esperas.
:::

:::exercicio CP-10-E2 | 3 | análise de falhas
Desenhe a tabela de falhas do sistema da aula 9: para banco, e-mail, CDN, OCR e internet da recepção, escreva o que o usuário vê, o que continua funcionando e como a equipe fica sabendo.
:::gabarito
Exemplo de linhas. Banco: a maior parte para; telas já abertas continuam com aviso; alarme de erros 5xx. E-mail: marcação normal, lembretes atrasam; alarme pela idade da tarefa mais antiga. CDN: nada abre; verificação externa de outro provedor. OCR: digitação manual; alarme pela taxa de falhas. Internet da recepção: chegadas vão para a fila local; o servidor não percebe, então o próprio aparelho mostra o aviso. A coluna mais difícil, e mais importante, é a última.
:::

## 7. No mercado de trabalho {fa-briefcase}

Empresas testam essas respostas de propósito: a Netflix popularizou a engenharia do caos, e várias equipes fazem ensaios de queda (*game days*). Um exercício barato para o seu projeto é desligar o banco por um minuto e observar telas, logs e recuperação.

**Para pesquisar:** *circuit breaker*, *bulkhead*, *backpressure*, *load shedding*, *cache stampede*, *local-first*, *chaos engineering*.

## Resumo da aula {fa-square-check}

- Dependência lenta derruba mais que dependência morta; imponha tempo limite.
- Toda fila precisa de limite, contagem de recusas e destino durável para o que não pode sumir.
- A posição confiável do `X-Forwarded-For` depende da topologia.
- A chave do cache carrega o cliente.
- Offline exige lista de permitidos, chave de idempotência e interface honesta.

## Referências {fa-book}

**Acadêmicas e livros**

- DEAN, J.; BARROSO, L. A. The tail at scale. *Communications of the ACM*, v. 56, n. 2, p. 74–80, 2013.
- KLEPPMANN, M. et al. Local-first software: you own your data, in spite of the cloud. In: *ACM Onward!*, 2019. [Versão on-line](https://www.inkandswitch.com/essay/local-first/)
- NYGARD, M. T. *Release It!* 2. ed. Raleigh: Pragmatic Bookshelf, 2018.
- WALDO, J. et al. *A note on distributed computing*. Sun Microsystems Laboratories, SMLI TR-94-29, 1994.

**Prática e mercado**

- AWS. *Timeouts, retries and backoff with jitter*. [Amazon Builders' Library](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
- AWS. *Comportamento de requisições do CloudFront para origens próprias*. [docs.aws.amazon.com](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/RequestAndResponseBehaviorCustomOrigin.html)
- MDN. *X-Forwarded-For*. [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For)
- MDN. *ETag*. [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag)
- MDN. *Navigator.onLine*. [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine)
