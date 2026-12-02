# C-Adventure

> 👉 **Jogue agora clicando aqui:** [https://c-adventure-azure.vercel.app/](https://c-adventure-azure.vercel.app/)

O **C-Adventure** é um jogo de plataforma 2D com clima universitário retrô criado para ensinar **lógica de programação e fundamentos da linguagem C** de forma prática e divertida. Em vez de só ler slides ou decorar sintaxe, você atravessa o campus, lê placas nos prédios, abre caixas de informação, responde desafios para equipar power-ups e derrota chefões em batalhas cronometradas.

---

## Como o projeto funciona por dentro (Front-end)

O front-end foi estruturado como uma **SPA (Single Page Application)** dividida em duas camadas bem separadas para manter o jogo fluido:

1. **Interface e Telas (React + TypeScript + Tailwind CSS):**
   - **Tela Inicial (`TitleScreen`):** apresenta a arte do campus, logotipo em SVG, resumo das regras (e modal detalhado de vidas, power-ups e combate), atalho para o Placar Global, áudio e controle de tela cheia.
   - **Mapa do Campus (`CampusMapScreen`):** exibe a trilha com os **8 cenários progressivos**, liberando a próxima fase conforme você conclui a anterior (salvando o progresso local no `localStorage`).
   - **HUD e Modais (`GameHud`, `QuestionAndInfoModals`, `EndModals`):** mostram vidas, progresso de Óculos VR (`X/10`), sequência para o Chip Neon (`X/3`), pontuação, cronômetro de *speedrun*, barra do chefão e modais acessíveis tanto por teclado quanto por toque.

2. **Motor do Jogo a 60 fps (HTML5 Canvas 2D + Web Audio API):**
   - A simulação roda isolada do ciclo de renderização do React, usando resolução lógica de **`1280×720`** (com escala `devicePixelRatio` até 2x).
   - **8 Cenários Progressivos + 160 Questões Rotativas:** cada fase corresponde a um módulo completo do roteiro de Introdução à Linguagem C (de `#include <stdio.h>` e `printf` até auditoria de bugs, Teste de Mesa e Teste Final). As perguntas são embaralhadas priorizando questões ainda não respondidas na sessão, e a ordem das 4 alternativas também muda a cada tentativa.
   - **Áudio Chiptune Procedural:** todas as **8 trilhas musicais** (uma por cenário) e os efeitos sonoros (pulo, impacto, acerto, erro, power-up e vitória) são sintetizados em tempo real via **Web Audio API**, sem depender de arquivos MP3 pesados.
   - **Adaptação Mobile:** detecção automática de dispositivos touch com controles virtuais na tela (`←`, `→` e `Pular`), toque direto nas placas dos prédios para abrir a explicação, uso de `100dvh` com *safe-areas* e entrada automática em **tela cheia** nos navegadores compatíveis para que a barra inferior do navegador não atrapalhe o jogo.

---

## Sprites e Assets que eu produzi e atribuí

Eu mesmo preparei e organizei o conjunto de assets visuais do projeto:

- **23 sprites PNG do personagem e equipamentos** (em `public/assets/aistudio/`):
  - **Frente (`3` sprites):** pose *idle* olhando para a câmera e 2 frames de animação sutil.
  - **Direita e Esquerda (`14` sprites — `7` por lado):** *idle*, ciclo de corrida em 4 frames, pose de agachamento/impulso na aterrissagem e pose de pulo.
  - **Power-ups acopláveis (`6` sprites):** **Óculos VR** (3 ângulos: frente, esquerda e direita) e **Microchip Neon** flutuante (3 ângulos).
  - Em vez de desenhar versões duplicadas do personagem com cada item, os acessórios são renderizados dinamicamente por cima do sprite atual usando **âncoras calibradas frame a frame** (`VR_ANCHORS` e `CHIP_ANCHORS`).
- **Arte de fundo da tela inicial:** ilustração de campus universitário ao entardecer (`src/assets/images/title_campus_keyart_1796173014015.jpg`).
- **Roteiro de estudos:** documento base em Markdown com os 8 módulos de linguagem C adaptado diretamente para as placas, caixas `[i]`, quests e chefões.

---

## Escolhas de movimento e game feel

Para o jogo não ficar travado nem "escorregadio", defini parâmetros clássicos de plataforma arcade:

- **Física direta e responsiva:** velocidade horizontal fixa (`310 px/s`), gravidade firme (`1950 px/s²`) e impulso vertical (`-755 px/s`), garantindo saltos previsíveis nas plataformas e nos pulos sobre os chefões.
- **Coyote Time (`0.10s`) e Jump Buffer (`0.12s`):** se o jogador apertar pulo uma fração de segundo depois de sair da beirada ou um pouco antes de tocar o chão, o pulo ainda é aceito — isso faz muita diferença na sensação de controle, principalmente no celular.
- **Micro-animações e impacto:** após `2.2s` parado, o personagem vira de frente para o jogador; ao cair no chão, exibe um breve frame de agachamento; ao acertar inimigos ou chefões, dispara *hitstop*, leve tremor de câmera (*screen shake*), partículas e textos flutuantes.
- **Sistema de progressão de combate:**
  - Você começa com **3 vidas**.
  - Acertar uma Caixa de Quest (`?`) equipa os **Óculos VR**, permitindo resistir a **2 danos** antes de perder uma vida (e a cada **10 óculos** você ganha **+1 vida**).
  - Acertar **3 Quests seguidas** equipa o **Chip Neon**, elevando a resistência para **3 danos**.
  - Cada chefão tem **5 de HP** e lança perguntas com limite de **10 segundos**; acertando, ele fica atordoado para você pular na cabeça dele.

---

## Por que Vercel e como salvo o Placar Global

### Por que escolhi a Vercel?
- **Deploy contínuo direto do GitHub:** cada `push` na branch principal já gera preview e publica em produção automaticamente.
- **Front-end + API no mesmo lugar:** a Vercel serve o build estático do Vite (`dist/`) e roda as **Serverless Functions** (`api/leaderboard.ts`) no mesmo domínio, evitando dor de cabeça com CORS ou manutenção de servidor dedicado 24/7.
- **Custo zero para começar:** o plano gratuito atende perfeitamente projetos educacionais e portfólios com ótimo desempenho.

### Como o Placar Global é salvo?
- Em produção, o endpoint `/api/leaderboard` conversa via **HTTP REST** com o **Upstash Redis**, conectado através do Marketplace/Storage nativo da própria Vercel (variáveis `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`, com suporte também ao padrão `KV_REST_API_*`).
- Cada registro enviado ao fim da partida passa por validação no servidor (nome sanitizado, limites válidos de pontuação, tempo e fases concluídas até 8) e é salvo em um Hash no Redis (`HSET` / `HGETALL`).
- Os resultados são ordenados por **maior pontuação** e **menor tempo total** (critério de desempate), mantendo o **Top 100** persistido (limpando excedentes com `HDEL`) e exibindo o **Top 50** no jogo.
- Para testar localmente sem precisar configurar Redis, o servidor de desenvolvimento (`server.ts` com Express) grava automaticamente em `data/leaderboard.json`.

---

## Tecnologias escolhidas e o motivo

| Tecnologia | Por que escolhi |
| :--- | :--- |
| **React 19 + TypeScript** | Organização clara das telas, modais e contratos de dados das 8 fases, reduzindo erros de tipagem no banco de 160 questões. |
| **Vite 8** | Build ultrarrápido e integração direta tanto com o ambiente local quanto com a Vercel. |
| **Tailwind CSS v4** | Estilização rápida, responsiva e consistente entre desktop e telas pequenas de celular. |
| **HTML5 Canvas 2D** | Controle total do loop de 60 fps, câmera lateral, colisões e desenho das âncoras dos sprites sem peso extra de engine externa. |
| **Web Audio API** | Trilha sonora retrô e efeitos leves gerados por código em osciladores, funcionando instantaneamente após o primeiro toque/clique. |
| **Vercel Serverless + Upstash Redis** | Persistência real e gratuita do Placar Global na nuvem sem precisar subir banco relacional nem servidor separado. |
| **Express + `tsx`** | Ambiente local simples na porta `3000` simulando a mesma API de placar da produção. |

---

## Referências

- **Clássicos de plataforma 2D (linha *Super Mario*):** blocos `?`, escudos equipáveis que absorvem hits extras, pulo na cabeça dos chefões durante janela de vulnerabilidade e mapa progressivo de fases.
- **Roteiro de Introdução à Linguagem C:** estrutura pedagógica completa em 8 módulos + Teste Final (`#include`, `printf`, variáveis/constantes, `scanf` e `&`, operadores `=` vs `==` e lógicos, `if`/`else`/`switch`, leitura de `char` e buffer `\n`, auditoria de programa de frete e Teste de Mesa).

---

## Desafios no percurso

- **Alinhamento dos equipamentos nos sprites:** calibrar manualmente as coordenadas (`x`, `y`, largura e altura) dos Óculos VR e do Microchip Neon para todas as poses (parado, andando, pulando e agachado nos dois sentidos).
- **Quebrar o conteúdo de C sem deixar o jogo cansativo:** transformar um roteiro técnico extenso em placas rápidas de ler no meio da fase e criar 160 perguntas progressivas com rotação aleatória.
- **Jogabilidade real no celular:** remover dicas exclusivas de PC no mobile, adicionar toque direto nas placas das paredes, evitar zoom acidental e resolver o problema da barra inferior dos navegadores móveis usando `100dvh`, *safe-areas* e Fullscreen API ao iniciar as fases.
- **Erro `ERESOLVE` no build da Vercel:** durante a publicação, o `npm install` da Vercel falhou por conflito de *peer dependency* entre `esbuild@^0.25.0` e `vite@8.4.x`, resolvido após analisar o log de build e atualizar para `esbuild@^0.28.0`.
- **Manter servidor local e serverless alinhados:** ao expandir o jogo de 5 para 8 fases, foi preciso atualizar a validação de `stagesCleared` tanto em `server.ts` quanto em `api/leaderboard.ts` para não rejeitar pontuações das fases 6 a 8.

---

## Transparência & Disclaimer

**Eu não escrevi o código**. O meu papel em todo o processo foi **organizar a ideia, orientar os requisitos, orquestrar as etapas, tomar as decisões técnicas e de produto incluindo a busca por custo zero, agi no fluxo do deploy, escolha e configuração do armazenamento do placar global, criar/atribuir os sprites e o roteiro de estudos, testar na prática e apontar os ajustes necessários**.

- **Tempo aproximado de trabalho com IA:** cerca de **8 a 12 horas** de trabalho iterativo (entre prototipagem, desenho/atribuição dos assets, adaptação do conteúdo de C, testes em desktop/mobile e publicação com placar global).
- **Iterações e correções até este commit:** aproximadamente **10+ rodadas de correções e refinamentos** (incluindo ajustes de HUD mobile, calibração de sprites, expansão de 5 para 8 cenários progressivos, banco de questões rotativas, correção de dependências na Vercel, testes da API com Upstash Redis e ajuste de tela cheia no celular).
- **IA utilizada:** Gemini 4 Hydrogen.

---

## Feedback, Bugs e Contato Profissional

Encontrou algum erro de lógica em alguma questão de C, bug de colisão ou tem uma sugestão de melhoria?
- Abra uma **Issue** aqui no repositório: [github.com/kakalpdev/c-adventure/issues](https://github.com/kakalpdev/c-adventure/issues)
- Ou entre em contato direto pelo e-mail: **kakalp.dev@gmail.com**

💼 **Aberto a oportunidades:** estou disponível para **freelas, contratos PJ ou vagas CLT** em tecnologia, produto, organização técnica e projetos digitais. Se curtiu a iniciativa ou quiser conversar sobre alguma oportunidade, manda uma mensagem!

---

### Licença e Direitos Autorais (Cópia Proibida · Inspiração Permitida)

**Copyright © 2026 [kakalpdev](https://github.com/kakalpdev) — Todos os direitos reservados.**
Veja os termos completos no arquivo [`LICENSE`](./LICENSE).

#### O que NÃO pode (Cópia Proibida)
- **Clonar e republicar:** copiar este repositório ou partes relevantes do código para subir como projeto próprio em portfólio, GitHub, Vercel ou qualquer hospedagem (mesmo trocando nome, logo ou paleta de cores).
- **Reutilizar assets e conteúdo:** copiar os sprites do personagem, Óculos VR, Microchip Neon, arte da tela inicial ou o banco de 160 questões prontas para outros projetos sem autorização expressa.
- **Comercializar ou redistribuir:** vender, empacotar ou distribuir cópias deste jogo ou dos arquivos fonte.

#### O que PODE (Inspiração Permitida)
- **Estudar e aprender:** ler o código para entender como funciona a integração entre React, HTML5 Canvas, Web Audio API, Vercel Serverless e Upstash Redis.
- **Se inspirar e criar do zero:** usar o conceito do **C-Adventure** (jogo de plataforma para aprender programação com placas, power-ups e chefões) como referência para construir o **seu próprio projeto do zero**, escrevendo seu próprio código, produzindo seus próprios sprites e criando suas próprias questões.
- **Jogar e contribuir com feedback:** divulgar o link oficial do jogo e abrir Issues com sugestões ou correções.

