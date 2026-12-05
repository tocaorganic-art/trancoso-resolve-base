# Vitrine estática do Trancoso Resolve

HTML puro gerado pelo `build.mjs` a partir dos textos das 32 páginas de serviço do app (`src/pages/servicos`). Sem servidor, sem Base44, sem custo: Firebase Hosting no plano Spark.

- Home + 32 páginas de serviço, sitemap, robots, 404.
- Formulário de lead grava no Firestore (coleção `leads_resolve`) e avisa por EmailJS; botão do WhatsApp oficial em todas as páginas.
- EXCEÇÃO autorizada pelo Tony (05/12/2026) à regra 6 do CLAUDE.md (sem CTA público de WhatsApp): vale só para esta vitrine estática.
- Fora desta vitrine (exigem servidor, ficam no app Base44 até a fase 2 em Supabase): cadastro de prestador, assinatura Asaas, chat com IA, painéis.

## Gerar
```
node static-site/build.mjs
```
Variáveis (públicas por natureza) em `static-site/.env.local`, ignorado pelo git: `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_API_KEY`, `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`.

## Publicar
O site de Hosting `trancoso-resolve-site` precisa existir no projeto `toca-eventos` (`firebase hosting:sites:create trancoso-resolve-site`). Se o nome estiver ocupado, troque o `site` em `firebase.json`.
Domínios próprios só com OK do Tony (hoje dão 402 no Base44).
