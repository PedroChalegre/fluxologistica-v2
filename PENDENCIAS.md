# Pendências — informações que precisam de confirmação da Fluxo

Tudo o que está publicado no site foi escrito apenas com o que o briefing informa.
Nada de clientes, depoimentos, certificações, prêmios, anos de experiência, quantidade de
veículos, volume de entregas, percentuais, prazos garantidos ou índices de eficiência foi
inventado. Os pontos abaixo são os que a empresa precisa confirmar ou fornecer para que o
site fique 100% completo.

## 1. Dados cadastrais e institucionais
- [ ] Razão social e CNPJ (o rodapé hoje traz apenas "Fluxo Logística e Transportes · Recife, PE").
- [ ] Endereço completo da base (rua, número, bairro, CEP) — hoje consta só "Recife, Pernambuco, Brasil".
- [ ] Ano de fundação / tempo de atuação (não mencionado em nenhum texto do site).
- [ ] Missão, visão ou posicionamento oficial, caso exista um texto institucional aprovado.
- [ ] Quantidade de colaboradores, veículos ou área de armazenagem — só serão publicados se a empresa quiser e confirmar.

## 2. Contatos e canais
- [ ] Confirmar se `+55 81 8348-3187` é WhatsApp e/ou telefone fixo (o número tem 8 dígitos após o DDD; hoje aparece como WhatsApp, com link `wa.me/558183483187`).
- [ ] Existe outro telefone comercial, ramal ou horário de atendimento? (hoje nenhum horário é informado).
- [x] Endereço de orçamentos definido pela Fluxo: `fluxolog.rec@gmail.com`. Os links `mailto:` já abrem com assunto e mensagem automática.
- [ ] Há Instagram, LinkedIn ou outro perfil oficial para incluir no rodapé e no JSON-LD?
- [ ] O formulário deve continuar indo para o WhatsApp ou a empresa quer também receber por e-mail (ex.: Formspree/backend próprio)?

## 3. Domínio, hospedagem e SEO
- [ ] Confirmar o domínio definitivo. O site foi construído assumindo `https://fluxologistica.com.br/` em canonical, Open Graph, `sitemap.xml`, `robots.txt` e JSON-LD. Se for outro (ex.: `.com`, subdomínio Netlify), é preciso atualizar esses pontos.
- [ ] Enviar a logo em vetor (**SVG, AI, EPS ou PDF**). O arquivo fornecido é PNG 1280×731 e foi usado exatamente como está; o vetor garante nitidez máxima em telas 4K.
- [ ] Existe versão da logo para fundo escuro? Hoje o cabeçalho e o rodapé usam o arquivo original com filtro CSS de branqueamento (preserva forma e proporções), o que é a alternativa visualmente correta sem alterar a arte.
- [x] Domínio de e-mail definido: o `mailto:` usa `fluxolog.rec@gmail.com`.

## 4. Operação e serviços
- [ ] Confirmar quais modalidades realmente são oferecidas hoje (as seis do briefing: transporte de cargas, entregas expressas, logística integrada, distribuição urbana, armazenagem e cargas especiais).
- [ ] A Fluxo possui frota própria ou opera com agregados/parceiros? Isso muda a redação da seção "Frota e operações" (hoje as imagens estão identificadas como ilustrativas, sem afirmar propriedade).
- [ ] Regiões efetivamente atendidas (todas as regiões? apenas Nordeste + Sudeste? rotas específicas?). Hoje o texto fala em "cobertura nacional, conforme o trecho e a demanda", sem detalhar.
- [ ] A empresa possui estrutura própria de armazenagem? Se sim, enviar fotos reais do galpão.
- [ ] Existem licenças/credenciamentos aplicáveis (ex.: transporte de produtos perigosos, MOPP, SASSMAQ, seguro de carga)? Nada foi citado no site porque não há confirmação.
- [ ] Condições comerciais que possam ser publicadas (prazo médio de resposta, política de coleta, formas de pagamento).

## 5. Imagens
- [ ] As 7 imagens do site foram produzidas para este projeto em linguagem publicitária comum (luz, cor, enquadramento). Elas são **ilustrativas** e assim estão identificadas na seção Frota.
- [ ] Enviar fotos reais da operação (frota, docas, armazém, equipe) para substituir as ilustrativas e ganhar autenticidade — basta trocar os arquivos em `assets/img` mantendo os nomes.
- [ ] Se forem enviadas fotos reais, confirmar autorização de uso de imagem das pessoas fotografadas.

## 6. Conteúdo e conformidade
- [ ] Aprovar os textos institucionais das seções Empresa, Compromisso e Diferenciais (foram escritos com base no briefing, sem dados numéricos).
- [ ] A frase de destaque da seção Compromisso ("Uma boa operação logística começa antes do caminhão sair: começa na conversa.") é uma assinatura editorial criada para o site — confirmar se a empresa quer mantê-la.
- [ ] Definir se haverá Política de Privacidade / aviso de cookies (hoje o site não usa cookies nem analytics; se forem adicionados, será necessário o aviso LGPD).
- [ ] Confirmar a menção "Imagens de caráter ilustrativo…" na seção Frota, exigida para não sugerir que os veículos e instalações pertencem à Fluxo.

## 7. Depois das confirmações
Itens que ficam rápidos de ajustar quando as informações chegarem:
- rodapé (razão social/CNPJ/endereço), JSON-LD (endereço completo, redes sociais);
- textos de cobertura e de frota; substituição das fotos por imagens reais;
- canonical/OG/sitemap com o domínio final; inclusão de favicon vetorial.

## 8. Atualização desta revisão
- [ ] As imagens de **Diferenciais** e **Frota** foram refeitas nesta etapa (a primeira estava com
      tratamento neon muito distante do restante do site; a segunda tinha aparência hiper-real e
      cabines deformadas, além de caminhões de padrão americano, incoerentes com o cavalo mecânico
      cab-over do hero). As duas agora seguem a mesma direção fotográfica das demais.
- [ ] As imagens de frota mostram caminhões **sem nenhuma marca**, conforme o briefing. Vale a
      confirmação de que a empresa aceita manter ilustrações até enviar fotos reais.

## Revisão de acabamento — Quem somos / Serviços / Frota / Contato

Ajustes aplicados nesta rodada (sem alterar conteúdo factual):

- **Serviços**: cada serviço ganhou um ícone vetorial próprio (traço 1.5, mesmo kit) ao lado do índice, com preenchimento laranja no hover — a seção deixa de ser uma lista de texto e ganha um marco visual por item. Composição editorial (índice numerado + painel escuro de destaque + trilhos) mantida.
- **Quem somos**: o texto de abertura entrou um degrau abaixo do título (alinhamento `start`), como em revista, em vez de alinhado pelo topo.
- **Contato**: em telas médias (até 1040px) a seção passa a uma coluna com os três canais em linha e a foto em faixa; o e-mail ganhou ponto de quebra (`fluxolog.` + `rec@gmail.com`) para não estourar o cartão.
- **Rodapé**: em 1024–1180px as colunas de navegação passam para 3 colunas com a marca acima; em 720px viram 2 colunas e, em 480px, uma. O e-mail não quebra mais no meio ("fluxologica.c / om.br") e a linha de copyright não fica sob o botão do WhatsApp.
- **Hero (mobile)**: foto reposicionada para o caminhão aparecer atrás do título, scrim mais uniforme e remoção de uma linha redundante no pé do hero (a faixa escura logo abaixo já informa base e cobertura).

Continua pendente de confirmação da empresa: razão social/CNPJ, endereço completo, versão vetorial da logo, fotos reais, horário de atendimento do WhatsApp e domínio final.

## Ajuste fino — todas as seções

Rodada de refinamento tipográfico e de grade, sem mudança de conteúdo:

- **Ritmo vertical**: seções internas com ~12% mais respiro no topo, para o título nunca encostar na seção anterior.
- **Títulos**: `h-sec` com entrelinha 1.1 e tracking −0.028em; `text-wrap: balance` nos títulos e nos blocos curtos (rodapé da frota, passos do compromisso, cards de diferenciais).
- **Textos de apoio**: leads limitados a 54ch (36–40ch no contato) e `text-wrap: pretty`, evitando linhas órfãs.
- **Botões**: altura e tracking levemente reduzidos (14px/25px, .84rem) para o CTA ficar mais preciso.
- **Hero**: respiro do bloco de CTAs e do pé reduzido; "Role para continuar" reposicionado em função da altura real do hero (não mais um valor fixo).
- **Quem somos**: ficha com coluna de rótulos fixa (74–88px), última linha sem borda e cabeçalho mais equilibrado.
- **Serviços**: índice com linhas de 8px, título do painel de destaque e entrelinha do corpo ajustados.
- **Diferenciais**: ícones 28px, títulos com `balance`, corpo em 1.64 de entrelinha.
- **Frota**: legendas com `balance` e marcador de rota 24px.
- **Compromisso**: citação corrigida (o `blockquote` herdava margem lateral do navegador, o que desalinhava o bloco no mobile).
- **Contato**: cartões de canal com `minmax(0,1fr)` (sem estouro do e-mail), rótulos de campo com tracking .11em.
- **Rodapé**: logo 38px, bloco institucional 36ch, títulos de coluna .71rem/.18em.

Verificado novamente em 320 → 1920px: sem rolagem horizontal, 0 imagem quebrada, 0 erro de JS, formulário gerando a URL do WhatsApp corretamente.

## Hero — nova imagem, logo na lateral e resolução

- **Nova foto-base**: caminhão baú (cab-over) em rodovia brasileira ao amanhecer, visto de traseira três quartos, com o **painel lateral do baú voltado para a câmera** — o espaço onde a marca precisa aparecer.
- **Logo aplicada na lateral**: a arte oficial (`logo-fluxo.png`, sem redesenho nem distorção) foi mapeada por homografia sobre o painel, respeitando a perspectiva, a proporção 919:259 e a inclinação do baú. Aplicada em modo multiply sobre o branco do painel + sombra de contato suave + grão fino, para parecer adesivo aplicado e não colagem digital. Dimensão simulada: ~10 m × 1,6 m (coerente com a lateral de um baú).
- **Resolução**: a base foi reconstruída e ampliada de 1584×672 para **2458×1043** (upscale Lanczos4 + unsharp leve), e o site agora entrega 6 larguras em WebP (768, 960, 1280, 1440, 1920, 2458) + JPEG de fallback. Em telas retina de 1920px a imagem chega a 2458px reais.
- **Mobile**: recorte vertical dedicado (janela de 640×1043 em WebP 480/640/760/960), com `media` no `<source>`, mantendo caminhão e marca inteiros atrás do texto em vez de um zoom sem foco. Scrim do mobile recalibrado para o texto ficar legível sobre a lateral branca.
- `preload` separado por breakpoint (um para desktop, um para mobile) para não baixar a versão panorâmica em telas estreitas.
- Limpeza: 15 arquivos de imagem não utilizados removidos (`assets/img` ficou com 42 arquivos, 3,2 MB).

**Atenção (pendência real):** a foto do caminhão com a logo é uma **imagem ilustrativa gerada**, não uma foto da frota da Fluxo. Se a empresa tiver fotos reais de veículo com a marca aplicada, elas devem substituir este arquivo — o enquadramento (baú lateral voltado à câmera) foi escolhido justamente para facilitar essa troca.

## Hero — foto enviada pela empresa aplicada no site

- A imagem enviada (`image.png_6dd652c6_2K.jpg`, 2752×1536) substituiu a foto ilustrativa anterior. A logo da lateral do baú e o selo na cabine agora são **os da própria empresa**, na arte original.
- **Panorâmica**: 6 larguras WebP (768 / 960 / 1280 / 1440 / 1920 / 2752) + JPEG de fallback, com `width`/`height` reais (2752×1536) para não haver salto de layout.
- **Mobile**: recorte vertical dedicado (780×1150 do original) com a marca inteira na metade de baixo do quadro, WebP 480/640/760/960 + JPEG. O ponto focal (`object-position: 45% 54%`) foi calibrado para o selo "FLUX" da cabine aparecer inteiro acima dos CTAs, sem cortar a marca.
- Scrim do mobile reajustado (mais denso embaixo, mais leve no topo) para o título continuar AA sobre o branco do baú.
- Verificado em 11 larguras (360 → 2560): sem rolagem horizontal, 0 erro de JS, 0 HTTP ≥400, versão correta escolhida por breakpoint.

## Prévia autocontida — nitidez da hero

- O `build-previa.py` embutia qualquer imagem limitada a 1200px. Como a prévia é aberta em telas grandes, a hero aparecia serrilhada ali mesmo com o arquivo original em 2752px.
- A hero agora é embutida em **1920px** na prévia (as demais imagens continuam em até 1200px, para a prévia não inchar). Naquela rodada o arquivo ficou em 1,88 MB; a versão atual tem 9,17 MB porque também incorpora o vídeo 720p uma única vez.
- O site em si (`index.html`) não mudou: continua servindo até 2752px via `srcset`.

## Continuidade da versão Antigravity — acabamento e validação

- **Serviços**: a grade voltou a ser 3×2 no desktop; o sexto cartão não ocupa mais a linha inteira.
- **Contato**: o breakpoint de uma coluna foi alinhado a 1040px, com os três canais em linha e a foto em faixa nesse intervalo.
- **Formulário**: o indicador considera apenas campos válidos; a mensagem do WhatsApp é gerada somente ao enviar.
- **Filtros**: o índice de serviços acompanha o filtro; o cartão de abas de corredor foi removido do hero.
- **Lightbox e vídeo**: a lightbox prende o foco e torna o fundo inerte; o botão de pausa/reprodução do vídeo foi removido.
- **Movimento reduzido**: além das animações, as transformações de hover/press são neutralizadas.
- **Testes**: a cobertura permanente foi ampliada em `tests/test_mobile.js` e `tests/test_secoes.js`.
- **Validação**: harness em Chrome headless aprovado em nove larguras efetivas (500→1904 px), sem overflow, imagens quebradas ou erros de console; a prévia autocontida passou em 500 e 1350 px. Capturas de hero e Frota revisadas em desktop, mobile e sem JavaScript. Node.js/Playwright não estão disponíveis no shell para executar os testes oficiais nesta máquina.

## Ajustes solicitados — e-mail, hero e Frota

- Todos os contatos visíveis e estruturados usam `fluxolog.rec@gmail.com`.
- Os três links de e-mail abrem uma mensagem com assunto de orçamento e corpo pré-preenchido.
- O cartão “Eixos de operação” e o botão “Pausar vídeo” foram removidos do HTML, CSS e JavaScript.
- A seção “A operação vista de perto” não depende mais de uma área clipada para disparar a animação; as imagens da Frota são reveladas pelo contêiner e por um fallback de rolagem.

## Ajustes solicitados — formulário e Open Graph

- A prévia da mensagem foi removida do formulário; o texto enviado ao WhatsApp é montado somente após o envio.
- A imagem de Open Graph foi substituída por uma captura da hero V2 atual, com o destaque verde-lima.

Nenhuma pendência factual da empresa foi resolvida por suposição.
