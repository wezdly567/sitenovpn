# Сайт без VPN

Браузер пользователя ходит только на ваш прокси (Cloudflare Worker) и на GitHub Pages, а не на заблокированные сервисы напрямую.

## 1. Прокси (5 минут, бесплатно)
```
npm i -g wrangler
wrangler login
wrangler secret put GROQ_KEY     # вставьте НОВЫЙ ключ Groq
wrangler deploy
```
Получите адрес вида `https://codesolver-proxy.xxx.workers.dev`.
Вставьте его в `index.html` в константу `PROXY`.

## 2. Сайт на GitHub Pages
```
git init && git add . && git commit -m "init"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/РЕПО.git
git push -u origin main
```
Repo → Settings → Pages → Branch: main / root.
После этого в `wrangler.toml` поставьте `ALLOWED_ORIGINS = "https://ВАШ_ЛОГИН.github.io"` и снова `wrangler deploy`.

Если `*.workers.dev` или `github.io` у кого-то не открывается — привяжите свой домен к воркеру/Pages.
