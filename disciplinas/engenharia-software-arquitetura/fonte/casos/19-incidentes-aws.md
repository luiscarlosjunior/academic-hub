title: Incidentes na AWS: investigar, corrigir e escrever o post-mortem
desc: Seis incidentes de nuvem investigados passo a passo: disco cheio, reinício em laço, memória insuficiente, endpoint de S3, confiança OIDC e IP que mudou, com método de triagem, simulações e modelo de post-mortem.
icon: fa-truck-medical
favicon: 🚑
topic: dsa/19-incidentes-aws
disciplina: design-system-aws
nome_disciplina: AWS na Prática
---

## Visão geral {fa-eye}

Diagramas mostram a nuvem funcionando. Esta aula mostra a nuvem **falhando** e como descobrir por quê. São seis incidentes de um sistema fictício de agenda para clínicas, com uma API em contêiner no EC2, banco no RDS, telas no S3 com CloudFront e publicação pelo GitHub Actions.

> [!info] Sobre os casos
> Empresa, identificadores, datas e valores são fictícios. Os mecanismos descritos são do comportamento documentado dos serviços.

Ao final, você deverá ser capaz de:

- separar sintoma, causa imediata e causa raiz;
- usar métricas de recurso para descartar hipóteses;
- buscar a evidência do lado que **recusou** a operação;
- escrever um post-mortem que muda alguma coisa.

:::mapa

## 1. Método antes de comando {fa-compass}

Sob pressão, a tendência é agir na primeira hipótese: "a máquina está lenta, aumente a máquina". Gregg (2013) propõe o método **USE**: para cada recurso, verifique utilização, saturação e erros. Ele obriga a olhar CPU, memória, disco e rede antes de escolher um culpado.

:::mermaid
flowchart LR
    S["Sintoma<br/>o que a pessoa viu"] --> L["Linha do tempo<br/>o que mudou antes?"]
    L --> H["Hipóteses<br/>pelo menos duas"]
    H --> E["Evidência que<br/>derruba uma delas"]
    E --> C["Correção"]
    C --> V["Verificação<br/>o sintoma sumiu?"]
    V --> P["Post-mortem"]
    E -.-> H
:::

O programa a seguir aplica a ideia a quatro situações que o usuário descreveria do mesmo jeito: "está travado".

:::run casos/incidentes/01-triagem.py

> [!tip] O par que mais ensina
> **CPU baixa com muita leitura de disco** sugere falta de memória: o sistema usa o disco como memória, e o processador fica esperando. **CPU alta com disco parado** sugere laço ou trava no código. Olhar só um dos números leva à conclusão errada.

:::quiz CP-19-01 | 2 | triagem
P: Uma verificação de código que leva 2 minutos no seu computador demora 3 horas na máquina de build. A CPU fica em 5% e o disco lê sem parar. Qual é a hipótese mais forte?
A) Faltam processadores.
B) Os créditos de CPU acabaram.
*C) Falta memória, e a máquina está paginando para o disco.
D) O código entrou em laço infinito.
X: Falta de CPU ou de créditos apareceria como processador saturado ou limitado, com o disco calmo. Compare também o pico de memória do processo com a memória da máquina.
:::

## 2. Caso 1: não há espaço no disco {fa-hard-drive}

**Sintoma.** A publicação falha com a mensagem genérica "script terminou com código 1". No log da máquina: `no space left on device`, durante o `docker pull`.

**Primeira tentativa, sem efeito.** A equipe trocou o tipo da instância por um maior. O erro continuou, porque tipo de instância define CPU e memória. O disco é um volume EBS à parte.

**Segunda tentativa, também sem efeito.** A equipe aumentou o volume no console. O sistema continuou mostrando o tamanho antigo, porque há três camadas:

:::passos
1. volume EBS             aws ec2 modify-volume ...
2. partição               sudo growpart /dev/nvme0n1 1
3. sistema de arquivos    sudo xfs_growfs -d /
conferir                  df -h /
===
0 | O volume | O console altera só esta camada. O sistema operacional recebe um disco maior, com a mesma partição dentro.
1 | A partição | `growpart` estica a partição até o fim do volume. Confira os nomes com `lsblk`, pois eles variam.
2 | O sistema de arquivos | Só agora o Linux enxerga o espaço. Em XFS usa-se `xfs_growfs`; em ext4, `resize2fs`.
3 | A conferência | O número que importa é o do `df`, na máquina certa.
:::

**Causa raiz.** Nada removia as imagens antigas. Cada publicação deixava uma para trás, e o `pull` ainda precisa de espaço para a camada compactada e para a extraída ao mesmo tempo.

:::run casos/incidentes/02-disco-docker.py

**Correção.** Remover imagens sem uso **antes** do `pull`, limitar o tamanho dos logs dos contêineres e criar um alarme de disco. Em instâncias EC2, a métrica de espaço em disco não vem pronta: ela exige o CloudWatch Agent.

> [!warn] Confirme em que máquina você está
> Parte do tempo foi gasta examinando a máquina de build, que tinha espaço, enquanto a cheia era a da API. Antes de qualquer diagnóstico, compare o id da instância com o que aparece na publicação que falhou.

:::quiz CP-19-02 | 1 | disco
P: O volume EBS passou de 8 para 30 GB no console, mas `df -h` ainda mostra 8 GB. O que falta?
A) Trocar o tipo da instância.
*B) Expandir a partição e o sistema de arquivos dentro da máquina.
C) Criar um novo bucket no S3.
D) Apagar o volume e recomeçar.
X: O console altera a camada do volume. A partição e o sistema de arquivos continuam com o tamanho antigo até serem expandidos.
:::

## 3. Caso 2: o pico que não era de usuários {fa-arrows-spin}

**Sintoma.** Às 18h30 a CPU vai a 100%, o escalonamento automático cria outra máquina e o cliente comenta que "muita gente deve ter entrado".

**Evidência.** O banco estava a 5%. Se o pico fosse de usuários, ele subiria junto. A rede mostrava um volume de entrada alto, compatível com o download de uma imagem. A linha do tempo trazia uma publicação às 18h32.

**Causa raiz.** A versão nova exigia uma migração ainda não aplicada. A aplicação parava ao conferir o esquema, o Docker a reiniciava, e cada partida consumia toda a CPU. A verificação de saúde da publicação só procurava o estado `exited`; em laço, o contêiner aparece como `restarting`, e o script esperou o tempo máximo antes de desistir.

**Correção.** Aplicar a migração como etapa anterior e bloqueante, fazer a verificação falhar já no segundo reinício e registrar o motivo da parada na primeira linha do log.

> [!tip] Cruze duas métricas que deveriam andar juntas
> Usuários geram requisições, consultas e tráfego de saída. Se só a CPU subiu, procure algo que acontece dentro da máquina.

## 4. Caso 3: o endpoint que fechou uma porta {fa-door-closed}

**Sintoma.** Depois de uma mudança de rede feita para baratear o tráfego de imagens, a publicação passa a falhar com `AccessDenied` no `s3:GetObject`. Ninguém mexeu nas permissões da máquina.

**Mecanismo.** Um *gateway endpoint* de S3 acrescenta uma rota para os endereços do S3. Ela é mais específica que a rota padrão da internet, então **todo** o tráfego de S3 da sub-rede passa pelo endpoint e fica sujeito à política dele. O ECR guarda as camadas das imagens em um bucket da própria AWS, e a política do endpoint só liberava os buckets da empresa.

:::mermaid
flowchart LR
    M["Máquina<br/>docker pull"] --> R{"Tabela de rotas"}
    R -->|"destino S3: rota específica"| EP["Gateway endpoint<br/>com política"]
    R -->|"demais destinos: 0.0.0.0/0"| IGW["Internet gateway"]
    EP -->|permitido| B1["Buckets da empresa"]
    EP -->|"negado: fora da lista"| B2["Bucket de camadas do ECR"]
:::

**Correção.** Incluir na política o bucket de camadas do ECR da região, cujo nome está na documentação, e listar os demais acessos feitos por serviços da AWS, como repositórios do sistema operacional e agentes.

**Lição.** Um recurso de rede pode mudar o caminho de tráfego que já funcionava. Antes de criar um endpoint, liste **quem usa** aquele serviço na sub-rede, inclusive o que não é da sua aplicação.

:::quiz CP-19-03 | 3 | rede
P: Por que o `docker pull` passou a falhar, se a rota para a internet continuou existindo?
A) Porque o internet gateway foi apagado.
*B) Porque a rota do endpoint para os endereços do S3 é mais específica que 0.0.0.0/0 e passou a ser escolhida, com uma política que não liberava aquele bucket.
C) Porque o Docker não funciona com endpoints.
D) Porque o ECR não usa o S3.
X: O roteamento escolhe a rota mais específica. O ECR guarda as camadas no S3, e o tráfego foi desviado para o endpoint.
:::

## 5. Caso 4: "não autorizado", e tudo parecia certo {fa-id-badge}

**Sintoma.** A primeira publicação de um repositório novo falha com `Not authorized to perform sts:AssumeRoleWithWebIdentity`. A função existe, o provedor está cadastrado e o nome do repositório confere.

**Onde estava a resposta.** O log do GitHub só diz "não autorizado". O **CloudTrail**, do lado de quem recusou, registra a tentativa com a identidade recebida:

```
a função exigia:  repo:clinica-exemplo/agenda:environment:producao
o token trazia:   repo:clinica-exemplo@1001/agenda@2002:environment:producao
```

O GitHub passou a incluir ids imutáveis da organização e do repositório no campo `sub`. Segundo a documentação, o formato é o padrão em repositórios criados após 15 de julho de 2026 e também passa a valer nos que forem renomeados ou transferidos depois dessa data. O motivo é de segurança: se um nome for abandonado e registrado por outra pessoa, o id não coincide.

:::run casos/incidentes/03-confianca-oidc.py

A lista com os dois formatos exatos resolve sem afrouxar. O curinga largo também "resolve", e abre a produção para qualquer branch e até para outra organização com nome parecido.

> [!warn] A correção mais rápida pode ser a pior
> Diante de um "não autorizado", trocar a regra por um `*` faz o erro sumir. Descubra primeiro qual valor chegou e libere exatamente esse.

:::quiz CP-19-04 | 2 | diagnóstico
P: Um serviço recusa sua chamada com uma mensagem genérica. Onde procurar primeiro o motivo exato?
A) No código de quem chamou.
*B) No registro de quem recusou, como o CloudTrail no caso do IAM e do STS.
C) No painel de custos.
D) No histórico de commits.
X: Quem recusa sabe qual condição falhou e o que recebeu. Quem chama costuma receber só o resultado, sem detalhes, por segurança.
:::

## 6. Caso 5: o painel morreu depois de um religamento {fa-plug-circle-xmark}

**Sintoma.** A tela administrativa carrega, mas nenhuma chamada responde. O pipeline mostra a última publicação em verde.

**Causa raiz.** A máquina havia sido parada e ligada de novo. O IP público automático de uma instância muda nesse processo, e o CloudFront ainda apontava para o endereço antigo. Alguém tinha resolvido isso antes, reservando um Elastic IP, mas a mudança existia só no template da máquina de uma pessoa. A publicação seguinte, feita a partir do repositório, desfez a correção.

**Correção.** Levar o endereço fixo para o template versionado e, quando o orçamento permitir, colocar um balanceador entre a CDN e as máquinas.

**Lições.** Infraestrutura fora do repositório é provisória, mesmo que funcione. E "pipeline verde" quer dizer que as etapas **executadas** passaram: a etapa de publicação pode ter sido pulada.

## 7. Caso 6: o alarme que ninguém recebeu {fa-bell-slash}

**Sintoma.** Um incidente durou horas, embora existissem oito alarmes configurados.

**Causa raiz.** Os alarmes publicavam em um tópico do SNS **sem nenhum assinante confirmado**. A inscrição por e-mail só vale depois que a pessoa clica no link de confirmação.

**Correção.** Inscrever e confirmar os destinatários, e **disparar um alarme de propósito** a cada trimestre. Um alerta que nunca foi testado é uma suposição.

## 8. Criar a pilha do zero: erros em sequência {fa-layer-group}

Ao criar uma pilha no CloudFormation pela primeira vez, os erros aparecem um de cada vez, e cada tentativa custa minutos. Vale conferir antes:

| Mensagem | Causa | Prevenção |
|---|---|---|
| `mapping values are not allowed` | YAML com dois-pontos sem aspas ou recuo errado | `cfn-lint` no computador |
| O bucket já existe | O nome é global, e a pilha não adota recursos existentes | Receber o bucket por parâmetro ou importar |
| `not authorized to perform` | Falta uma ação indireta, como `Describe*`, marcação ou `iam:PassRole` | Função de implantação revisada por serviço |
| Descrição inválida no *security group* | Acentos e símbolos não aceitos | Texto simples, sem acento |
| `ROLLBACK_COMPLETE` | A primeira criação falhou e a pilha não aceita atualização | Apagar a pilha vazia e recriar |
| Senha do banco recusada | O parâmetro guardado não atende à regra do serviço | Validar parâmetros antes de publicar |

## 9. O post-mortem {fa-file-signature}

Allspaw (2012) defende o post-mortem **sem culpados**: se a pessoa teme punição, ela omite justamente o detalhe que evitaria a repetição. O livro de SRE do Google dedica um capítulo ao tema.

```
Título:        Publicações falharam por disco cheio
Impacto:       2 h sem publicar; nenhuma indisponibilidade para o usuário
Linha do tempo: 14h02 primeira falha · 14h40 troca de instância (sem efeito) · ...
Causa raiz:    imagens antigas nunca eram removidas
O que ajudou:  o log da máquina trazia a mensagem exata
O que atrapalhou: a ferramenta de publicação mostrava só "código 1"
Ações:         [dono, prazo] limpeza antes do pull
               [dono, prazo] alarme de disco em 80%, testado
Como saberemos: 30 publicações seguidas sem intervenção
```

> [!tip] Teste das ações
> "Ter mais atenção" não é uma ação. Se a mesma pessoa, cansada, às 18h de sexta, puder repetir o erro, a ação ainda não resolveu.

## 10. Exercícios {fa-pen-ruler}

:::exercicio CP-19-E1 | 2 | hipóteses
Uma API responde em 90 ms durante o dia. Todo dia às 3h ela passa de 4 s por vinte minutos. Liste três hipóteses e uma evidência capaz de derrubar cada uma.
:::gabarito
(1) Uma tarefa noturna disputa o banco: derruba-se vendo que não há tarefa nesse horário ou que a CPU e o disco do banco não mudam. (2) A janela de backup afeta o armazenamento: compare com o horário configurado e com a latência de disco. (3) Um robô externo faz muitas requisições: derruba-se se a contagem não sobe. A resposta forte propõe evidências que possam **negar** a hipótese, e não só confirmá-la.
:::

:::exercicio CP-19-E2 | 3 | post-mortem
Escreva o post-mortem do caso 5 com cinco linhas de linha do tempo e três ações. Pelo menos uma ação deve impedir que outra correção fique só no computador de alguém.
:::gabarito
Uma linha do tempo possível: máquina parada; máquina religada com outro IP; painel sem resposta; publicação verde sem efeito; endereço fixo restaurado. Ações: colocar o Elastic IP no template do repositório; criar uma verificação periódica de *drift* da pilha com aviso ao time; criar um teste externo que chama a API pelo endereço público a cada cinco minutos. A segunda ação trata a causa organizacional: alteração fora do repositório.
:::

## 11. No mercado de trabalho {fa-briefcase}

Vagas de SRE, DevOps e plataforma costumam incluir uma entrevista de *troubleshooting*: o entrevistador descreve um sintoma e responde às suas perguntas. O que conta é a ordem das perguntas e a disposição de descartar a própria hipótese. Um portfólio com dois post-mortems bem escritos de projetos pessoais mostra isso melhor que uma lista de serviços.

**Para pesquisar:** método USE, *crash loop*, *swap*, *longest prefix match*, CloudTrail *event history*, *drift detection*, *blameless post-mortem*.

## Resumo da aula {fa-square-check}

- O sintoma é igual em causas diferentes; duas métricas cruzadas separam as hipóteses.
- Tipo de instância não muda o disco; aumentar o disco envolve três camadas.
- Rotas específicas desviam tráfego que já funcionava.
- A evidência está do lado que recusou.
- Correção fora do repositório será desfeita. Alarme não testado não existe.

## Referências {fa-book}

**Acadêmicas e livros**

- BEYER, B. et al. (ed.). *Site Reliability Engineering*. Sebastopol: O'Reilly, 2016. [Capítulo sobre diagnóstico](https://sre.google/sre-book/effective-troubleshooting/) e [capítulo sobre post-mortem](https://sre.google/sre-book/postmortem-culture/)
- GREGG, B. Thinking methodically about performance. *Communications of the ACM*, v. 56, n. 2, p. 45–51, 2013. [Método USE](https://www.brendangregg.com/usemethod.html)

**Prática e mercado**

- ALLSPAW, J. Blameless postmortems and a just culture. *Etsy Code as Craft*, 2012.
- AWS. *Expandir o sistema de arquivos após aumentar o volume*. [docs.aws.amazon.com](https://docs.aws.amazon.com/ebs/latest/userguide/recognize-expanded-volume-linux.html)
- AWS. *Amazon ECR e endpoints de VPC*. [docs.aws.amazon.com](https://docs.aws.amazon.com/AmazonECR/latest/userguide/vpc-endpoints.html)
- AWS. *Solução de problemas do CloudFormation*. [docs.aws.amazon.com](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/troubleshooting.html)
- AWS. *Histórico de eventos do CloudTrail*. [docs.aws.amazon.com](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html)
- DOCKER. *docker system prune*. [docs.docker.com](https://docs.docker.com/reference/cli/docker/system/prune/)
- GITHUB. *Referência de OpenID Connect*. [docs.github.com](https://docs.github.com/en/actions/reference/security/oidc)
