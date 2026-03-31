# 🔥 GUIA DE CONFIGURAÇÃO - Site de Desapego com Firebase

## 📋 Passo a Passo Completo

### 1️⃣ CRIAR CONTA NO FIREBASE (Gratuito)

1. Acesse: https://console.firebase.google.com
2. Clique em "Começar" ou "Get Started"
3. Faça login com sua conta Google
4. Clique em "Adicionar projeto" ou "Add project"

### 2️⃣ CONFIGURAR O PROJETO

1. **Nome do projeto**: Digite algo como "meu-desapego"
2. **Google Analytics**: Desabilite (não é necessário)
3. Clique em "Criar projeto"
4. Aguarde a criação (leva alguns segundos)

### 3️⃣ ATIVAR O REALTIME DATABASE

> **Importante:** Este site usa **Realtime Database**, não **Cloud Firestore**. No menu lateral aparecem os dois; escolha **Realtime Database** (ou **Banco de dados em tempo real**).

**Se não achar no menu:**

1. Abra o [Firebase Console](https://console.firebase.google.com) e selecione seu projeto.
2. No menu esquerdo, expanda **Build** / **Criar** e clique em **Realtime Database** (ícone de lista com linhas).
3. **Atalho direto:** troque `SEU_PROJECT_ID` pelo ID do projeto (em ⚙️ Configurações do projeto) e acesse:  
   `https://console.firebase.google.com/project/SEU_PROJECT_ID/database`

**Criar o banco:**

1. Na página do Realtime Database, clique em **Criar banco de dados** (ou **Create database**).
2. **Localização**: escolha **United States (us-central1)** (compatível com a `databaseURL` padrão do `firebaseConfig`).
3. **Regras de segurança**: escolha **Modo de teste** por enquanto (você ajusta no passo 4).
4. Clique em **Ativar** / **Enable**.

### 4️⃣ AUTENTICAÇÃO (para gravar anúncios no `marcevel.html`)

1. No Firebase Console: **Build → Authentication → Começar**
2. Em **Sign-in method**:
   - Ative **Google** (preencha o e-mail de suporte do app se o assistente pedir; salve).
   - Opcional: mantenha **E-mail/senha** se quiser entrar sem Google — crie o usuário em **Users → Adicionar usuário** com o **mesmo e-mail** que estará nas regras.
3. Em **Authentication → Settings → Authorized domains**, confira **`localhost`** (testes locais) e os domínios do Hosting (ex.: `*.web.app` / `*.firebaseapp.com`). Sem isso, o login com Google pode falhar.

**Regra de ouro:** em `database.rules.json` use o **e-mail exato** da conta com que você entra (Gmail/Workspace no **Entrar com Google**, ou o e-mail do login por senha).

### 5️⃣ REGRAS DO REALTIME DATABASE (leitura pública, escrita só para você)

O projeto usa o arquivo **`database.rules.json`** na raiz (já referenciado no `firebase.json`).

1. Abra `database.rules.json` no editor
2. Troque `SUBSTITUA_PELO_SEU_EMAIL@EXEMPLO.COM` pelo **e-mail exato** da conta que vai administrar (o mesmo do Google ao usar “Entrar com Google”, ou o e-mail criado em Users — em geral minúsculas, igual ao do console)
3. Publique as regras pelo terminal, na pasta do projeto:

```powershell
firebase deploy --only database
```

Ou copie o JSON do arquivo para a aba **Regras** do Realtime Database no console e clique em **Publicar**.

Resumo do comportamento:

- **`index.html` e `indicar.html`**: só **leem** `ads` (no código não há `set`/`push`/`remove`). A segurança real é `.read: true` e `.write` só com login.
- **`marcevel.html`**: após **Entrar com Google** ou e-mail/senha, as gravações só funcionam se `auth.token.email` bater com a regra.

Para **mais de um** administrador, na regra use `||`, por exemplo:  
`auth.token.email == 'a@b.com' || auth.token.email == 'c@d.com'`

> **Importante:** o `firebaseConfig` (apiKey etc.) é o **mesmo** nas três páginas — isso é normal no Firebase Web. O que não pode ficar público “de graça” é a **escrita**; ela fica bloqueada pelas regras + Auth.

### 6️⃣ PEGAR AS CREDENCIAIS

1. Clique no ícone de engrenagem ⚙️ ao lado de "Visão geral do projeto"
2. Clique em "Configurações do projeto"
3. Role até "Seus apps" e clique no ícone `</>`  (Web)
4. **Apelido do app**: Digite "Site Desapego"
5. Clique em "Registrar app"
6. **COPIE** todo o código que aparece em `firebaseConfig`

### 7️⃣ CONFIGURAR O `firebaseConfig` NOS HTML

1. Abra `public/index.html`, `public/indicar.html` e `public/marcevel.html`
2. Em cada um, localize `const firebaseConfig = { ... }` e confira se bate com o app Web do console (apiKey, databaseURL, etc.)

A gestão usa **Firebase Authentication** (Google e/ou e-mail/senha), não senha fixa no código.

### 8️⃣ HOSPEDAR O SITE

#### Opção A: Netlify (Mais Fácil)
1. Acesse: https://app.netlify.com/drop
2. Arraste o arquivo `desapego-firebase.html`
3. Pronto! Link gerado

#### Opção B: Firebase Hosting (Recomendado)
1. Instale o Firebase CLI: `npm install -g firebase-tools`
2. Faça login: `firebase login`
3. Inicie o projeto: `firebase init hosting`
4. Escolha seu projeto
5. Copie o arquivo HTML para a pasta `public`
6. Renomeie para `index.html`
7. Deploy do site: `firebase deploy --only hosting` (ou `firebase deploy` para hospedagem + regras do banco)

#### Opção C: Vercel
1. Acesse: https://vercel.com
2. Cadastre-se gratuitamente
3. Clique em "Add New" → "Project"
4. Faça upload do arquivo
5. Deploy!

### 9️⃣ TESTAR

1. Abra a vitrine (`index.html` no ar) e confira se os anúncios carregam
2. Abra `marcevel.html`, entre com o **e-mail e senha** do Firebase Authentication
3. Publique ou edite um anúncio de teste
4. Se aparecer **PERMISSION_DENIED**, confira o e-mail em `database.rules.json` e se fez deploy das regras (`firebase deploy --only database`)

## 🔐 SEGURANÇA

### Modelo atual
- **Vitrine e indicar:** só leitura de `ads` no código; regras permitem `.read: true` para qualquer um
- **Marcevel:** login com **Firebase Auth** (**Google** e/ou e-mail/senha); `.write` em `ads` só para o(s) e-mail(s) nas regras
- O **apiKey** no HTML não é “segredo”; quem protege os dados são **regras + Auth**

## ❓ PROBLEMAS COMUNS

### "Erro ao salvar o anúncio" / `PERMISSION_DENIED`
- Você está **logado** no `marcevel.html` (Firebase Auth)?
- O **e-mail** do usuário em Authentication é **igual** ao que está em `database.rules.json`?
- Rodou `firebase deploy --only database` (ou publicou as regras no console)?
- Confira se o Realtime Database está ativado e se o `firebaseConfig` está correto

### "Não foi possível entrar" no marcevel
- **Google:** provedor Google ativado? Domínio do site em **Authorized domains**?
- **E-mail/senha:** usuário criado em **Authentication → Users**?
- O e-mail da conta deve ser o mesmo de `database.rules.json`

### Site não carrega produtos
- Abra o Console do navegador (F12)
- Veja se há erros relacionados ao Firebase
- Verifique a databaseURL no firebaseConfig

## 💰 CUSTOS

**Firebase - Plano Gratuito:**
- 1 GB de armazenamento
- 10 GB de transferência/mês
- 100 conexões simultâneas

Para um site de desapego pessoal, isso é MAIS que suficiente!

## 📱 COMO DIVULGAR

Compartilhe o link em:
- ✅ WhatsApp Status
- ✅ Instagram Bio
- ✅ Facebook
- ✅ Grupos de bairro
- ✅ Telegram

---

## 🆘 PRECISA DE AJUDA?

Se tiver dúvidas, me envie:
1. Print do erro
2. Qual passo você está
3. O que aconteceu

Estou aqui para ajudar! 🚀
