title: Estudo de caso de System Design: agenda para muitas clínicas
desc: Um projeto de System Design do requisito ao diagrama: perguntas, estimativas, contexto, contêineres, sequência, estados, dados e implantação, com decisões registradas e evolução por gatilhos.
icon: fa-compass-drafting
favicon: 📐
topic: arq/09-estudo-caso-system-design
disciplina: arquitetura-sistemas
nome_disciplina: Arquitetura de Sistemas e System Design
---

## Visão geral {fa-eye}

As aulas anteriores apresentaram peças: filas, particionamento, CAP, CQRS. Esta mostra como **escolher** entre elas. Vamos projetar uma plataforma de agenda usada por muitas clínicas e desenhar cada parte com o diagrama que responde à pergunta do momento.

O enunciado cabe em uma frase, como em uma entrevista: *"Projete um sistema em que clínicas publicam horários e pacientes marcam consultas."*

> [!info] Sobre o caso
> A plataforma é fictícia. As premissas de volume foram escolhidas para o exercício e estão no programa da seção 2, para você alterar e refazer a conta.

Ao final, você deverá ser capaz de:

- transformar um enunciado vago em requisitos e números;
- escolher o diagrama certo para cada pergunta;
- defender uma arquitetura simples e dizer quando ela deixa de servir;
- registrar decisões com contexto e consequências.

:::mapa

## 1. Perguntar antes de desenhar {fa-circle-question}

Um erro comum é abrir a conversa com "eu usaria Kafka". As perguntas abaixo mudam o desenho:

| Pergunta | Resposta adotada | Efeito no projeto |
|---|---|---|
| Quem usa? | Paciente no celular, recepção no computador | Duas telas, uma API |
| Dois pacientes podem marcar o mesmo horário? | Nunca | Consistência forte na reserva |
| O lembrete pode atrasar um minuto? | Sim | Pode ser assíncrono |
| Uma clínica pode ver dados de outra? | Nunca | Isolamento em todas as camadas |
| E se a internet da recepção cair? | O check-in deve continuar | Fila local no aparelho |
| Qual é o orçamento? | Pequeno, com poucos clientes no início | Poucos componentes fixos |

Separe os **requisitos funcionais** (marcar, cancelar, confirmar) dos **atributos de qualidade** (isolamento, disponibilidade, custo). São os atributos que decidem a arquitetura (Bass; Clements; Kazman, 2021).

## 2. A conta de guardanapo {fa-calculator}

:::run casos/design/01-estimativa.py

O que os números dizem:

- **50 requisições por segundo no pico** é uma carga modesta. Uma aplicação bem escrita em uma ou duas máquinas dá conta. Particionar o banco agora seria custo sem retorno.
- **A dependência lenta é o risco maior.** Pela Lei de Little (1961), a mesma chegada ocupa 4 requisições simultâneas quando a resposta leva 80 ms e 100 quando leva 2 s. O sistema cai por **espera**, e não por volume.
- **A trilha de acesso é cerca de oitenta vezes maior que os dados do negócio.** Ela merece outro lugar de armazenamento.

:::quiz CP-09-01 | 2 | estimativa
P: Uma API recebe 200 requisições por segundo, e cada uma leva 0,5 s. Quantas estão em andamento, em média?
A) 400
*B) 100
C) 200
D) 50
X: Lei de Little: L = λ × W = 200 × 0,5 = 100. Reduzir o tempo de resposta pela metade reduz a ocupação pela metade, sem comprar máquinas.
:::

## 3. Um diagrama para cada pergunta {fa-shapes}

Um único desenho com tudo não explica nada. O modelo C4, de Simon Brown, organiza a estrutura em níveis de aproximação, e a UML completa com comportamento.

| Pergunta | Diagrama | Leitor |
|---|---|---|
| Com quem o sistema conversa? | Contexto (C4 nível 1) | Todos |
| De que partes ele é feito? | Contêineres (C4 nível 2) | Time técnico |
| Em que ordem acontece? | Sequência | Quem implementa |
| Por quais situações o registro passa? | Estados | Negócio e testes |
| Que dados existem e como se ligam? | Entidade-relacionamento | Banco e relatórios |
| Onde roda e o que cai junto? | Implantação | Operação |

### 3.1 Contexto

:::mermaid
flowchart LR
    P(["Paciente"]) --> S["Plataforma de agenda"]
    R(["Recepção"]) --> S
    G(["Gestor da clínica"]) --> S
    S --> E["Serviço de e-mail"]
    S --> N["Notificações do celular"]
    S --> O["Leitura de documentos (OCR)"]
    S --> F["Emissor de cobranças"]
:::

O contexto não mostra tecnologia. Ele serve para descobrir integrações esquecidas e combinar quem é responsável por elas.

### 3.2 Contêineres

:::mermaid
flowchart TB
    C["Navegador e celular"] --> CDN["CDN"]
    CDN --> W["Telas estáticas"]
    CDN --> API["API<br/>monólito modular"]
    API --> BD[("Banco relacional")]
    API -->|"tarefa na mesma transação"| BD
    T["Trabalhador<br/>lembretes e relatórios"] --> BD
    T --> X["E-mail, notificações, cobrança"]
    API --> A[("Arquivos e trilha de acesso")]
:::

Contêiner, no C4, é uma unidade que executa ou guarda dados, e não necessariamente um contêiner Docker. As setas têm verbo ou motivo: seta sem rótulo gera interpretações diferentes.

### 3.3 Sequência: marcar uma consulta

:::mermaid
sequenceDiagram
    actor P as Paciente
    participant A as API
    participant B as Banco
    participant T as Trabalhador
    P->>A: marcar 10h (chave k-81)
    A->>B: inicia transação e trava a sala
    A->>B: verifica conflito e cota
    A->>B: grava consulta, tarefa e chave k-81
    A->>B: confirma
    A-->>P: 201 confirmada
    T->>B: busca tarefas pendentes
    T->>P: envia lembrete
    Note over T,P: se o envio falhar, só o lembrete atrasa
:::

O diagrama expõe a decisão mais importante: **o paciente não espera o e-mail**. A tarefa é gravada junto com a consulta (padrão *outbox*), então nenhuma das duas existe sem a outra.

### 3.4 Estados da consulta

:::mermaid
stateDiagram-v2
    [*] --> Pendente: exige aprovação
    [*] --> Confirmada: aprovação automática
    Pendente --> Confirmada: gestor aprova
    Pendente --> Recusada: gestor recusa
    Pendente --> Expirada: prazo vencido
    Pendente --> Cancelada: paciente cancela
    Confirmada --> Cancelada: paciente cancela
    Confirmada --> Realizada: check-in
    Confirmada --> Faltou: horário passou
    Realizada --> [*]
    Faltou --> [*]
    Cancelada --> [*]
    Recusada --> [*]
    Expirada --> [*]
:::

Cada seta é um teste. As setas que **não existem** também são: o que acontece se alguém tentar aprovar uma consulta cancelada? E se as duas ações chegarem juntas? O diagrama de estados costuma revelar regras que ninguém tinha combinado.

### 3.5 Dados

:::mermaid
erDiagram
    CLINICA ||--o{ SALA : possui
    CLINICA ||--o{ PACIENTE : cadastra
    SALA ||--o{ CONSULTA : recebe
    PACIENTE ||--o{ CONSULTA : marca
    CONSULTA ||--o{ TAREFA : gera
    CONSULTA {
        int id PK
        int clinica_id FK
        int sala_id FK
        int paciente_id FK
        datetime inicio_utc
        string situacao
        int versao
    }
    TAREFA {
        int id PK
        string tipo
        int tentativas
        datetime executar_em
    }
:::

A coluna `clinica_id` se repete de propósito: ela permite chaves estrangeiras compostas, que impedem ligar registros de clínicas diferentes.

### 3.6 Implantação

:::mermaid
flowchart TB
    subgraph Borda
      CF["CDN com TLS"]
    end
    subgraph Regiao["Região"]
      S3[("Armazenamento de objetos")]
      subgraph Hoje["Fase 1"]
        M1["1 máquina: API e trabalhador"]
        DB[("Banco gerenciado, 1 zona")]
      end
    end
    CF --> S3
    CF --> M1
    M1 --> DB
    M1 --> S3
:::

Este desenho mostra com franqueza o que cai junto: uma máquina e uma zona. Um diagrama que exibe três zonas "planejadas" como se existissem engana quem estiver de plantão.

> [!warn] Diagrama desatualizado é pior que nenhum
> Compare a documentação com o template de infraestrutura e com o que está ligado. É comum o desenho mostrar filas e balanceadores que nunca foram criados. Marque sempre **o que existe** e **o que é plano**, com data.

:::quiz CP-09-02 | 2 | escolha de diagrama
P: A equipe discorda sobre o que ocorre quando o prazo de aprovação vence. Qual diagrama resolve a conversa mais rápido?
A) Implantação
B) Contexto
*C) Estados
D) Entidade-relacionamento
X: A dúvida é sobre situações e transições permitidas de um registro ao longo do tempo.
:::

## 4. Decisões e alternativas recusadas {fa-scale-balanced}

| Decisão | Alternativa | Por que não agora |
|---|---|---|
| Monólito modular | Microsserviços | Um time pequeno, uma publicação; a rede acrescentaria falhas parciais |
| Banco relacional | DynamoDB | Há transações, relatórios e regras de unicidade; a carga é baixa |
| Tarefas em tabela do banco | Broker de mensagens | Mesma transação da consulta e nenhum componente novo |
| Cache em memória | Cache distribuído | Uma só máquina; o distribuído entra junto com a segunda |
| Tabelas compartilhadas por clínica | Um banco por clínica | Custo e migrações multiplicados |

### 4.1 Uma decisão registrada

```
ADR 004: Tarefas assíncronas em tabela do banco
Situação:      aceita
Contexto:      lembretes não podem se perder quando a API reinicia. A versão
               anterior usava uma fila em memória, apagada a cada publicação.
Decisão:       gravar a tarefa na mesma transação da consulta. Um trabalhador
               busca com FOR UPDATE SKIP LOCKED e registra as tentativas.
Consequências: + nenhuma tarefa se perde; + nada novo para operar
               - o banco recebe consultas periódicas
               - o consumidor precisa ser idempotente
Reabrir se:    mais de 50 tarefas por segundo, ou outro sistema precisar
               consumir os mesmos eventos
```

A linha "Reabrir se" transforma a decisão em algo que pode ser revisto sem recomeçar o debate.

> [!tip] O monólito distribuído
> Serviços separados que dividem o mesmo banco somam as desvantagens dos dois mundos: publicação coordenada **e** falhas de rede. Se o time decidir separar, comece pelas folhas (relatórios, leitura de documentos) e deixe o cadastro, de que todos dependem, para o fim.

:::quiz CP-09-03 | 3 | trade-off
P: Qual é o principal ganho de gravar a tarefa de lembrete na mesma transação da consulta?
A) O lembrete é enviado mais rápido.
*B) Consulta e tarefa existem juntas ou não existem, mesmo que o processo caia logo depois.
C) O consumidor deixa de precisar de idempotência.
D) O banco usa menos espaço.
X: O ganho é de atomicidade. A idempotência continua necessária, porque o trabalhador pode enviar e cair antes de marcar a tarefa como concluída.
:::

## 5. Evolução por gatilhos {fa-stairs}

:::passos
Fase 1  1 máquina · banco em 1 zona · tarefas no banco
Fase 2  + balanceador · 2 máquinas · cache e limites compartilhados
Fase 3  + banco em 2 zonas · réplica para relatórios
Fase 4  + leitura de documentos como serviço próprio
===
0 | Fase 1: provar que serve | Suficiente para a estimativa. O risco aceito é ficar fora do ar durante a troca da máquina.
1 | Fase 2: publicar sem parar | Gatilho: contrato que exige publicação sem interrupção. Atenção: limites de tentativas, cache e tarefas agendadas que viviam na memória passam a existir em dobro.
2 | Fase 3: sobreviver à zona | Gatilho: custo de uma hora parada maior que o custo mensal da segunda zona.
3 | Fase 4: separar a folha | Gatilho: a leitura de documentos disputa CPU com a API. É uma folha: ninguém depende dela para marcar consulta.
:::

> [!warn] O que quebra na segunda máquina
> Procure tudo o que vive na memória ou "roda uma vez": tarefas agendadas, contadores de tentativas, sessões, cache, arquivos locais. Com duas máquinas, a limpeza noturna roda duas vezes. Uma trava no banco (`pg_try_advisory_lock`) faz com que só uma execute.
>
> Verifique também se o tráfego de fato **chega** à segunda. Se a CDN aponta para o endereço de uma máquina, escalar cria uma máquina ociosa.

## 6. Revisar o próprio desenho {fa-clipboard-check}

Passe por cada seta do diagrama de contêineres e responda:

1. E se o destino estiver **fora do ar**?
2. E se estiver **lento**?
3. E se a mensagem chegar **duas vezes**?
4. Quem pode **ver** o que passa aqui?
5. Quanto custa **parado**, e quanto custa por uso?
6. Como vou **saber** que quebrou?

Nygard (2018) observa que uma dependência lenta costuma ser pior que uma morta: a morta falha logo, a lenta prende os recursos de quem espera.

## 7. Exercícios {fa-pen-ruler}

:::exercicio CP-09-E1 | 2 | diagramas
Desenhe o diagrama de sequência do cancelamento, incluindo o caso em que o gestor aprova ao mesmo tempo. Escreva em Mermaid e indique onde aparece o `409`.
:::gabarito
Os dois leem a versão 1. O paciente envia o cancelamento, e o banco altera uma linha e passa à versão 2. O gestor envia a aprovação com a versão 1, o banco altera zero linhas, e a API responde `409` ao gestor, cuja tela recarrega e mostra "cancelada". Um bom desenho mostra o banco como participante e usa um bloco `alt` para os dois resultados. A aula 17 de Modelagem de Dados e SQL tem o programa correspondente.
:::

:::exercicio CP-09-E2 | 3 | projeto completo
Projete um sistema de retirada de livros para as bibliotecas de uma universidade com oito campi. Entregue: seis perguntas com respostas adotadas, estimativa, três diagramas escolhidos com justificativa, uma ADR e dois gatilhos de evolução. Limite: duas páginas.
:::gabarito
Critérios sugeridos (10 pontos): perguntas que mudam o desenho (2); estimativa com premissas visíveis e conclusão (2); diagramas que respondem a perguntas distintas, com setas rotuladas (2); ADR com alternativa recusada e consequência negativa (2); gatilhos mensuráveis (1); clareza e limite de páginas (1). Desconte componentes sem requisito que os justifique. O ponto delicado é o exemplar único disputado por duas pessoas, que pede a mesma solução da reserva dupla.
:::

:::exercicio CP-09-E3 | 2 | leitura crítica
Um colega propõe: "8 microsserviços, Kafka, Kubernetes e um banco por serviço" para o mesmo enunciado e um time de três pessoas. Escreva uma resposta respeitosa com três perguntas que ajudem o grupo a decidir.
:::gabarito
Exemplos: qual requisito não é atendido por uma aplicação modular com um banco? Quem opera o Kafka e o Kubernetes em um fim de semana, e quanto tempo sobra para o produto? Como fica a reserva, que hoje é uma transação, quando sala e consulta estiverem em bancos diferentes? A boa resposta não ridiculariza a proposta: ela liga cada componente a um requisito ou mostra que ele falta.
:::

## 8. No mercado de trabalho {fa-briefcase}

Entrevistas de *system design* avaliam condução: esclarecer, estimar, propor o simples, encontrar o gargalo e evoluir. No dia a dia, a mesma habilidade aparece em documentos de projeto (*design docs*) e ADRs. Diagramas em texto, como Mermaid ou PlantUML, ficam no repositório e entram na revisão junto com o código.

**Para pesquisar:** C4 model, *design doc*, ADR, *back-of-the-envelope estimation*, *transactional outbox*, *modular monolith*, *fitness functions*.

## Resumo da aula {fa-square-check}

- Perguntas e números vêm antes dos componentes.
- Cada diagrama responde a uma pergunta; escolha pela dúvida e pelo leitor.
- Comece simples e escreva o gatilho da próxima fase.
- A segunda máquina revela tudo o que vivia na memória.
- Marque no desenho o que existe e o que é plano.

## Referências {fa-book}

**Acadêmicas e livros**

- BASS, L.; CLEMENTS, P.; KAZMAN, R. *Software Architecture in Practice*. 4. ed. Boston: Addison-Wesley, 2021.
- LITTLE, J. D. C. A proof for the queuing formula: L = λW. *Operations Research*, v. 9, n. 3, p. 383–387, 1961.
- NYGARD, M. T. *Release It!* 2. ed. Raleigh: Pragmatic Bookshelf, 2018.
- RICHARDSON, C. *Microservices Patterns*. Shelter Island: Manning, 2018.

**Prática e mercado**

- ADR GITHUB ORGANIZATION. *Architectural decision records*. [adr.github.io](https://adr.github.io/)
- AWS. *SaaS Lens*. [docs.aws.amazon.com](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/saas-lens.html)
- BROWN, S. *The C4 model for visualising software architecture*. [c4model.com](https://c4model.com/)
- MERMAID. *Documentação*. [mermaid.js.org](https://mermaid.js.org/intro/)
