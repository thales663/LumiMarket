# ✨ LumiMarket — Site Público

> Site público de produtos digitais com integração ao Firebase Firestore e checkout via Kiwify.

---

## 📋 Pré-requisitos

- Conta no [Firebase](https://firebase.google.com/)
- Projeto Firebase criado com **Firestore** habilitado
- Navegador moderno (Chrome, Firefox, Edge, Safari)
- **Não requer Node.js** — funciona 100% no navegador

---

## 🔧 Configuração do Firebase

### 1. Criar um Projeto Firebase

1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Clique em **"Adicionar projeto"**
3. Dê um nome (ex: `lumimarket`) e siga os passos
4. Na tela inicial do projeto, clique em **"Web"** (`</>`)
5. Registre o app com um apelido (ex: `LumiMarket Web`)
6. **Copie o objeto `firebaseConfig`** que aparece na tela

### 2. Colar a configuração no projeto

Abra o arquivo `firebase.js` e substitua os valores de exemplo:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",            // ← cole aqui
  authDomain: "lumimarket.firebaseapp.com",
  projectId: "lumimarket",
  storageBucket: "lumimarket.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123:web:abc123"
};
```

### 3. Habilitar o Firestore

1. No console Firebase → **Firestore Database**
2. Clique em **"Criar banco de dados"**
3. Escolha **modo de produção** (as regras serão aplicadas manualmente)
4. Escolha a região mais próxima (ex: `us-east1`)

### 4. Aplicar as Regras de Segurança

1. Abra `firestore.rules.txt` (na raiz do projeto)
2. No console Firebase → Firestore → **Aba "Rules"**
3. Cole o conteúdo do arquivo e clique em **"Publicar"**

---

## 🗄️ Estrutura do Banco de Dados

Crie as collections no Firestore com essa estrutura:

### Collection: `products`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `name` | string | Nome do produto |
| `description` | string | Descrição detalhada |
| `price` | number | Preço em reais (ex: `97.00`) |
| `imageUrl` | string | URL pública da imagem |
| `kiwifyCheckoutUrl` | string | Link de checkout da Kiwify |
| `active` | boolean | `true` para aparecer no site |
| `createdAt` | timestamp | Data de criação |

### Collection: `offers`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `productId` | string | ID do produto na collection `products` |
| `discountPercent` | number | Percentual de desconto (ex: `20`) |
| `startDate` | timestamp | Início da promoção |
| `endDate` | timestamp | Fim da promoção |
| `active` | boolean | `true` para ativar |

> 💡 **Dica:** Use o **LumiMarketADM** para gerenciar produtos e ofertas sem mexer no banco diretamente.

---

## 🧪 Testar Localmente

O site usa módulos ES (`type="module"`), que exigem um servidor HTTP.

### Opção 1 — VS Code (recomendado)
Instale a extensão **Live Server** e clique em **"Go Live"** no `index.html`.

### Opção 2 — Python
```bash
cd LumiMarket
python3 -m http.server 8080
# Acesse: http://localhost:8080
```

### Opção 3 — Node.js (npx)
```bash
cd LumiMarket
npx serve .
```

> ⚠️ **Não** abra o `index.html` diretamente no navegador (`file://`) — os módulos ES não funcionarão.

---

## 🚀 Publicar no Netlify

### Método 1 — Drag & Drop (mais simples)
1. Acesse [netlify.com](https://netlify.com) e faça login
2. Arraste a pasta `LumiMarket` para a área de upload
3. O site estará no ar em segundos!

### Método 2 — Git + Deploy Automático
1. Envie o código para um repositório no GitHub
2. No Netlify → **"Add new site"** → **"Import from Git"**
3. Selecione o repositório e a pasta `LumiMarket`
4. Clique em **"Deploy site"**

### Configurações do Netlify
- **Publish directory:** `LumiMarket` (ou `.` se estiver na raiz)
- **Build command:** deixar em branco (site estático)

---

## 🔒 Autorização no Firebase (CORS)

Se o Firebase bloquear requisições do Netlify, adicione o domínio do site nas configurações:

1. Console Firebase → **Authentication** → **Settings** → **Authorized domains**
2. Adicione o domínio do Netlify (ex: `lumimarket.netlify.app`)

---

## 📁 Estrutura de Arquivos

```
LumiMarket/
├── index.html      ← Página principal
├── style.css       ← Estilos (tema dark com amber)
├── script.js       ← Lógica: busca Firestore, renderiza produtos/ofertas
├── firebase.js     ← Configuração do Firebase SDK v10
└── assets/         ← Imagens locais (opcional)
```

---

## ❓ Problemas Comuns

| Problema | Solução |
|----------|---------|
| Produtos não aparecem | Verifique se `active: true` nos docs do Firestore |
| Erro de CORS | Adicione o domínio em Auth → Authorized Domains |
| `firebase.js` não carrega | Verifique se está usando um servidor HTTP local |
| Promoções não aplicam | Verifique se `startDate` e `endDate` são timestamps válidos |
