# Fluxo Logística e Transportes — site institucional

Projeto de site institucional one-page, 100% estático (HTML + CSS + JS puros, sem dependências),
desenvolvido com direção de arte autoral para a Fluxo Logística e Transportes — Recife / PE.

Conceito visual: **MOVIMENTO · CONEXÃO · EFICIÊNCIA**
(rotas, linhas de percurso, continuidade e contraste entre áreas claras e escuras).

---

## 1. Como visualizar

O site é estático. Duas formas:

**a) Direto no navegador**
Abra `index.html` no navegador. Todos os arquivos são locais (fontes, imagens, CSS e JS),
então ele funciona inclusive com `file://` (as fontes locais carregam normalmente em Chrome/Edge/Firefox).

**b) Servidor local (recomendado para testar performance/SEO)**
```bash
cd fluxo
python3 -m http.server 4173
# abra http://localhost:4173
```

**c) Prévia autocontida (recomendada para revisão rápida)**
`fluxo-previa.html` é a mesma página com CSS, JS, fontes, imagens e vídeo embutidos em um único
arquivo (9,17 MB nesta revisão, incluindo o vídeo 720p). Abre em qualquer lugar, inclusive
dentro de visualizadores com sandbox, sem servidor. Para regerar após alterações:
`python3 build-previa.py`.

**Publicação:** qualquer hospedagem estática (Netlify, Vercel, Cloudflare Pages, Hostinger, cPanel…).
Basta enviar o conteúdo da pasta. Não há build, banco de dados nem dependências.

---

## 2. Estrutura de arquivos

```
fluxo/
├─ index.html                  # página completa (semântica + SEO + Open Graph + JSON-LD)
├─ css/styles.css              # design system completo (tokens, componentes, responsivo)
├─ css/v2.css                  # camada visual Antigravity, movimento e responsivo
├─ js/main.js                  # header, menu mobile, revelação, scrollspy, formulário → WhatsApp
├─ js/municipios.js            # base local IBGE com 27 UFs e 5.571 municípios
├─ js/v2.js                    # filtros, lightbox, etapas e movimento V2
├─ tests/                      # verificações opcionais em Chromium
├─ fluxo-previa.html          # prévia autocontida (arquivo único, gerado)
├─ build-previa.py            # script que gera a prévia
├─ PENDENCIAS.md              # o que precisa de confirmação da Fluxo
├─ favicon.ico / favicon.png      # ícones com o símbolo da logo da Fluxo
├─ robots.txt / sitemap.xml
├─ logo.png                    # arquivo original da logo, exatamente como fornecido
└─ assets/
   ├─ fonts/                   # Manrope + Inter self-hosted (woff2, subset latin/latin-ext)
   └─ img/
      ├─ logo-fluxo*.png       # logo recortada (sem redesenho, mesmas proporções)
      ├─ hero-truck-*.webp/jpg          # 1 · Hero — caminhão em rodovia
      ├─ empresa-cd-*.webp/jpg          # 2 · Empresa — centro de distribuição
      ├─ servicos-operacao-*.webp/jpg   # 3 · Serviços — movimentação de mercadorias
      ├─ diferenciais-rotas-*.webp/jpg  # 4 · Diferenciais — rotas/conexões (aérea noturna)
      ├─ frota-caminhoes-*.webp/jpg     # 5 · Frota — caminhões no pátio ao anoitecer
      ├─ frota-carregamento-*.webp/jpg  # 5b · Frota — carga e descarga na doca
      ├─ frota-armazem-*.webp/jpg       # 5c · Frota — armazenagem
      ├─ contato-recife-*.webp/jpg      # 6 · Contato — cena profissional no Recife
      ├─ og-fluxo-hero.jpg              # captura da hero em vídeo para compartilhamento (1200×630)
      ├─ og-fluxo.jpg                   # endereço anterior, atualizado com a mesma imagem
      └─ favicon-48.png, icon-192.png, apple-touch-icon.png
```

Cada imagem é entregue em WebP + JPEG e em 2–3 larguras, servidas por `<picture>` + `srcset`.
Imagens abaixo da dobra usam `loading="lazy"`; o hero é pré-carregado com `fetchpriority="high"`.

---

## 3. Identidade visual

| Token | Cor | Uso |
|---|---|---|
| Laranja | `#C7501D` | ações, destaques, palavras-chave, detalhes de rota |
| Verde | `#5BB540` | ícones de diferenciais, microdetalhes, confirmações |
| Grafite | `#252927` | seções escuras, rodapé, tipografia |
| Branco | `#FFFFFF` | respiro, formulário |
| Cinza-claro | `#F3F4F1` | seções de apoio, cards de serviço |

Tipografia: **Manrope** (títulos e chamadas, pesos 400–800) e **Inter** (textos, navegação,
formulários, dados técnicos, pesos 300–700). Ambas self-hosted em `assets/fonts`, com
`font-display: swap` e `preload` dos pesos críticos.

Elementos autorais: linhas de percurso (SVG) nas seções Serviços e Compromisso, "pulso" de rota
animado no rodapé do hero, numeração editorial dos serviços e dos pilares, mosaico assimétrico
na seção Frota e faixa institucional em grafite logo após o hero.

---

## 4. Formulário → WhatsApp (funcional, sem backend)

O envio **não simula** um servidor. O fluxo é:

1. Validação client-side dos campos obrigatórios: nome (com sobrenome), telefone (DDD + número,
   com máscara `(81) 98348-3187`), e-mail (regex), tipo de carga (select), origem e destino.
   Origem e destino usam um seletor de UF e um campo de cidade; as sugestões vêm da base local
   do IBGE em `js/municipios.js`, sem consultas externas em tempo de execução. A cidade fica
   bloqueada até a escolha do estado, é limpa quando a UF muda e só aceita um município da UF.
2. Feedback visual por campo: borda vermelha + mensagem específica; borda verde quando válido.
3. Se houver erro, a página foca e rola até o primeiro campo inválido e informa no bloco de status
   (`role="status"`, `aria-live="polite"`).
4. Com tudo válido, é montada uma mensagem organizada (nome, empresa, telefone, e-mail, tipo de
   carga, origem, destino, informações adicionais) e codificada com `encodeURIComponent`
   (acentos e espaços corretos). O link `https://wa.me/5581983483187?text=…` é aberto em nova aba.
5. Um link de contingência aparece no status, para o caso de o navegador bloquear pop-ups.

O formulário usa o número no atributo `data-wa` (`5581983483187`). Os links diretos dos serviços
e de contato ficam no `index.html` e também precisam ser atualizados caso o número mude.
Cada serviço abre o link oficial `wa.me` com uma mensagem própria, já codificada em UTF-8.
O formulário e os links abrem uma conversa para revisão e envio pelo usuário: não enviam mensagens
automaticamente e não utilizam a API WhatsApp Business Platform, que exige uma integração de servidor.

**Contatos implementados:** WhatsApp `+55 81 98348-3187` (`https://wa.me/5581983483187`),
e-mail `fluxolog.rec@gmail.com` (`mailto:` com assunto e mensagem de orçamento pré-preenchidos),
localização `Recife, Pernambuco, Brasil`.

---

## 3b. Versões da logo
`assets/img/logo-fluxo*.png` são recortes do **arquivo original, sem redesenho**.
`assets/img/logo-fluxo-branca*.png` é a mesma arte com as letras, o descritivo e as linhas
convertidos em branco, **preservando o globo verde** — usada no cabeçalho sobre o hero escuro
e no rodapé. Nada foi redesenhado, reposicionado ou reescalado: só a cor das letras mudou.

## 4b. Refinos desta revisão
- Scrim da seção Diferenciais recalibrado (a foto estava quase invisível) e cards com leve véu para legibilidade.
- Imagem de Diferenciais refeita: rodovia ao anoitecer com um caminhão, no lugar do emaranhado neon.
- Imagem de Frota refeita: caminhões cab-over realistas, sem emblemas e sem deformações.
- Rodapé do hero sem repetição da localização (já presente no topo), mais respiro vertical.
- Foto da seção Contato com scrim próprio, zoom sutil no hover e legenda de crédito.
- Tipografia com `text-wrap: balance/pretty`, escala de títulos reequilibrada e eyebrow mais refinado.
- Barrinha de progresso de leitura (2px, laranja→verde) como detalhe de acabamento.
- E-mail de orçamentos atualizado para `fluxolog.rec@gmail.com`, com assunto e mensagem
  automática no `mailto:`.
- Cartão de eixos do hero e botão de pausa do vídeo removidos.
- Conteúdo do hero centralizado no mobile, incluindo título, texto, botões e linha de cobertura.
- Numeração dos Diferenciais mantida dentro dos cartões no mobile.
- Formulário com seleção de UF e sugestão/validação de cidades brasileiras pela base local do IBGE.
- Prévia da mensagem removida do formulário; o texto do WhatsApp é gerado apenas no envio.
- Imagem de Open Graph atualizada com uma captura da hero V2 atual.
- Hover de “Falar com um especialista” corrigido: fundo branco e texto escuro agora usam
  a mesma camada, sem perda de contraste.
- Texto “Falar no WhatsApp” do botão flutuante corrigido no hover, sem corte pela largura do ícone.
- Revelação da Frota corrigida: contêineres observados sem depender da área visível do
  `clip-path`, com fallback de rolagem para evitar imagens permanentemente ocultas.

## 4c. Camada V2 (redesign e movimento)

A v2 mantém o HTML, o conteúdo e as funcionalidades da v1 e adiciona duas camadas isoladas,
carregadas depois do design system original:

- `css/v2.css` — novo sistema visual: contraste alto (tinta `#101614`, papel `#f7f6f1`,
  laranja `#ff5b24`, verde-lima `#c9f27b`), tipografia editorial com escala maior,
  textura de grade sutil, cantos arredondados, cartões com hover/press e hierarquia
  numerada nas seções (`01 / 06` ... `06 / 06`). Neutraliza os "painéis de tela cheia"
  da geração anterior (`display: contents`) para que a leitura volte a ser contínua.
- `js/v2.js` — movimento com propósito: stagger de 60 ms nas entradas em grupo,
  índice de serviços que acompanha o serviço visível, barras de progresso nas etapas
  do compromisso, navegação lateral por seções e parallax decorativo do hero
  (interpolação suave, apenas em ponteiro fino).
- Interações completas: filtros de serviços sincronizados com o índice, lightbox com foco
  preso e fundo inerte e indicador de campos válidos. A mensagem do WhatsApp é gerada
  apenas quando o visitante envia o formulário.

Elementos novos: faixa institucional em marquee contínuo e rail lateral de navegação.
O cartão de eixos e o botão de pausa do vídeo foram removidos a pedido da Fluxo.

Decisões de movimento seguem as skills `emil-design-eng`, `animate` e
`find-animation-opportunities` de `emilkowalski/skills`: apenas `transform`/`opacity`
(com `clip-path` nas revelações de imagem), curvas customizadas
(`--v2-ease-out`, `--v2-ease-in-out`), entradas em `ease-out`, feedback de pressão em
`scale(0.97)`, transições de UI abaixo de 300 ms, hover protegido por
`@media (hover: hover) and (pointer: fine)` e `prefers-reduced-motion` com versão
mais gentil (sem movimento de posição). Nenhuma ação de teclado é animada.

## 5. Acessibilidade e movimento

- HTML semântico, um único `<h1>`, hierarquia de headings coerente.
- Skip link, foco visível (`:focus-visible`), navegação completa por teclado.
- Menu mobile com `aria-expanded`, foco preso dentro do painel, fechamento por `Esc` e
  devolução do foco ao botão.
- Filtros de serviços com `aria-pressed` e índice sincronizado.
- Lightbox com `aria-modal`, foco preso, fundo inerte, fechamento por `Esc` e devolução
  do foco ao controle de origem; vídeo do hero sem controle de pausa/reprodução.
- `prefers-reduced-motion`: desativa animações de entrada, transições, rolagem suave e
  transformações de hover/press.
- Ícones SVG com `aria-hidden` (decorativos) e textos alternativos descritivos nas imagens.

## 6. SEO e desempenho

- `<title>`, meta description, canonical, Open Graph e Twitter Card.
- JSON-LD `LocalBusiness` com localidade, área de atendimento e contatos, sem endereço ou horários não confirmados.
- `robots.txt` + `sitemap.xml`. Confirme o domínio definitivo antes de publicar; Google e redes sociais podem levar tempo para atualizar títulos e prévias em cache.
- Zero bibliotecas externas, zero requisições a terceiros (fontes e imagens locais).
- Carga inicial medida: ~570 KB com cache desativado (CSS + JS + fontes + imagem do hero).

---

## 7. Pontos que dependem de confirmação da Fluxo

Ver a lista entregue no chat e o arquivo `PENDENCIAS.md`.

### Teste de responsividade (opcional)

Com Node.js, um navegador Chromium e o servidor local ativo, instale `playwright-core`
para desenvolvimento (`npm install --no-save --no-package-lock playwright-core`) e execute:

```bash
CHROMIUM_PATH=/caminho/para/chromium node tests/test_mobile.js
CHROMIUM_PATH=/caminho/para/chromium node tests/test_empresa.js
CHROMIUM_PATH=/caminho/para/chromium node tests/test_secoes.js
CHROMIUM_PATH=/caminho/para/chromium node tests/test_navegacao.js
```

O teste cobre larguras de celulares e tablets, inclusive paisagem, navegação do menu,
validação real do formulário, seleção de UF, filtragem e troca das cidades, indicador de campos
válidos, ausência da prévia pública e preparação da URL do WhatsApp. O teste de Quem somos confere a introdução e
a imagem em resoluções comuns de desktop, garantindo que a ficha institucional permaneça
abaixo, sem comprimir o conteúdo. O teste de seções verifica a grade 3×2 dos serviços,
o breakpoint do contato, legibilidade, hover do CTA do hero, ausência de rolagem horizontal,
movimento reduzido, sincronização do filtro/índice, foco e inércia da lightbox, revelação da Frota, ausência
dos controles removidos e links de e-mail pré-preenchidos. O teste de navegação verifica a
rolagem livre, a visibilidade do botão e o
formulário com e sem JavaScript. `SITE_URL` pode ser usada para apontar para outra URL;
por padrão é `http://localhost:4173`. O site em produção continua sem dependências.

### Validação desta rodada

Em 26/11/2026, a versão final foi verificada em Chrome headless em nove larguras efetivas
entre 500 e 1904 px, incluindo paisagem, tablet e desktop. Foram conferidos overflow,
imagens, erros de JavaScript, formulário, filtros, lightbox, e-mail, revelação da Frota e
ausência dos controles removidos. A prévia autocontida passou pelo mesmo harness em
500 e 1350 px. Capturas de hero e Frota foram revisadas em desktop, mobile e sem JavaScript.
O Chrome headless do Windows impõe um viewport mínimo de 500 px nesta máquina; por isso,
os testes Playwright oficiais acima foram ampliados para cobrir também 320–480 px, mas não
foram executados aqui porque o shell não possui Node.js/Playwright instalado.
