# AcademicHub

Hub de estudos **interativo** para as disciplinas de graduação: cada tópico traz a teoria explicada em
linguagem direta, uma **animação que o aluno controla** e um desafio rápido de fixação.

Site 100% estático (HTML + CSS + JavaScript), feito para ser publicado no **GitHub Pages**.
Não há build, não há dependência de Node, não há servidor: basta abrir.

---

## Disciplinas

São 17 disciplinas e 277 tópicos.

| Disciplina | Tópicos | Pasta | Trilhas |
|------------|---------|-------|---------|
| Inteligência Artificial | 20 | `inteligencia-artificial` | Fundamentos e busca · Conhecimento e incerteza · Aprendizado e linguagem · Metaheurísticas e inteligência coletiva |
| Modelagem Orientada a Objetos (UML) | 29 | `modelagem-poo` | Modelagem UML · POO em Java · Avançado |
| Estrutura de Dados | 11 | `estrutura-dados` | Base: custo e memória · Ordenar e buscar · Estruturas de dados |
| Sistemas Distribuídos e em Cloud | 11 | `sistemas-distribuidos-cloud` | Fundamentos · Dados distribuídos · Nuvem e operação |
| AWS na Prática | 20 | `design-system-aws` | Design System · Fundamentos e arquitetura AWS · Casos práticos |
| Modelagem de Dados e SQL | 18 | `modelagem-dados-sql` | Modelagem de Dados · SQL: do básico ao intermediário · SQL Avançado · Banco de dados em produção |
| Infraestrutura de Redes | 16 | `infraestrutura-redes` | Do fio ao IP · Transporte e aplicação · Datacenter e operação |
| Engenharia de Software, Arquitetura e Programação para a Indústria | 14 | `engenharia-software-arquitetura` | Engenharia de Software · Arquitetura de Software · Programação: da academia à indústria |
| Análise de Dados | 14 | `analise-dados` | Fundamentos · Testes de hipótese · Regressão · Estatística avançada |
| Programação Científica de Alto Desempenho | 14 | `programacao-cientifica-hpc` | Desempenho na CPU · GPU e CUDA · Medição e projeto |
| Metodologia Científica | 17 | `metodologia-cientifica` | Fundamentos da ciência · Planejando a pesquisa · Dados, normas e evidências · Escrita e publicação |
| Teoria da Computação e Complexidade | 20 | `teoria-computacao` | Fundamentos e computabilidade · Autômatos e gramáticas · Máquinas de Turing e limites · Complexidade |
| Compiladores | 24 | `compiladores` | Visão geral · Análise léxica · Análise sintática · Semântica e código intermediário · Execução e geração de código · Otimização e projeto |
| Engenharia de Software com IA | 9 | `ia-software` | Desenvolver com IA · Operar com IA · Agentes e contexto |
| CRUD com Banco de Dados (SQLite) | 23 | `crud-sqlite` | Banco de dados e SQL · SQLite com Java |
| Arquitetura de Sistemas e System Design | 10 | `arquitetura-sistemas` | Modelos de dados · Mensagens e eventos · Escala e resiliência |
| Lógica: Matemática, Computacional e Outras | 7 | `logica` | Lógica proposicional · Predicados e provas · Lógica computacional · Outras lógicas |

### 🤖 Inteligência Artificial — 20 tópicos em quatro trilhas

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 01 | Introdução à Inteligência Artificial | Mundo do aspirador, quadrantes da definição, linha do tempo |
| 02 | Lógica Proposicional e de Primeira Ordem | Gerador de tabela-verdade, resolução por refutação, mundo de quantificadores |
| 03 | Busca Cega (largura e profundidade) | BFS / DFS / custo uniforme / aprofundamento iterativo na mesma árvore |
| 04 | Busca Heurística (melhor custo, gulosa, A*) | Mapa da Romênia passo a passo com g, h e f |
| 05 | Sistemas Simbólicos, Evolucionistas e Probabilísticos | Motor de regras, evolução de frases e calculadora de Bayes |
| 06 | Machine Learning | Gradiente descendente ao vivo, overfitting por grau de polinômio, matriz de confusão |
| 07 | Sistemas de Produção | Motor de inferência com encadeamento para frente e para trás |
| 08 | Sistemas Especialistas Baseados em Regras | Diagnóstico com fatores de certeza e explicação “por quê?” |
| 09 | Processamento de Linguagem Natural | Pipeline de pré-processamento e árvores sintáticas animadas |
| 10 | Sistemas Multiagentes | Bando de boids, Contract Net e dilema do prisioneiro evolutivo |
| 11 | Algoritmos Genéticos e Autômatos Celulares | AG em paisagem multimodal, Jogo da Vida e as 256 regras elementares |
| 12 | Otimização por Enxame de Partículas (PSO) | Enxame sobre Rastrigin, Esfera e Himmelblau |
| 13 | Otimização por Colônia de Formigas (ACO) | Caixeiro-viajante com feromônio e evaporação |
| 14 | Redes Neurais Artificiais | Neurônio interativo, perceptron no XOR e MLP com retropropagação |
| 15 | Processamento Estatístico de Linguagem Natural | Modelo de n-gramas, Naive Bayes e TF-IDF |
| 16 | Lógica Fuzzy | Fuzzificação e controlador Mamdani completo com defuzzificação |
| 17 | Metaheurísticas: Fundamentos | O que é uma metaheurística, intensificação × diversificação, trajetória × população, taxonomia e No Free Lunch. |
| 18 | Metaheurísticas de Trajetória | Recozimento simulado, busca tabu, GRASP, busca local iterada e busca em vizinhança variável, com animações. |
| 19 | Metaheurísticas Populacionais | Algoritmos genéticos, PSO, ACO, evolução diferencial, busca harmônica e cuckoo search, com referências originais. |
| 20 | Transformers e Agentes de IA | Atenção e self-attention, o bloco Transformer, do GPT ao ChatGPT e agentes ReAct com ferramentas, com citações originais. |

### 📐 Modelagem Orientada a Objetos — 29 tópicos em três trilhas

A disciplina é dividida em três trilhas, selecionáveis por abas na página da disciplina:

**Trilha 1 — Modelagem UML (13 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 00 | Modelagem do Zero: do Requisito ao Modelo | Evolução v1 → v4 do modelo Melodia, com diagramas Mermaid |
| 02 | UML: Visão Geral e Tipos de Diagramas | Catálogo navegável dos 14 diagramas |
| 06 | Relacionamentos entre Classes | Seis relações com UML + Java + ciclo de vida animado |
| 07 | Diagrama de Casos de Uso | Diagrama clicável com «include», «extend» e generalização |
| 08 | Diagrama de Classes | **Editor** de diagrama com geração de código Java |
| 09 | Diagrama de Objetos | Alternância entre classes e instantâneo de instâncias |
| 10 | Diagrama de Atividades | Token percorrendo raias, decisão e bifurcação/junção |
| 11 | Diagrama de Sequência | Mensagens, barras de ativação e pilha de execução |
| 12 | Diagrama de Máquina de Estados | Máquina de um Pedido com eventos, guardas e ações |
| 13 | Diagramas de Componentes e Pacotes | Troca de componente e detector de dependência circular |
| 14 | Diagrama de Implantação | Três topologias: monolito, três camadas e nuvem |
| 17 | Diagramas de Comunicação e Estrutura Composta | Numeração com aninhamento e partes/portas de um elemento |
| 18 | Diagrama de Temporização | Linha do tempo em escala com restrições de duração |

**Trilha 2 — POO em Java (9 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 01 | Introdução à POO e à Modelagem | Instanciação de objetos a partir de uma classe |
| — | Classes e Objetos em Java | Molde × instância, `new`, identidade e construtores |
| — | Atributos e Operações em Java | Visibilidade, `static`, derivados e comando × consulta |
| 03 | Abstração e Encapsulamento | Duas contas lado a lado: com e sem encapsulamento |
| — | Associação, Agregação e Composição em Java | Album (composição) × Playlist (agregação) no código |
| 04 | Herança e Polimorfismo | Despacho dinâmico passo a passo |
| 05 | Classes Abstratas e Interfaces | “Compilador” que valida a declaração montada |
| 15 | Do Diagrama ao Código | Tradutor UML → Java / C# / Python |
| 16 | Princípios de Projeto (SOLID) | Antes e depois de cada princípio |

**Trilha 3 — Avançado (7 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| — | Variância e Genéricos: PECS e Substituição de Tipos | “Compila ou não compila?” com wildcards |
| — | Double Dispatch, Visitor e o Expression Problem | Os dois despachos, passo a passo |
| — | Herança Múltipla, Mixins e Linearização (C3) | Calculadora de C3 |
| — | DDD Tático: Agregados, Invariantes e Eventos de Domínio | Dois atendentes disputando um pedido |
| — | Event Sourcing e CQRS | Viagem no tempo em um log de eventos |
| — | Invariantes sob Concorrência | Os 20 entrelaçamentos de duas threads |
| — | Verificação Formal de Modelos (Model Checking) | Verificador de modelos para exclusão mútua |

### 🧱 Estrutura de Dados — 11 tópicos em três trilhas

| # | Tópico | Conteúdo |
|---|--------|----------|
| 01 | Complexidade: tempo, espaço e Big-O | Notação O/Ω/Θ, regras de cálculo, contadores em C, exercícios |
| 02 | Vetores | Memória contígua, vetor dinâmico, operações em C, inversão, rotação, Kadane |
| 03 | Matrizes | Fórmula do índice, percursos, transposta, produto, espiral, rotação in place |
| 04 | Ordenação | Bolha, seleção, inserção, quicksort, merge sort, contagem; anagramas, inversões |
| 05 | Busca | Linear, binária (iterativa e recursiva), lower_bound, busca sobre a resposta |
| 06 | Filas | Buffer circular, fila encadeada, round-robin, fila com duas pilhas |
| 07 | Pilhas | Parênteses, RPN, shunting-yard, pilha com mínimo, pilha monotônica |
| 08 | Tabelas hash | Espalhamento, encadeamento, sondagem linear, redimensionamento |
| 09 | Árvores binárias de busca | Inserção, remoção com sucessor, percursos, validação de BST |
| 10 | Grafos | Lista de adjacências, BFS, DFS, componentes, Dijkstra, topológica |
| 11 | Padrões de resolução de problemas | Roteiro de seis passos e os principais padrões, com código |

### 🌐 Infraestrutura de Redes — 16 tópicos em três trilhas, com casos da indústria em cada um

| # | Tópico | Conteúdo |
|---|--------|----------|
| 01 | Modelos em camadas: OSI, TCP/IP e encapsulamento | Sete e quatro camadas, unidades de dados, princípios de projeto e a pilha em animação |
| 02 | Camada física e de enlace | Transmissão, propagação e a razão *a*, CRC-32, ARQ, Go-Back-N e repetição seletiva |
| 03 | Ethernet, switches e VLANs | Quadro e MAC, aprendizado, flood, spanning tree e 802.1Q |
| 04 | Endereçamento IPv4, sub-redes, CIDR e ARP | Máscara, cálculo de sub-redes, envio direto ou gateway e resolução de endereços |
| 05 | Roteamento | Tabela de encaminhamento, vetor de distância e contagem ao infinito, Dijkstra, BGP |
| 06 | Transporte: UDP, TCP, handshake e janela | Portas, handshake de três vias, ACK cumulativo, retransmissão e encerramento |
| 07 | Controle de congestionamento e QoS | Slow start, AIMD, Tahoe × Reno, bufferbloat, DiffServ e balde de fichas |
| 08 | Camada de aplicação: DNS, HTTP e HTTP/3 | Hierarquia e cache do DNS, cabeçalho Host, HTTP/2 e QUIC |
| 09 | Segurança: criptografia, TLS, firewall e VPN | CIA, Diffie-Hellman, certificados, handshake do TLS 1.3, firewall e VPN |
| 10 | NAT, DHCP e IPv6 | NAPT, Discover–Offer–Request–Ack, compressão e EUI-64 |
| 11 | Redes avançadas: SDN, NFV e leaf-spine | Planos de controle e de dados, tabelas de fluxos, oversubscription e ECMP |
| 12 | Redes em cloud e diagnóstico | VPC, rotas, grupos de segurança × ACLs, traceroute e método por camadas |
| 13 | Balanceamento de carga e alta disponibilidade | Camadas 4 e 7, consistent hashing, health checks com histerese, VRRP e anycast |
| 14 | CDN e computação de borda | Cauda pesada de popularidade, cache com TTL e ETag, purga e latência |
| 15 | Observabilidade de rede | Percentis e caudas, orçamento de erro de SLO, IPFIX e detecção de anomalias |
| 16 | Redes para IA e HPC | RDMA, all-reduce em anel, InfiniBand e RoCE, congestionamento de fabric |

### 🗄️ Modelagem de Dados e SQL — 18 tópicos em quatro trilhas

Do modelo entidade-relacionamento às consultas avançadas. Todos os exemplos de SQL rodam **de verdade no navegador** (SQLite compilado para WebAssembly via sql.js), sobre o mesmo banco de uma loja virtual (clientes, produtos, pedidos, itens e funcionários). Cada tópico tem um editor “Experimente” e problemas com solução executável.

**Trilha 1 — Modelagem de Dados (5 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 01 | Bancos de dados e modelos de dados | Animação: o mesmo endereço em três planilhas, e o ACID numa transferência com falha |
| 02 | Modelo Entidade-Relacionamento (MER) | Montagem do diagrama passo a passo, com cardinalidades |
| 03 | Relacionamentos avançados | Do N:N à entidade associativa; auto-relacionamento e especialização |
| 04 | Modelo relacional e mapeamento ER → tabelas | Relação pela lente da teoria; chave estrangeira com verificação ligada |
| 05 | Normalização: 1FN, 2FN, 3FN e FNBC | Decomposição passo a passo e as três anomalias |

**Trilha 2 — SQL: do básico ao intermediário (6 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 06 | DDL, tipos e restrições de integridade | CREATE TABLE e a recusa de cada tipo de restrição |
| 07 | Consultas básicas: SELECT, filtros e NULL | Pipeline σ (WHERE) e π (SELECT) animado; lógica de três valores |
| 08 | DML e transações | Compra com estoque insuficiente: BEGIN, UPDATE condicional e ROLLBACK |
| 09 | Agregação: GROUP BY e HAVING | Agrupamento em baldes animado |
| 10 | Junções: INNER, LEFT, RIGHT, FULL, CROSS e auto-junção | Os seis tipos de junção sobre as mesmas tabelas |
| 11 | Subconsultas e CTEs | Subconsulta que resolve primeiro e alimenta a consulta externa |

**Trilha 3 — SQL Avançado (4 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 12 | Funções de janela: OVER, PARTITION BY e frames | ROW_NUMBER por partição, passo a passo |
| 13 | Consultas recursivas e hierarquias | Iteração até o ponto fixo sobre o organograma |
| 14 | Índices, planos de execução e otimização | Busca numa B-tree e leitura de EXPLAIN QUERY PLAN |
| 15 | Transações, isolamento e concorrência | Atualização perdida animada; níveis de isolamento |

**Trilha 4 — Banco de dados em produção (3 tópicos)**

| # | Tópico | O que se pratica |
|---|--------|------------------|
| 16 | SQL em produção: paginação, busca, contagem, fuso e plano de execução | Programas que reproduzem a linha que some e o relatório com o dia errado |
| 17 | Concorrência na prática: reservas, travas, versões e idempotência | Reserva dupla, versão otimista e reenvio sem duplicar |
| 18 | Banco em evolução: migrações sem parada e dados de vários clientes | Expandir e contrair, e isolamento entre clientes |


### 🏭 Engenharia de Software, Arquitetura e Programação para a Indústria — 14 tópicos em três trilhas

Da engenharia de software à prática de um time profissional: processos, requisitos, testes e qualidade; atributos, estilos e evolução de arquiteturas; e as práticas de programação que separam o projeto acadêmico do código de equipe. Cada tópico traz teoria em níveis crescentes, exemplos, boas práticas, problemas comuns e uma animação controlável.

**Trilha 1 — Engenharia de Software (4 tópicos)**

| # | Tópico | Animação |
|---|--------|----------|
| 01 | Processos de software: cascata, incremental, espiral e ágil | Cascata × entrega incremental, com retrabalho |
| 02 | Requisitos: levantamento, especificação e rastreabilidade | Do adjetivo vago ao requisito testável |
| 03 | Testes de software: pirâmide, tipos e o que um teste prova | Execução da pirâmide, com o defeito que aparece tarde |
| 04 | Qualidade, refatoração e dívida técnica | Juros da dívida sprint a sprint, com e sem refatoração |

**Trilha 2 — Arquitetura de Software (4 tópicos)**

| # | Tópico | Animação |
|---|--------|----------|
| 05 | Atributos de qualidade, trade-offs e ADR | O vencedor muda conforme os pesos dos atributos |
| 06 | Estilos arquiteturais: camadas, hexagonal e monólito modular | Requisição atravessando o núcleo e os adaptadores |
| 07 | Integração: APIs, filas, eventos e mensagens mortas | Evento, falha, retentativa e DLQ |
| 08 | Evolução: documentação C4 e Strangler Fig | Migração gradual do monólito para novos serviços |

**Trilha 3 — Programação: da academia à indústria (6 tópicos)**

| # | Tópico | Animação |
|---|--------|----------|
| 09 | Do projeto acadêmico ao time: Git, branches e revisão de código | Ciclo de branch, pull request e merge |
| 10 | Código legível e robusto: nomes, funções, erros e logs | Pipeline de validação que barra o erro |
| 11 | Testes automatizados e TDD: vermelho, verde, refatorar | Ciclo do TDD com a regra da situação do aluno |
| 12 | Entrega contínua: CI/CD, containers e “pronto para produção” | Pipeline com portões, aprovação manual e falha |
| 13 | Erros frequentes e conceitos do dia a dia | Coletânea com causa e correção, e método para investigar um erro novo (sem animação) |
| 14 | Investigação de bugs: do sintoma à causa raiz, com dez casos | Dez defeitos comentados, com programas que os reproduzem |

### ☁️ AWS na Prática — 20 tópicos em três trilhas

Antes chamada “Design System em AWS” (a pasta continua `design-system-aws`). As trilhas são **Design System** (7 tópicos), **Fundamentos e arquitetura AWS** (11) e **Casos práticos** (2):

| # | Tópico | O que se pratica |
|---|--------|------------------|
| 19 | Incidentes na AWS: investigar, corrigir e escrever o post-mortem | Seis incidentes com triagem, simulações e modelo de post-mortem |
| 20 | Custos na AWS: estudo de caso da ação pequena que ficou cara | Custo por ação, custos fixos e gatilhos para crescer |

### 🏗️ Arquitetura de Sistemas e System Design — 10 tópicos

Os tópicos 01 a 08 apresentam os conceitos (mensageria, streaming, NoSQL, CAP, CQRS). Os dois últimos aplicam tudo a um caso:

| # | Tópico | O que se pratica |
|---|--------|------------------|
| 09 | Estudo de caso de System Design: agenda para muitas clínicas | Do requisito aos diagramas (contexto, contêineres, sequência, estados, dados e implantação) |
| 10 | Resiliência na prática: quedas, filas, limites, cache e modo offline | Simulações de falha e de recuperação |

### 🛠️ Aulas de casos: como são geradas

As aulas 16 a 18 (dados), 19 e 20 (AWS), 09 e 10 (arquitetura) e 14 (engenharia) são escritas em Markdown em `disciplinas/engenharia-software-arquitetura/fonte/casos/` e geradas por `build_aulas.py`, que executa os exemplos Python e grava a saída real. O campo `disciplina` do cabeçalho define a pasta de destino. Além dos blocos já existentes, há `:::mermaid` (diagramas) e `:::passos` (código passo a passo).

```bash
python3 disciplinas/engenharia-software-arquitetura/fonte/build_aulas.py 16-sql-em-producao.md
```

Passe sempre o nome do arquivo: sem argumento, todas as aulas são refeitas, e as que medem tempo mudam a cada execução.

Os casos usam uma plataforma **fictícia** de agenda para clínicas. Nenhum dado real de empresa ou de cliente deve entrar neste repositório.

### 📊 Análise de Dados — 14 tópicos em quatro trilhas

Da estatística básica à regressão paramétrica e não paramétrica, passando por testes de hipótese e técnicas multivariadas e de séries temporais. Todos os exemplos de código são em **Python** (numpy, pandas, scipy, statsmodels e scikit-learn), com a saída real do programa exibida em cada página. Cada tópico traz exemplos do dia a dia, definições com autores, a motivação de uso, uma animação e um quiz.

**Trilha 1 — Fundamentos (5 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 01 | Estatística básica: população, amostra, variáveis e o acaso | Amostragem da população e Lei dos Grandes Números ao vivo |
| 02 | Estatística descritiva: centro, dispersão e posição | Gangorra média × mediana com outlier e boxplot que acompanha |
| 03 | Distribuições e visualização: normal, binomial e TCL | Explorador de distribuições e média de grupos convergindo para a normal |
| 04 | Correlação: Pearson, Spearman e causalidade | Clique para adicionar pontos e ver r e ρ mudarem |
| 05 | Inferência: intervalo de confiança, p-valor, erros e poder | Intervalos de confiança repetidos, em que se vê quem erra |

**Trilha 2 — Testes de hipótese (2 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 06 | Testes paramétricos: t de Student, pareado e ANOVA | Sinal sobre ruído do teste t e variação entre × dentro dos grupos |
| 07 | Testes não paramétricos: Mann-Whitney, Wilcoxon, Kruskal-Wallis e qui-quadrado | Conversão de valores em postos e observado × esperado |

**Trilha 3 — Regressão (4 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 08 | Regressão linear simples: mínimos quadrados, resíduos e R² | Ajuste da reta que converge para a solução de mínimos quadrados |
| 09 | Regressão linear múltipla: controle, dummies e multicolinearidade | Ligar e desligar variáveis com coeficientes e VIF recalculados |
| 10 | Regressão logística: probabilidade, chances e odds ratio | Curva em S com corte de decisão e conversão probabilidade → logit |
| 11 | Regressão não paramétrica: Theil-Sen, LOWESS e kNN | Quatro ajustes sobre os mesmos dados, com remoção de outliers |

**Trilha 4 — Estatística avançada (3 tópicos)**

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 12 | Estatística multivariada: PCA e agrupamento k-means | Rotação até os eixos principais e k-means passo a passo |
| 13 | Séries temporais: tendência, sazonalidade e Holt-Winters | Média móvel ajustável e dispersão Yₜ × Yₜ₋ₖ por defasagem |
| 14 | Reamostragem e validação: bootstrap, permutação e validação cruzada | Histograma bootstrap se formando e sobreajuste por grau de polinômio |

### ⚡ Programação Científica de Alto Desempenho — 14 tópicos

Do que limita a velocidade de um programa à programação de GPUs com CUDA. A trilha segue os livros de Hennessy & Patterson (arquitetura), Kirk & Hwu (*Programming Massively Parallel Processors*), Grama et al. (*Introduction to Parallel Computing*) e as especificações de OpenMP, MPI e CUDA. Os exemplos são em **C** (serial, com saída real) e em **CUDA** (checados por sintaxe; ver a nota de execução em cada página).

| # | Tópico | Laboratório interativo |
|---|--------|------------------------|
| 01 | Fundamentos de desempenho: métricas, medição e as leis de Amdahl e Gustafson | Calculadora de Amdahl com curva de speedup |
| 02 | Arquitetura para HPC: hierarquia de memória, cache e localidade | Mesma soma em dois percursos, com a medição real |
| 03 | Otimização serial em C: layout de dados, vetorização e blocking | Três versões de matmul medidas lado a lado |
| 04 | Memória compartilhada com OpenMP: threads, condições de corrida e escalonamento | Exemplos de redução, false sharing e escalonamento |
| 05 | Passagem de mensagens com MPI: comunicação e decomposição de domínio | Simulação de calor com troca de halos |
| 06 | Modelo de desempenho: intensidade aritmética e roofline | Roofline com controles de intensidade, pico e banda |
| 07 | GPUs e o modelo de programação CUDA: kernels, threads e blocos | Soma de vetores completa com eventos e verificação |
| 08 | Hierarquia de memória da GPU: coalescência, memória compartilhada e bank conflicts | Transposição ingênua × com memória compartilhada |
| 09 | Padrões paralelos em CUDA: redução, scan e histograma | Redução em árvore, scan por bloco e histograma com atomicAdd |
| 10 | Multiplicação de matrizes em CUDA: da versão ingênua ao tiling | Verificação contra a CPU e comparação de tempos |
| 11 | Ocupação, divergência, streams e sobreposição de transferências | Cópia e computação em fatias com dois streams |
| 12 | Simulação científica com stencil: equação do calor em CUDA | Malha 512 × 512 com ping-pong e verificação contra a CPU |
| 13 | Multi-GPU e MPI+CUDA: escalando em cluster | Um processo por GPU, halos pelo host e CUDA-aware MPI |
| 14 | Perfilamento e reprodutibilidade: nsys, ncu e um projeto integrador | Roteiro de otimização e projeto final |

### 📝 Metodologia Científica — 17 tópicos em quatro trilhas

Do que torna um conhecimento científico à publicação e à apresentação do trabalho: método, ética, planejamento, análise de dados, normas ABNT e escrita acadêmica. Cada tópico traz teoria, exemplos, práticas, referências a autores e um quiz. A página da disciplina lista os livros de referência.

| # | Tópico | Trilha |
|---|--------|--------|
| 01 | O que é ciência: conhecimento, método e critérios de validade | Fundamentos |
| 02 | Tipos de pesquisa: abordagem, objetivo e procedimento | Fundamentos |
| 03 | Ética e integridade científica: plágio, consentimento e boas práticas | Fundamentos |
| 04 | Tema, problema, objetivos e justificativa | Planejamento |
| 05 | Hipóteses, variáveis e validade | Planejamento |
| 06 | Revisão de literatura e busca bibliográfica | Planejamento |
| 07 | Métodos: população, amostragem e instrumentos de coleta | Planejamento |
| 08 | Análise de dados: quantitativa, qualitativa e cuidados com a estatística | Dados e normas |
| 09 | Citações e referências segundo a ABNT | Dados e normas |
| 10 | Estrutura do artigo científico: IMRaD e o resumo | Escrita e publicação |
| 11 | Escrita acadêmica: clareza, coesão, voz e revisão | Escrita e publicação |
| 12 | Do manuscrito à publicação: revista, revisão por pares e Lattes | Escrita e publicação |
| 13 | Pesquisa qualitativa: entrevistas, observação e análise temática | Dados e normas |
| 14 | Delineamentos experimentais e quase-experimentais | Planejamento |
| 15 | Ciência aberta, reprodutibilidade e gestão de dados | Fundamentos |
| 16 | Do TCC à defesa: cronograma, orientação e estrutura do trabalho | Escrita e publicação |
| 17 | Apresentação oral e pôster científico | Escrita e publicação |

### 🧮 Teoria da Computação e Complexidade — 20 tópicos em quatro trilhas

Do que pode ser computado ao que custa computar: linguagens e autômatos, gramáticas, máquinas de Turing, indecidibilidade, classes P, NP e além, até o estado de P versus NP. Cada tópico traz teoria, exemplos, código, uma animação passo a passo, práticas, referências a autores e um quiz. A página da disciplina lista os livros de referência.

| # | Tópico | Trilha |
|---|--------|--------|
| 01 | Alfabetos, cadeias e linguagens | Fundamentos |
| 02 | Algoritmos, problemas e a tese de Church-Turing | Fundamentos |
| 03 | Autômatos finitos determinísticos | Autômatos e gramáticas |
| 04 | Autômatos finitos não determinísticos e a construção por subconjuntos | Autômatos e gramáticas |
| 05 | Expressões regulares e o teorema de Kleene | Autômatos e gramáticas |
| 06 | Lema do bombeamento e minimização de AFD | Autômatos e gramáticas |
| 07 | Gramáticas livres de contexto e árvores de derivação | Autômatos e gramáticas |
| 08 | Autômatos com pilha e a equivalência com GLC | Autômatos e gramáticas |
| 09 | Forma normal de Chomsky, bombeamento para GLC e o algoritmo CYK | Autômatos e gramáticas |
| 10 | Máquinas de Turing | Máquinas de Turing e limites |
| 11 | Variantes de máquinas de Turing e a máquina universal | Máquinas de Turing e limites |
| 12 | Hierarquia de Chomsky e os modelos correspondentes | Máquinas de Turing e limites |
| 13 | Indecidibilidade e o problema da parada | Máquinas de Turing e limites |
| 14 | Reduções, o teorema de Rice e o problema de Post | Máquinas de Turing e limites |
| 15 | Funções recursivas, cálculo lambda e equivalência de modelos | Fundamentos |
| 16 | Medindo recursos: tempo, espaço e notação assintótica | Complexidade |
| 17 | As classes P e NP e os verificadores | Complexidade |
| 18 | NP-completude: Cook-Levin e as reduções de Karp | Complexidade |
| 19 | PSPACE, EXPTIME e o teorema de Savitch | Complexidade |
| 20 | Aleatoriedade, aproximação e o estado de P versus NP | Complexidade |

### 🐉 Compiladores — 24 tópicos em seis trilhas

Do texto do programa ao código de máquina, com o Livro do Dragão como referência principal. Os laboratórios aceitam expressões regulares, gramáticas e programas digitados pelo aluno e executam os algoritmos passo a passo. O último tópico abre um compilador completo da linguagem didática Mini.

| # | Tópico | Trilha |
|---|--------|--------|
| 01 | O que um compilador faz: as fases | Visão geral |
| 02 | Um tradutor completo em uma página | Visão geral |
| 03 | Análise léxica: de caracteres a tokens | Análise léxica |
| 04 | Da expressão regular ao autômato mínimo | Análise léxica |
| 05 | Gramáticas: ambiguidade, recursão e fatoração | Análise sintática |
| 06 | FIRST e FOLLOW sem decorar | Análise sintática |
| 07 | Análise descendente e tabelas LL(1) | Análise sintática |
| 08 | Análise ascendente: empilhar e reduzir | Análise sintática |
| 09 | O autômato LR(0) e a tabela SLR | Análise sintática |
| 10 | LR(1), LALR e como tratar conflitos | Análise sintática |
| 11 | Erros de sintaxe e geradores de analisadores | Análise sintática |
| 12 | Tradução dirigida pela sintaxe | Semântica e código intermediário |
| 13 | Tabela de símbolos e escopos | Semântica e código intermediário |
| 14 | Verificação e inferência de tipos | Semântica e código intermediário |
| 15 | Código de três endereços e DAG | Semântica e código intermediário |
| 16 | Desvios, curto-circuito e remendo | Semântica e código intermediário |
| 17 | A pilha de execução e os registros de ativação | Execução e geração de código |
| 18 | Heap e coleta de lixo | Execução e geração de código |
| 19 | Geração de código de máquina | Execução e geração de código |
| 20 | Alocação de registradores | Execução e geração de código |
| 21 | Otimização: fazer o mesmo com menos | Otimização e projeto |
| 22 | Análise de fluxo de dados | Otimização e projeto |
| 23 | Laços, dominadores e SSA | Otimização e projeto |
| 24 | Um compilador inteiro, da fonte à execução | Otimização e projeto |

### 🧩 Lógica: Matemática, Computacional e Outras — 7 tópicos

Base para todas as outras: proposições, provas, circuitos e lógicas não clássicas, com verificador de fórmulas digitadas pelo aluno.

| # | Tópico | Trilha |
|---|--------|--------|
| 01 | Proposições e conectivos | Lógica proposicional |
| 02 | Tabelas-verdade e tautologias | Lógica proposicional |
| 03 | Equivalências e leis de De Morgan | Lógica proposicional |
| 04 | Quantificadores e predicados | Predicados e provas |
| 05 | Dedução natural e provas | Predicados e provas |
| 06 | Lógica computacional: portas e circuitos | Lógica computacional |
| 07 | Outras lógicas e o enigma dos cavaleiros | Outras lógicas |

### 🪶 undefined — 23 tópicos

Banco relacional do zero, em SQL, Python e Java. Nos tópicos de SQL, o aluno executa comandos em um SQLite que roda no navegador e cumpre missões.

| # | Tópico | Trilha |
|---|--------|--------|
| 01 | Conceitos de Banco de Dados Relacional | Banco de dados e SQL |
| 02 | Primeiros Passos com o SQLite | Banco de dados e SQL |
| 03 | DDL: Criando Tabelas e Tipos de Dados | Banco de dados e SQL |
| 04 | Restrições e Integridade | Banco de dados e SQL |
| 05 | CRUD (C): Inserindo Dados | Banco de dados e SQL |
| 06 | CRUD (R): Consultando Dados | Banco de dados e SQL |
| 07 | Relacionamentos e JOINs | Banco de dados e SQL |
| 08 | CRUD (U): Atualizando Dados | Banco de dados e SQL |
| 09 | CRUD (D): Removendo Dados | Banco de dados e SQL |
| 10 | Transações e ACID | Banco de dados e SQL |
| 11 | Índices e Plano de Execução | Banco de dados e SQL |
| 12 | Views e Triggers | Banco de dados e SQL |
| 13 | CRUD Completo em Python | Banco de dados e SQL |
| 14 | Segurança, Migrações e Boas Práticas | Banco de dados e SQL |
| 15 | Ambiente: JDK, IDEs e o Driver do SQLite | SQLite com Java |
| 16 | Conexão com o Banco: DriverManager e try-with-resources | SQLite com Java |
| 17 | CRUD (C): Inserindo com PreparedStatement | SQLite com Java |
| 18 | CRUD (R): ResultSet, Cursor e Paginação | SQLite com Java |
| 19 | CRUD (U e D): Atualizar e Remover | SQLite com Java |
| 20 | Transações em Java e Leitura dos Erros | SQLite com Java |
| 21 | Projeto Completo: Aplicação de Console | SQLite com Java |
| 22 | Depuração e Problemas Comuns | SQLite com Java |
| 23 | CRUD em Java com JDBC | SQLite com Java |

### 🛰️ undefined — 11 tópicos

Dos relógios lógicos ao consenso e à nuvem.

| # | Tópico | Trilha |
|---|--------|--------|
| 01 | Introdução a sistemas distribuídos: metas, modelos e falhas | Fundamentos |
| 02 | Arquiteturas e comunicação: RPC, mensagens e semântica de entrega | Fundamentos |
| 03 | Relógios e ordenação de eventos: happened-before, Lamport e vetorial | Fundamentos |
| 04 | Exclusão mútua e eleição de líder | Fundamentos |
| 05 | Replicação e modelos de consistência | Dados distribuídos |
| 06 | Consenso e tolerância a falhas: Paxos, Raft e FLP | Dados distribuídos |
| 07 | Transações distribuídas: commit em duas fases e sagas | Dados distribuídos |
| 08 | Particionamento, hash consistente e o teorema CAP | Dados distribuídos |
| 09 | Computação em nuvem: modelos de serviço, elasticidade e custo | Nuvem e operação |
| 10 | Containers, orquestração e microsserviços | Nuvem e operação |
| 11 | Serverless e padrões de resiliência | Nuvem e operação |

### 🤝 undefined — 9 tópicos

IA em cada etapa do ciclo de software, de DevOps a agentes e engenharia de contexto.

| # | Tópico | Trilha |
|---|--------|--------|
| 01 | Parte 1 · IA no ciclo inteiro: usar em tudo, com critério | Desenvolver com IA |
| 02 | Parte 2 · Engenharia de software e IA trabalhando juntas | Desenvolver com IA |
| 03 | Parte 4 · DevOps com IA | Desenvolver com IA |
| 04 | Parte 3 · Engenharia de software na AWS com IA | Operar com IA |
| 05 | Parte 5 · FinOps com IA | Operar com IA |
| 06 | Parte 6 · AIOps | Operar com IA |
| 07 | Parte 7 · IA com AWS | Operar com IA |
| 08 | Parte 8 · Agentes de IA: como funcionam e como ganham autonomia | Agentes e contexto |
| 09 | Parte 9 · Memória de IA, grafos de dependência e engenharia de contexto | Agentes e contexto |

---

## Como publicar no GitHub Pages

1. Faça o push deste repositório para o GitHub.
2. Vá em **Settings → Pages**.
3. Em *Source*, escolha **Deploy from a branch**; em *Branch*, escolha `main` e a pasta `/ (root)`.
4. Salve. Em poucos minutos o site estará em
   `https://<seu-usuario>.github.io/academic-hub/`.

Não é necessário nenhum passo de build.

---

## Estrutura do projeto

```
academic-hub/
├── index.html                       # página inicial do hub
├── mapa.html                        # mapa do curso: pré-requisitos, ligações entre disciplinas e percursos
├── assets/
│   ├── css/hub.css                  # design system (tema escuro, cards, tabelas, animações)
│   ├── css/laboratorios.css         # estilos dos laboratórios, das conexões e das leituras
│   └── js/
│       ├── data.js                  # catálogo de disciplinas e tópicos (fonte única de verdade)
│       ├── hub.js                   # cabeçalho, sumário, progresso, quiz, utilitários de canvas
│       ├── disciplina.js            # renderização das páginas de disciplina
│       ├── conexoes.js              # ligações entre tópicos, percursos e leituras comentadas
│       └── laboratorios.js          # motor dos laboratórios (passos, simuladores, SQL no navegador)
├── disciplinas/<slug>/              # uma pasta por disciplina (veja a tabela no início)
│   ├── index.html
│   ├── topicos/                     # uma página completa por tópico
│   └── exemplos…/                   # em algumas disciplinas: programas em C, CUDA, Java ou Python
├── ferramentas/verificar.js         # confere catálogo, links, conexões e leituras
├── ferramentas/testar-compiladores.js # compara o compilador Mini com e sem otimização, em programas sorteados
└── simuladores/
    ├── busca-cega-visual.html       # laboratório BFS × DFS em tela cheia
    └── busca-heuristica-visual.html # laboratório gulosa × A* em tela cheia
```

### Decisões de arquitetura

- **`assets/js/data.js` é a fonte única de verdade.** A home, as páginas de disciplina, o sumário lateral
  e a navegação “anterior / próximo” de cada tópico são construídos a partir dele.
- **Cada página de tópico guarda o próprio conteúdo e a própria animação.** Os laboratórios novos usam um motor
  comum (`laboratorios.js`), e a página só descreve os passos ou o cálculo.
- **`assets/js/conexoes.js` liga os temas.** A partir dele, cada tópico mostra o que ajuda ter visto antes, onde o
  tema reaparece e o que ler, com o trecho indicado e o motivo.
- **Progresso do aluno** fica em `localStorage`, apenas no navegador dele. Nada é enviado a servidor algum.
- **Acessibilidade:** a folha de estilo respeita `prefers-reduced-motion`; quem tem animações desativadas
  no sistema recebe as páginas sem movimento.

---

## Como acrescentar um novo tópico

1. Acrescente a entrada em `assets/js/data.js`, dentro da disciplina desejada:

   ```js
   { id: '17-meu-topico', titulo: 'Meu Tópico', icone: 'fa-star',
     resumo: 'Uma frase explicando o que o aluno vai aprender.',
     tags: ['Tag'], nivel: 'Intermediário', minutos: 15 }
   ```

2. Crie `disciplinas/<slug>/topicos/17-meu-topico.html` copiando a estrutura de um tópico existente.
   O essencial:

   ```html
   <html lang="pt-BR" data-root="../../../">
   <body data-topic="ia/17-meu-topico">
     <header id="ah-header"></header>
     <section><div id="ah-topic-hero"></div></section>
     <aside><nav id="ah-toc"></nav></aside>
     <main>
       <section id="ideia" data-toc="Título no sumário">…</section>
     </main>
     <div id="ah-topic-nav"></div>
     <footer id="ah-footer"></footer>
   ```

   O `hub.js` monta cabeçalho, hero, sumário, botão de conclusão, navegação e rodapé sozinho.
   Toda `<section>` com `id` e `data-toc` entra automaticamente no sumário lateral.

3. Em `assets/js/conexoes.js`, acrescente ao menos uma ligação e uma leitura para o tópico:

   ```
   ed/10 > ia/17 | por que o primeiro ajuda no segundo
   ia/17 aima=cap. 3: para que ler este trecho
   ```

4. Rode `node ferramentas/verificar.js`. Ele acusa página fora do catálogo, link quebrado, tópico sem ligação ou
   sem leitura e quantidade desatualizada neste README.

5. Para acrescentar uma **nova disciplina**, basta um novo objeto em `data.js` e uma cópia de
   `disciplinas/<slug>/index.html` com `data-disciplina="<id>"` no `<body>`.

---

## Componentes disponíveis

Classes do `hub.css` prontas para uso nas páginas:

| Classe | Uso |
|--------|-----|
| `ah-card` · `ah-card-hover` | Cartão padrão, com ou sem elevação no hover |
| `ah-badge` (`-emerald`, `-amber`, `-rose`, `-sky`, `-slate`) | Etiquetas coloridas |
| `ah-callout` (`-info`, `-ok`, `-warn`, `-tip`) | Caixas de destaque com ícone |
| `ah-code` + `.kw .fn .str .num .cm .ty` | Bloco de código com realce de sintaxe manual |
| `ah-table` | Tabela com cabeçalho fixo e hover |
| `ah-stage` | Palco escuro para canvas e SVG |
| `ah-quiz` + `ah-quiz-opt` + `ah-quiz-exp` | Quiz declarativo (o `hub.js` cuida do comportamento) |
| `ah-timeline` | Linha do tempo vertical |
| `ah-progress` | Barra de progresso |
| `ah-reveal` | Aparece ao entrar na viewport |

E do `hub.js`: `AH.canvas(id, draw)` (canvas com retina e resize), `AH.loop(el, step)`
(animação que pausa fora da tela), `AH.roundRect`, `AH.arrow`, `AH.clamp`, `AH.lerp`, `AH.rand`.

### Laboratórios

Com `laboratorios.css` e `laboratorios.js` na página, um laboratório é uma chamada sobre um `<div>`:

| Função | O que monta |
|--------|-------------|
| `LAB.passos(el, passos)` | Animação passo a passo; cada passo pode ter uma pergunta que precisa ser respondida para continuar |
| `LAB.sim(el, { controles, saida })` | Simulador: controles deslizantes, listas, textos e botões; `saida` devolve o que desenhar |
| `LAB.sql(el, { seed, missoes })` | SQLite no navegador, com missões conferidas automaticamente |

Os visuais prontos (caixas, tabela, linha do tempo, fluxo, código, gráfico de linhas e barras) estão descritos no
início de `laboratorios.js`. O laboratório de SQL baixa o SQLite de uma CDN; os demais não baixam nada.

---

## Créditos

Material de apoio das disciplinas de graduação, complementar ao repositório
[aulas-graduacao](https://github.com/luiscarlosjunior/aulas-graduacao).
