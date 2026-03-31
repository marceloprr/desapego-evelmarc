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

### 4️⃣ CONFIGURAR REGRAS DE SEGURANÇA

1. Vá na aba "Regras" do Realtime Database
2. Substitua o conteúdo por:

```json
{
  "rules": {
    "ads": {
      ".read": true,
      ".write": true
    }
  }
}
```

3. Clique em "Publicar"

### 5️⃣ PEGAR AS CREDENCIAIS

1. Clique no ícone de engrenagem ⚙️ ao lado de "Visão geral do projeto"
2. Clique em "Configurações do projeto"
3. Role até "Seus apps" e clique no ícone `</>`  (Web)
4. **Apelido do app**: Digite "Site Desapego"
5. Clique em "Registrar app"
6. **COPIE** todo o código que aparece em `firebaseConfig`

### 6️⃣ CONFIGURAR O ARQUIVO HTML

1. Abra o arquivo `desapego-firebase.html`
2. Procure por esta seção (linha ~500):

```javascript
const firebaseConfig = {
    apiKey: "SUA_API_KEY_AQUI",
    authDomain: "SEU_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://SEU_PROJECT_ID-default-rtdb.firebaseio.com",
    projectId: "SEU_PROJECT_ID",
    storageBucket: "SEU_PROJECT_ID.appspot.com",
    messagingSenderId: "SEU_SENDER_ID",
    appId: "SEU_APP_ID"
};
```

3. **SUBSTITUA** pelos seus dados que copiou do Firebase
4. Procure por esta linha (linha ~515):

```javascript
const ADMIN_PASSWORD = "minhasenha123";
```

5. **MUDE** "minhasenha123" para uma senha sua (ex: "minhaSenha@2024")

### 7️⃣ HOSPEDAR O SITE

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
7. Deploy: `firebase deploy`

#### Opção C: Vercel
1. Acesse: https://vercel.com
2. Cadastre-se gratuitamente
3. Clique em "Add New" → "Project"
4. Faça upload do arquivo
5. Deploy!

### 8️⃣ TESTAR

1. Acesse o link do seu site
2. Clique em "Adicionar Produto"
3. Digite a senha que você configurou
4. Adicione um produto de teste
5. Verifique se aparece na aba "Ver Produtos"

## 🔐 SEGURANÇA

### Proteção com Senha
- Apenas quem souber a senha pode adicionar/excluir produtos
- Visitantes podem APENAS ver produtos e clicar no WhatsApp
- NUNCA compartilhe sua senha!

### Melhorar Segurança (Opcional)
Se quiser mais segurança no Firebase:

```json
{
  "rules": {
    "ads": {
      ".read": true,
      ".write": "auth != null"
    }
  }
}
```

Mas isso requer implementar autenticação.

## ❓ PROBLEMAS COMUNS

### "Erro ao salvar o anúncio"
- Verifique se copiou TODAS as credenciais do Firebase
- Confira se o Realtime Database está ativado
- Verifique se as regras permitem escrita (write: true)

### "Senha incorreta"
- Certifique-se de que mudou a senha no código
- A senha é CASE SENSITIVE (maiúsculas/minúsculas importam)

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
