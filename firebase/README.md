# Firebase do Trancoso Resolve

O app usa o projeto Firebase **toca-eventos** (o mesmo do Trancoso Eventos), no plano grátis Spark.
Tudo do Resolve fica em coleções com prefixo `resolve_`.

## O que precisa estar ligado (passos do Tony, uma vez)

1. **Authentication → Sign-in method:** ativar **E-mail/senha** e **Google**.
2. **Authentication → Settings → Authorized domains:** incluir `trancosoresolve.com.br` e `www.trancosoresolve.com.br`.
3. **Firestore → Regras:** colar o conteúdo de `firestore.resolve.rules` dentro de
   `match /databases/{database}/documents { ... }`, **sem apagar** os blocos que já existem
   (leads_resolve, orcamentos, leads_experience, experience_newsletter, leads_concierge,
   newsletter_concierge). Nunca usar `firebase deploy` das regras: apagaria as outras.
4. **Admin:** depois de criar a própria conta no site, abrir `resolve_usuarios/<seu uid>` no
   console do Firestore e trocar `role` para `admin`. O app nunca deixa ninguém se promover.
5. **Selo de prestador:** um prestador só aparece na vitrine pública com `verified: true`,
   que só o admin grava (pelo painel ou pelo console).
6. **Vercel:** as variáveis `VITE_FIREBASE_PROJECT_ID` e `VITE_FIREBASE_API_KEY` já existem
   no projeto `trancoso-resolve`. Se a chave do Firebase tiver restrição de domínio no Google Cloud,
   incluir `www.trancosoresolve.com.br`.

## Travas de serviço, pedido e avaliação (31/12/2026)

Colar o bloco novo **só depois** de o código correspondente estar no ar: a versão antiga grava a
avaliação com outro id e seria recusada.

## Fotos sem listagem (`resolve_arquivos`)

No console (Firestore → Regras), dentro de `match /resolve_arquivos/{id}`, trocar só a linha
`allow read: if true;` por estas duas e publicar:

```
      allow get: if true;
      allow list: if rsAdmin();
```

## Testes das regras (emulador)

Precisa de Java 21 e firebase-tools 14 (o 15+ pede Java 25).

```bash
# numa pasta à parte, com firebase.json apontando para um firestore.rules que embrulha o bloco
npx firebase emulators:exec --only firestore --project demo-resolve "node regras-resolve.test.mjs"
npx firebase emulators:exec --only auth,firestore --project demo-resolve "cd <repo> && npx vitest run src/api/client.emulador.test.js"
```

## Leitura dos pedidos do formulário pelo admin (`leads_resolve`)

A tela **Pedidos** do painel admin (`/AdminPedidos`) lê `leads_resolve`. A regra publicada hoje
(vem do repositório do Trancoso Eventos) bloqueia toda leitura. Para o admin ler, trocar no console,
dentro de `match /leads_resolve/{id}`, só a última linha:

```
// antes
      allow read, update, delete: if false;
// depois
      allow read: if rsAdmin();
      allow update, delete: if false;
```

`rsAdmin()` já existe no bloco do Resolve (mesmo nível), então funciona sem mais nada.
O `allow create` fica igual: o formulário público continua gravando do mesmo jeito.
