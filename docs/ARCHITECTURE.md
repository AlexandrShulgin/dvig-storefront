# Архитектура витрины

Демо состоит из двух Cloudflare Workers. Браузер работает с одним адресом, включая HTTP API и WebSocket. Номер телефона, избранное, корзина, заказы и чаты относятся к аккаунту в D1.

```mermaid
flowchart LR
  Browser["Браузер · React"] --> Storefront["dvig · SSR и статика"]
  Storefront -->|Service binding| API["Worker API"]
  API --> D1["Cloudflare D1"]
  API --> DO["Durable Objects · WebSocket"]
```

## Каталог и заказы

Каталог использует отдельные записи для товара, предложения и склада. Фасеты и город влияют на список предложений, а при оформлении API пересчитывает цену выбранных позиций. Миграции и тестовый набор показывают форму данных и позволяют запускать сценарии без внешних сервисов.

Импорт каталога вынесен в `cloudflare/catalog`. Он принимает подготовленные записи и загружает их в D1. Демо допускает тестовые цены, фото-заглушки и тестовое оформление. Полный каталог публичного стенда хранится в развёрнутой D1.

## Чат

Сообщение записывается в D1, после чего Worker отправляет событие в WebSocket. История и список диалогов восстанавливаются из API после обновления и повторного входа. Для вложений демо использует ограниченное хранение в D1.

## Развёртывание

Определите имя витрины, API Worker, ID своей D1 и домен в `wrangler.jsonc` и `cloudflare/catalog/wrangler.jsonc`. Назначьте API Worker тот же service binding, который указан в конфигурации витрины. Затем примените миграции к своей базе, опубликуйте API, соберите витрину и опубликуйте её.

```bash
npx wrangler d1 migrations apply CATALOG --config cloudflare/catalog/wrangler.jsonc --remote
npx wrangler deploy --config cloudflare/catalog/wrangler.jsonc
npm run build:vinext
npx wrangler deploy --config dist/server/wrangler.json
```

`public/fallback.html` содержит страницу недоступности. Service Worker сохраняет её после успешного посещения. Если сеть блокирует первое подключение к Cloudflare, браузер не сможет скачать ни сайт, ни его заглушку, поэтому инструкция про VPN также есть в README.

## Связь с Django

[Django-бэкенд](https://github.com/AlexandrShulgin/dvig-backend) содержит основное серверное приложение с бизнес-моделями, административными интерфейсами и интеграциями. Публичное демо обращается к Worker API и использует свою D1.
