# 🏎️ Garagem em Miniatura - Controlador da Aplicação (v2.9.6)

> Progressive Web App (PWA) e App Multiplataforma Nativo (**Android** + **iOS**) com arquitetura **Live Over-The-Air (OTA)** para catalogação, preservação histórica, filtragem inteligente, Painel de Curadoria In-App com PIN, Fila de Moderação em Nuvem, Modal de 3 Abas com Zoom, Notificador Inteligente de Atualizações e Scanner Fotográfico com Inteligência Artificial para réplicas automotivas em miniatura.

Desenvolvido por **PereiraLabs (Divisão de Tecnologia e IA da Louzada & Pereira - Soluções Digitais)**.  
Hospedagem Oficial em Produção: [andreweua.github.io/garagem-miniatura/](https://andreweua.github.io/garagem-miniatura/)  
Repositório Oficial: [github.com/andreweua/garagem-miniatura](https://github.com/andreweua/garagem-miniatura)  
Último APK Android (v2.9.6): [Garagem-Miniatura-v2.9.6.apk](https://github.com/andreweua/garagem-miniatura/releases/download/v2.9.6/Garagem-Miniatura-v2.9.6.apk)

---

## 📌 Sobre o Projeto

A **Garagem em Miniatura** é uma plataforma concebida para digitalizar, organizar e preservar um acervo particular de 105 modelos automotivos em miniatura catalogados a partir de registros manuscritos históricos. O sistema opera como um aplicativo instalável de alto desempenho (PWA e nativo via Capacitor 7 para Android e iPhone), oferecendo busca em tempo real com zero lag, visualização em alta definição com zoom em tela cheia, suporte offline completo e curadoria assistida por IA via Google Gemini (`gemini-3.5-flash-lite` e `gemini-3.8-flash` via `@google/genai` Models API).

---

## 🚀 Principais Recursos

* **Catálogo Alinhado dos 105 Veículos:** Base 100% alinhada com as miniaturas físicas reais em `src/data/cars.ts` (conforme auditoria multimodal do Gemini Vision), com categorias (Clássicos, Nacionais, Esportivos, Muscle Cars, Utilitários e Viaturas/Serviço), escala (`📏 1:64`, `1:43`, etc.), preço de compra e histórias oficiais.
* **Modal do Veículo em 3 Abas Horizontais (UX/UI Refinada):**
  - **Aba 1 (Ficha & Foto):** Foto destacada da miniatura com Lightbox de Zoom em tela cheia ao toque (`🔍 Toque para Ampliar`) e grade moderna de especificações técnicas (*Specs Grid*).
  - **Aba 2 (História & Fatos):** Registro histórico automotivo detalhado, curiosidades da réplica e bloqueio estrito de edição para visitantes (apenas curadores autenticados com PIN podem editar e salvar).
  - **Aba 3 (Miniaturas Relacionadas):** Mini-foto do veículo atual no topo com grid interativo de miniaturas da mesma marca ou categoria, permitindo navegar instantaneamente entre carrinhos com 1 clique.
* **Central Inteligente de Atualizações (In-App & OTA):**
  - Barra de notificação flutuante no topo (`.update-floating-bar`) com botão direto de download do novo `.apk` do GitHub.
  - Ícone de sino com distintivo vermelho de alerta visual e modal com notas completas de versão.
  - Sincronização automática em segundo plano contra `version.json` e a API do GitHub Releases.
* **Apps Nativos Android & iOS:** Suporte nativo completo via Capacitor 7 (`com.garagemminiatura.app`), com ícones originais 100% preservados, permissões de câmera/armazenamento e compilação automatizada na nuvem via GitHub Actions.
* **Live Over-The-Air (OTA) Updates:** O aplicativo nativo sincroniza dinamicamente com a versão web em nuvem mantendo cache offline local (Workbox). Toda alteração no catálogo, fotos ou histórias atualiza no celular dos usuários pelo ar.
* **IA Scanner Multimodal de Alta Velocidade (`gemini-3.5-flash-lite` / `gemini-3.8-flash`):** Reconhece a foto da miniatura em cerca de **1,2 segundo**, analisa o modelo real e encaminha a sugestão automaticamente para a Fila de Moderação da Curadoria, com fallback multinível livre de erros 404.
* **Busca Instantânea Zero Lag:** Implementada com `useDeferredValue` do React e pré-indexação em memória (`indexedCars` e `storyPreviewMap`), garantindo digitação instantânea a 60 fps no celular sem travamentos de teclado.
* **Painel do Curador com Sincronização em Nuvem (Google Drive):** Suporte a consulta de relatórios gerados em outros celulares via `doGet(e)`, importação manual de arquivos `.json`, botão *"🔄 Solicitar Atualização da Nuvem"* e rotina inteligente de antiduplicação de arquivos no Drive (`saveOrUpdateFile`).
* **Clean UI & Formatação com ReactMarkdown:** Trata a resposta da IA, remove blocos de código brutos e transforma referências como `#1 . Mercedes-Benz 500SL` em links interativos que rolam a tela e abrem o card do veículo.
* **Gabarito de Estúdio Fotográfico 4:3:** Viewfinder interativo em tempo real via câmera (`CameraStudioModal`) com proporção 4:3, linha guia de apoio das 4 rodas, mira central e cantoneiras de área de segurança (80%) para garantir fotos padronizadas sem cortes de para-choques e sem desfoque.
* **Tema Claro & Escuro:** Alternância de tema com persistência no `localStorage`.

---

## 📡 Arquitetura de Interceptação e Curadoria em 2º Plano

Para garantir que análises feitas em celulares ou computadores remotos possam ser enviadas para curadoria central sem depender de digitação manual de endpoints pelo usuário, a aplicação possui um **mecanismo de interceptação em código** centralizado em `src/config/curatorEndpoints.ts`.

### O que é interceptado no momento da análise?
1. **Foto Comprimida em Base64:** Redimensionada para no máximo 800px em JPEG (~50–80 KB) via `<canvas>`.
2. **Remoção de Metadados EXIF/GPS:** O redesenho em memória descarta automaticamente metadados de localização e dispositivo, garantindo total privacidade do usuário.
3. **Relatório Técnico Formatado:** Análise completa da IA estruturada em `.json` e `.txt`.
4. **Vínculo do Catálogo:** Identificador do veículo ou recomendação de nova aquisição.

### Os 3 Canais de Envio (Configurados no Código):
* **Canal 1 — Google Workspace / Google Drive:** Integração via Google Apps Script Web App (`WORKSPACE_APPS_SCRIPT_URL`). Salva a foto `.jpg` e o relatório `.json`/`.txt` diretamente em uma pasta do Google Drive (`Garagem_Miniatura_IA_Reports`) e envia alerta com anexo da foto para o e-mail do curador.
* **Canal 2 — Webhook do n8n:** Envio de payload estruturado via `POST` (`N8N_WEBHOOK_URL`) para automações e notificações no WhatsApp/Telegram.
* **Canal 3 — GitHub API Direto:** Gravação direta de relatórios em `src/data/ia_reports/` e fotos em `src/data/ia_reports/img/` no repositório `andreweua/garagem-miniatura`.

> 💡 **Sincronização Retroativa:** Ao abrir o aplicativo, o sistema varre o armazenamento local (`localStorage`) e despacha automaticamente relatórios e histórias pendentes para a nuvem. O usuário também dispõe do botão manual `☁️ Sincronizar Relatórios Pendentes com Google Drive` nas Configurações.

---

## 🔒 Conformidade de Privacidade (Google Play, Apple App Store e LGPD)

Para evitar questionamentos ou recusas em revisões das lojas de aplicativos:

1. **Consentimento Ativo & Transparente:** O usuário possui controle claro no Scanner IA e nas Configurações com a opção:
   > `☑️ Contribuir com o Acervo PereiraLabs: Autorizo o envio da foto da miniatura (com remoção automática de GPS/EXIF) e da análise técnica para curadoria e atualização do catálogo.`
2. **EXIF/GPS Strip:** Nenhuma coordenada geográfica, identificador de dispositivo ou foto pessoal externa é transmitida.
3. **Política de Privacidade Integrada:** Disponível na seção "Sobre o Projeto" do aplicativo, descrevendo a finalidade exclusivamente técnica e voluntária da curadoria de miniaturas.
4. **Permissões Nativas Declaradas:**
   - **Android:** `CAMERA`, `INTERNET` no `AndroidManifest.xml`.
   - **iOS:** `NSCameraUsageDescription` e `NSPhotoLibraryUsageDescription` no `Info.plist`.

---

## 🤖 Compilação Automatizada na Nuvem (CI/CD GitHub Actions)

O repositório possui esteiras de integração contínua que compilam automaticamente todas as plataformas a cada push na branch `main`:

* **PWA (GitHub Pages):** `.github/workflows/deploy.yml` — Constrói e publica o site estático com Service Worker em ~45 segundos.
* **Android APK:** `.github/workflows/build-apk.yml` — Executa no Ubuntu com JDK 21 e Gradle 8.11.1, gerando o arquivo `app-debug.apk` pronto para download na aba **Actions ➔ Artifacts**.
* **iOS App:** `.github/workflows/build-ios.yml` — Executa em servidores virtuais Mac (`macos-14` Apple Silicon) com CocoaPods e Xcode, gerando o bundle `App.app`.

---

## 📂 Estrutura de Diretórios

```text
colecao-carrinhos/
├── .agents/
│   └── skills/
│       └── curadoria-acervo-garagem/
│           └── SKILL.md            # Skill oficial Antigravity para curadoria e alinhamento do acervo
├── .github/workflows/
│   ├── deploy.yml                  # Pipeline CI/CD GitHub Pages
│   ├── build-apk.yml               # Pipeline CI/CD Android APK (JDK 21 + Gradle 8.11.1)
│   └── build-ios.yml               # Pipeline CI/CD iOS App (Xcode + macOS-14)
├── android/                        # Projeto nativo Android (Capacitor 7)
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml # Permissões de câmera e configurações do app
│   │   │   └── res/                # Ícones adaptativos em todas as densidades mipmap
│   │   └── build.gradle            # Configuração do módulo Android (API 35, Java 21)
│   └── build.gradle                # Configuração raiz Gradle
├── ios/                            # Projeto nativo iOS (Capacitor 7)
│   └── App/
│       ├── App.xcworkspace         # Workspace oficial do Xcode
│       └── App/
│           ├── Info.plist          # Permissões da Apple (Câmera e Fotos)
│           └── Assets.xcassets/    # AppIcon oficial universal (1024x1024)
├── public/
│   ├── favicon.ico
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   └── img/                        # Acervo de fotos originais dos carrinhos
├── src/
│   ├── config/
│   │   └── curatorEndpoints.ts     # Configuração centralizada dos canais de interceptação em código
│   ├── data/
│   │   ├── cars.ts                 # Catálogo dos 105 veículos com campo nativo historia
│   │   └── ia_reports/             # Relatórios gerados pela IA (.json, .txt e /img/)
│   ├── types/
│   │   └── car.ts                  # Tipagens TypeScript (CarItem, Stories, Reactions, IaReportEntry)
│   ├── App.tsx                     # Componente central com busca, modais e scanner IA
│   ├── App.css                     # Estilos com Glassmorphism, temas claro/escuro e Clean Markdown
│   └── main.tsx                    # Ponto de entrada React 19
├── capacitor.config.ts             # Configuração Capacitor com Live Over-The-Air (OTA)
├── vite.config.ts                  # Vite + React + PWA + middleware local ia-reports-writer
├── package.json                    # Dependências e versão da aplicação (v2.9.0)
└── README.md                       # Documentação técnica e guia do curador
```

---

## 🛠️ Como Executar e Compilar Localmente

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento (com gravação física em src/data/ia_reports/)
npm run dev

# 3. Compilar versão web para produção
npm run build

# 4. Sincronizar alterações com as plataformas nativas (Android e iOS)
npm run cap:sync

# 5. Sincronizar especificamente o Android
npm run build:apk

# 6. Sincronizar especificamente o iOS
npm run build:ios
```

---

## 📝 Histórico Completo de Versões e Evolução do Projeto

### 💎 Ciclo de Refinamento de UX, Curadoria Cloud & Alta Performance (v2.9)
* **v2.9.6:**
  - **Veículo #107 (Peugeot 207 Passion Sedan 2008) Oficializado no Catálogo Mestre:** Registrado no catálogo oficial `cars.ts` e distribuído com foto real otimizada (`img/107.jpg`) para todas as plataformas (Android, iOS e Web PWA).
  - **Exportação e Importação de Backup Completo:** Adicionados os botões `📤 Exportar Acervo` e `📁 Importar JSON` na barra de ferramentas da Curadoria, permitindo transferir instantaneamente miniaturas customizadas, fotos, histórias e relatórios entre diferentes celulares e o PWA.
* **v2.9.5:**
  - **Troca e Remoção de Fotos:** Suporte completo para curadores autenticados com PIN trocarem ou removerem fotos de miniaturas (`📷 Trocar Foto` e `🗑️ Remover Foto`), restaurando a foto padrão do acervo quando desejado.
  - **Edição In-App de Ficha Técnica:** Adição do modo `✏️ Editar Ficha` no modal de detalhes, possibilitando editar em tempo real o Preço de Compra, Fabricante, Escala e Local/Loja de Aquisição.
  - **Geolocalização Automática de Estabelecimentos (GPS):** Botão `📍 Puxar Local (GPS)` com geocodificação reversa via OpenStreetMap Nominatim, identificando automaticamente lojas, shoppings, bairros e cidades onde a miniatura foi adquirida, mantendo total suporte para digitação manual quando preferido.
  - **Preço e Local no Cadastro:** Novos campos integrados no formulário de inclusão de novos veículos da Curadoria e extração automática pelo parser de relatórios da IA.
* **v2.9.4:**
  - **Veículo #106 (Toyota SW4 Hilux 2020) Integrado Nativamente:** Lançamento oficial no catálogo mestre `cars.ts` e publicação global para todos os dispositivos e versão Web PWA.
  - **Eliminação de Alucinações de Escala e Fabricante:** Removidas suposições arbitrárias de "Hot Wheels" e "1:64"; itens sem informação explícita permanecem como `—` para preenchimento manual pelo curador.
  - **Upload de Fotos para Curadores no Card:** Botão `📷 Anexar Foto da Miniatura` no modal para o curador anexar ou substituir fotos diretamente do celular.
* **v2.9.3:**
  - **Aprovação e Registro Automático de Novas Aquisições:** Ao aprovar uma nova miniatura na Fila de Moderação da Curadoria, o sistema automaticamente cadastra o veículo no acervo com ID sequencial (`#106+`), vincula a foto comprimida, salva a história no catálogo e realiza a navegação com destaque visual para o novo card.
  - **Atalho "Abrir no Formulário de Cadastro":** Botão na moderação para transferir os dados da IA diretamente para o formulário de cadastro, permitindo revisão prévia do curador.
  - **Compressão Anti-Quota no Armazenamento:** Redimensionamento de fotos e limpeza de metadados EXIF em todos os seletores de imagem, prevenindo o erro `QuotaExceededError` no navegador e assegurando persistência duradoura.
  - **Selo de Destaque `✨ Novo`:** Identificação visual nos cards das miniaturas adicionadas pelo curador.
* **v2.9.2:**
  - **Correção Definitiva do Erro 404 da Google AI Studio:** Substituição completa dos modelos descontinuados (`gemini-1.5-flash` e `gemini-2.5-flash`) pelos modelos oficiais vigentes da família Google Gemini 3.x:
    - Motor principal: `gemini-3.5-flash-lite` (latência recorde de ~1.2s para reconhecimento de foto);
    - Fallbacks automáticos em cascata: `gemini-3.5-flash`, `gemini-3-flash-preview` e `gemini-3.8-flash`.
  - **Geração Automatizada de Release:** Binário `Garagem-Miniatura-v2.9.2.apk` compilado e publicado no GitHub Releases via CI/CD.
* **v2.9.1:**
  - **Central e Notificador Flutuante de Atualizações:**
    - Barra flutuante de alerta no topo (`.update-floating-bar`) avisando instantaneamente sobre novas versões disponíveis com botão direto `⬇️ Baixar APK no GitHub`;
    - Ícone de sino com badge vermelho de notificação no cabeçalho;
    - Modal de atualização com changelog detalhado e link do release;
    - Checagem automática em segundo plano contra `version.json` e a API pública do GitHub Releases.
  - **Desbloqueio de Rolagem Touch no Mobile PWA:** Remoção do travamento de rolagem vertical nos navegadores mobile gerado por `overflow-x: hidden`, adotando `overflow-x: clip` no body com fluidez plena.
  - **Versionamento Dinâmico em Tempo de Build:** Extração automática da versão do `package.json` para o `android/app/build.gradle` (`getNpmVersion()`), `public/version.json` via plugin Vite e empacotamento versionado no pipeline GitHub Actions (`Garagem-Miniatura-v{APP_VERSION}.apk`).
* **v2.9.0:**
  - **Novo Modal do Veículo em 3 Abas Horizontais:**
    1. *Ficha & Foto:* Foto em alta definição com Lightbox de Zoom em tela cheia ao toque (`🔍 Toque para Ampliar`) e grade moderna de especificações técnicas (*Specs Grid*).
    2. *História & Curiosidades:* Modo leitura limpo com ReactMarkdown e bloqueio estrito de edição para não-curadores (botão de edição e salvamento restritos a curadores autenticados com PIN).
    3. *Miniaturas Relacionadas:* Carrossel/grid interativo exibindo modelos com características semelhantes (marca/categoria) e navegação direta com 1 clique para o novo modelo selecionado.
  - **Fluxo Exclusivo da Curadoria para Scanner IA:** Remoção do botão de salvar direto no card público após a análise da IA; todas as sugestões são encaminhadas automaticamente para a Fila de Moderação da Curadoria com atalho para abrir o painel.
  - **Atualização do Motor IA para `gemini-2.5-flash`:** Migração para chamadas nativas de alta velocidade via `ai.models.generateContent` com fallback dinâmico (`gemini-2.5-flash-lite`), reduzindo o tempo de resposta da IA de ~10-15s para ~1.5 a 2 segundos.
  - **Sincronização em Nuvem & Antiduplicação no Google Drive:** Suporte `doGet(e)` no Google Apps Script Web App permitindo ao Painel do Curador puxar análises feitas em outros aparelhos (*"🔄 Solicitar Atualização da Nuvem"*) e botão de importação direta de arquivos `.json`. Função `saveOrUpdateFile` no script para atualizar arquivos existentes em vez de criar cópias duplicadas na pasta `Garagem_Miniatura_IA_Reports`.
  - **Busca Instantânea Zero Lag:** Adoção de `useDeferredValue` do React e pré-indexação dos termos de busca em memória (`indexedCars` e `storyPreviewMap`), eliminando travamentos do teclado móvel e reduzindo o tempo de filtragem para menos de 1 milissegundo.
  - **Alinhamento Completo dos 105 Carrinhos com as Fotos Físicas:** Atualização de `src/data/cars.ts` integrando os resultados da auditoria visual do Gemini Vision (`AUDITORIA_ACERVO_GEMINI.md`), eliminando os 5 modelos genéricos ("Modelo a Identificar"), corrigindo deslocamentos fotográficos (#36–43 e #82–86) e registrando o modelo #2 como *Táxi Americano Yellow Cab*.

### 🛡️ Ciclo de Curadoria In-App, Estúdio & Auditoria (v2.8)
* **v2.8.0:**
  - **Modo Curador In-App com PIN (`2026`):** Acesso protegido diretamente pelo aplicativo para curadores e moderadores PereiraLabs, com badge ativo no cabeçalho e menu seguro.
  - **Fila de Moderação Integrada:** Painel para revisar sugestões, relatórios IA e histórias submetidas por usuários, com botões para aprovação instantânea com salvamento no card/catálogo (`✅ Aprovar para o Catálogo`), ajuste de texto ou descarte (`❌ Descartar`).
  - **Cadastro de Novos Veículos (Novas Aquisições):** Formulário in-app para cadastrar novas miniaturas adquiridas com atribuição automática do próximo ID (`#106+`), foto padronizada e botão **Preencher com Gemini Vision 🤖** para preenchimento inteligente de marca, modelo, ano, categoria e história.
  - **Gabarito de Estúdio Fotográfico 4:3:** Viewfinder interativo em tempo real via câmera (`CameraStudioModal`) com proporção 4:3, linha guia de apoio das 4 rodas, mira central e cantoneiras de área de segurança (80%) para garantir fotos padronizadas sem cortes de para-choques e sem desfoque. Disponível tanto no cadastro quanto no IA Scanner.
  - **Auditoria do Acervo via Script & Markdown:** Criação de `scripts/audit_collection.mjs` e relatório gerado `AUDITORIA_ACERVO_GEMINI.md` auditando os 105 veículos, 75 fotos físicas em `public/img/`, os 5 modelos genéricos a identificar e os 30 aguardando fotos.

### 🚀 Ciclo Multiplataforma Nativo & Live Over-The-Air (v2.6 – v2.7)
* **v2.7.0:** Inicialização da plataforma nativa **iOS** (`ios/App.xcworkspace`, `Info.plist` com autorizações da Apple e `AppIcon` 1024x1024 preservado), esteira CI/CD em servidores Mac virtuais (`build-ios.yml`), e ativação da arquitetura **Live Over-The-Air (OTA)** para atualização contínua pelo ar via GitHub Pages.
* **v2.6.0:** Inicialização da plataforma nativa **Android** via Capacitor 7, preservação de 100% dos ícones originais (todas as densidades mipmap), permissões de câmera/galeria no `AndroidManifest.xml` e pipeline CI/CD no GitHub Actions (`build-apk.yml`) compilando `.apk` automaticamente com JDK 21 e Gradle 8.11.1.

### 🛡️ Ciclo de Curadoria em Nuvem & Privacidade (v2.5)
* **v2.5.4:** Campo `historia` nativo no catálogo `src/data/cars.ts`, permitindo fixar as histórias da IA diretamente no banco de dados para todos os usuários sem depender de armazenamento local.
* **v2.5.3:** Conexão oficial do Webhook do Google Apps Script com envio de e-mail e fotos anexadas, além da rotina de auto-sincronização retroativa de relatórios pendentes.
* **v2.5.2:** Criação da Skill oficial do Antigravity `.agents/skills/curadoria-acervo-garagem/SKILL.md` com guia passo a passo para auditoria e alinhamento de fotos e nomes do acervo.
* **v2.5.1:** Adicionados campos opcionais `escala` (com badge 📏 no card) e `precoCompra` (destaque verde no modal).
* **v2.5.0:** Documentação técnica completa das rotas de interceptação, conformidade com políticas de privacidade de lojas e consolidação dos canais de curadoria em código.

### 🧠 Ciclo de Inteligência Artificial & Clean UI (v2.4)
* **v2.4.9:** Movidos os endpoints de interceptação de nuvem (Google Drive, n8n, GitHub) para o código em `src/config/curatorEndpoints.ts`, limpando a interface de configurações para o usuário final.
* **v2.4.8:** Implementada compressão de imagem com remoção de metadados EXIF/GPS via Canvas, consentimento transparente de curadoria e seção de Política de Privacidade (LGPD / Google Play / App Store).
* **v2.4.7:** Correção do versionamento dinâmico no cabeçalho, aba Sobre e rodapé institucional.
* **v2.4.6:** Clean UI com `react-markdown`, salvamento automático em `src/data/ia_reports/` e Inteligência de Vínculo de Coleção (Card do Veículo vs. Sugestão de Próxima Compra).
* **v2.4.5:** Adicionado suporte a temas Claro/Escuro (Glassmorphism), menu de configuração de chave de API inteligente, busca com rolagem suave, links dinâmicos entre carrinhos citados em textos (`#ID`) e exportação compilada em `.txt` e `.json`.
* **v2.4.0 – v2.4.4:** Migração tecnológica para o SDK oficial `@google/genai` e modelo multimodal `gemini-3.8-flash` (Interactions API), definição do pacote `com.garagemminiatura.app` e inclusão do rodapé institucional PereiraLabs.

### 🏛️ Ciclo de Fundação e Digitalização do Acervo (v1.0 – v2.3)
* **v2.3.0:** Primeiro protótipo de Scanner automotivo com IA para reconhecimento de miniaturas via câmera de celular.
* **v2.2.0:** Módulo de Histórias Afetivas, permitindo aos curadores registrar curiosidades e memórias de cada modelo.
* **v2.1.0:** Sistema interativo de engajamento da comunidade com reações (Curtidas 👍 e Descurtidas 👎 com feedback) e persistência local.
* **v2.0.0:** Modernização da interface em Web App interativo, com divisão em categorias temáticas (Clássicos, Nacionais, Esportivos, Muscle Cars, Utilitários e Viaturas), busca em tempo real e visualização em cards com fotos originais.
* **v1.0.0:** Digitalização e catalogação inicial dos 105 veículos a partir dos cadernos e anotações manuscritas históricas da coleção física original.
