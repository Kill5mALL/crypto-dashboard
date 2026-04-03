# CryptoDash - Crypto Analytics Dashboard

[Russian Version Below / Русская версия ниже]

A multi-language, high-performance cryptocurrency and finance dashboard built with **Nuxt 3**, **Vue 3**, and **TypeScript**. This project features a state-of-the-art UI with dynamic themes, real-time analytics, and a secure backend proxy.

![UI Status](https://img.shields.io/badge/UI-Premium-3fb950?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Stack-Nuxt--3-00dc82?style=for-the-badge&logo=nuxtdotjs)
![Language](https://img.shields.io/badge/Language-TypeScript-3178c6?style=for-the-badge&logo=typescript)

---

## О проекте (RU)

**CryptoDash** — это современная аналитическая платформа для мониторинга криптовалютного рынка. Проект задуман как высокопроизводительная альтернатива громоздким дашбордам, с акцентом на визуальную эстетику, простоту и пользовательский опыт. 

### Основные возможности:
- **Аналитика в реальном времени**: Обзор топовых монет и детальные графики.
- **Динамические темы**: Полная кастомизация интерфейса (пресеты + любой HEX цвет).
- **Локализация**: Поддержка русского(неполная) и английского языков.
- **Персональные API**: Возможность использовать собственный ключ CoinGecko для снятия ограничений.
- **Живой поиск**: Быстрый поиск по всем активам CoinGecko.
- **Личный кабинет**: Управление профилем и сохранение настроек.

---

## 🚀 How to Use / Как пользоваться

1. **Market Overview**: View the top 15 cryptocurrencies by market cap on the home page.
2. **Search**: Use the search bar in the sidebar to find any specific coin instantly.
3. **API Setup**: Enter your personal CoinGecko API key in **Settings > API Configuration** to bypass public rate limits.
4. **Coin Details**: Click on any coin to see its historical price chart and detailed statistics.
5. **Settings**: Go to the Settings page to change the interface language or customize the dashboard's color scheme.
6. **Account**: Register or log in to manage your local profile and avatar.

## 🛠 Tech Stack / Стек технологий

- **Logic**: TypeScript & JavaScript (ES6+)
- **Framework**: [Nuxt 3](https://nuxt.com/) (Vue 3 core)
- **Styling**: Modern Vanilla CSS (Variables, Glassmorphism, CSS Grid/Flexbox)
- **State Management**: Vue Composition API (`ref`, `computed`, `useState`) + **LocalStorage persistence**.
- **Backend/API**: Nuxt Server Routes (Nitro) acting as a secure proxy.

## 🔌 API Integration / Использование API

The project uses the **CoinGecko API (v3)**. To ensure security and performance:
- Requests are handled via a **server-side proxy** (`/server/api`).
- **Hybrid API Key Logic**: 
  - If a user provides their own API key in Settings, the dashboard uses it for all requests (stored locally in browser).
  - If no user key is provided, the dashboard falls back to the site owner's key configured in `.env`.
- Data includes market caps, trading volumes, dominance, and historical price points for charts.

## 📁 Project Structure / Структура проекта

```text
├── assets/css/      # Global styles and design system
├── components/      # Reusable UI components (Charts, Lists)
├── composables/     # State management and business logic
├── layouts/         # Main application shell and search logic
├── pages/           # Application routes (Index, Coin, Settings, etc.)
├── server/api/      # Secure API proxy routes
├── utils/           # Translation overrides and helper functions
└── public/          # Static assets
```

## 🏗 Installation / Установка

1. Install dependencies: `npm install`
2. Set up `.env` from `.env.example`.
3. Run dev server: `npm run dev`

---
Built by Kill5mALL.
