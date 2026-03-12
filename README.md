# ⚡ BotForge — AI Chatbot Platform

Ein vollständiges, produktionsreifes System zum Erstellen, Verwalten und Deployen von KI-Chatbots.

---

## 📦 Lieferumfang

```
botforge/
├── index.html          ← Admin Dashboard (vollständiges Frontend)
├── demo.html           ← Demo-Seite mit eingebettetem Widget
├── widget.js           ← Embeddable Chat Widget (vanilla JS)
└── backend/
    ├── server.js       ← Node.js + Express REST API
    └── package.json    ← Dependencies
```

---

## 🚀 Schnellstart

### 1. Admin Dashboard (Frontend)
Öffne `index.html` direkt im Browser — kein Build-Schritt nötig.

### 2. Widget Demo
Öffne `demo.html` im Browser, um das Chat-Widget auf einer Beispiel-Website zu sehen.

### 3. Backend API

```bash
cd backend
npm install

# .env erstellen:
cp .env.example .env
# OPENAI_API_KEY=sk-... eintragen

npm run dev       # Development mit nodemon
npm start         # Production
```

---

## ⚙️ Environment Variables (backend/.env)

```env
OPENAI_API_KEY=sk-your-openai-key
JWT_SECRET=min-32-zeichen-geheim-string
DATABASE_URL=sqlite:./botforge.db
PORT=3001
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development
```

Für **PostgreSQL** (Produktion):
```env
DATABASE_URL=postgres://user:pass@host:5432/botforge
```

---

## 🔌 API Dokumentation

### Auth

| Method | Endpoint               | Beschreibung          |
|--------|------------------------|-----------------------|
| POST   | `/api/auth/register`   | Neuen Admin registrieren |
| POST   | `/api/auth/login`      | Login, JWT erhalten   |
| GET    | `/api/auth/me`         | Eigenes Profil        |

### Bots

| Method | Endpoint              | Beschreibung                  |
|--------|-----------------------|-------------------------------|
| GET    | `/api/bots`           | Alle Bots des Admins          |
| POST   | `/api/bots`           | Neuen Bot erstellen           |
| GET    | `/api/bots/:id`       | Bot-Details + Knowledge Base  |
| PATCH  | `/api/bots/:id`       | Bot aktualisieren             |
| DELETE | `/api/bots/:id`       | Bot löschen                   |
| GET    | `/api/bots/:id/stats` | Performance-Statistiken       |

### Knowledge Base

| Method | Endpoint                              | Beschreibung            |
|--------|---------------------------------------|-------------------------|
| POST   | `/api/bots/:id/knowledge`             | Dokument hinzufügen     |
| PATCH  | `/api/bots/:id/knowledge/:entryId`    | Dokument aktualisieren  |
| DELETE | `/api/bots/:id/knowledge/:entryId`    | Dokument löschen        |

### Chat (Widget → Backend)

| Method | Endpoint    | Beschreibung                           |
|--------|-------------|----------------------------------------|
| POST   | `/v1/chat`  | Nachricht senden, Antwort erhalten     |

**Request Body:**
```json
{
  "bot_id": "uuid",
  "session_id": "bf_abc123",
  "message": "Wie hoch sind eure Preise?",
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

**Response:**
```json
{
  "reply": "Unsere Pläne starten ab €29/Monat...",
  "suggestions": ["Preisliste anzeigen", "Demo buchen"],
  "latencyMs": 820
}
```

---

## 🧩 Widget einbetten

Kopiere diesen Code in das `<body>`-Tag deiner Website:

```html
<script>
  window.BotForgeConfig = {
    botId:        "dein-bot-id",
    primaryColor: "#7c5cfc",
    position:     "bottom-right",
    title:        "Support",
    avatar:       "🤖",
    greeting:     "Hallo! Wie kann ich helfen? 👋",
    apiBase:      "https://api.deine-domain.com",
  };
</script>
<script async src="https://cdn.deine-domain.com/widget.js"></script>
```

### Widget Optionen

| Option         | Standard         | Beschreibung                     |
|----------------|------------------|----------------------------------|
| `botId`        | —                | **Pflicht**: Deine Bot-ID        |
| `primaryColor` | `#7c5cfc`        | Hauptfarbe des Widgets           |
| `position`     | `bottom-right`   | `bottom-right` oder `bottom-left`|
| `title`        | `Support`        | Anzeigename im Widget-Header     |
| `avatar`       | `🤖`             | Emoji oder Bild-URL              |
| `greeting`     | —                | Erste Nachricht des Bots         |
| `showBranding` | `true`           | "Powered by BotForge" anzeigen   |
| `apiBase`      | botforge API     | Eigener API-Endpunkt             |

### JavaScript API

```javascript
BotForge.open()              // Widget öffnen
BotForge.close()             // Widget schließen
BotForge.sendMessage("Hi")   // Nachricht programmatisch senden
```

---

## 🏗️ Architektur

```
┌─────────────────────────────────────────────────────────────┐
│                     Admin Dashboard                          │
│              (index.html — Vanilla JS/HTML)                  │
└──────────────────────┬──────────────────────────────────────┘
                       │ REST API + JWT
┌──────────────────────▼──────────────────────────────────────┐
│                  Backend API (Express.js)                     │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌───────────┐  │
│  │Auth & JWT│  │ Bot CRUD  │  │Knowledge │  │ Analytics │  │
│  └──────────┘  └───────────┘  └──────────┘  └───────────┘  │
│                       │                                      │
│              ┌─────────▼─────────┐                          │
│              │   Chat Endpoint   │◄── Widget (widget.js)    │
│              └─────────┬─────────┘                          │
│                        │                                     │
│              ┌─────────▼─────────┐                          │
│              │   OpenAI / LLM    │                          │
│              └───────────────────┘                          │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │         Sequelize ORM → SQLite / PostgreSQL            │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

### Admin Dashboard
- [x] Multi-Bot-Verwaltung
- [x] Bot erstellen mit Vorlagen (Support, Sales, Custom)
- [x] Persönlichkeit, System-Prompt, Ton konfigurieren
- [x] Knowledge Base: Text, URL-Crawl, Datei-Upload
- [x] Funktionen aktivieren/deaktivieren (Eskalation, E-Mail, Kalender etc.)
- [x] Live-Statistiken pro Bot
- [x] Chat-Vorschau im Browser
- [x] Embed-Code-Generator
- [x] Team-Verwaltung mit Rollen
- [x] Aktivitäts-Feed

### KI & Chat
- [x] GPT-4o, GPT-4o Mini, Claude Sonnet Support
- [x] Kontextbewusste Gespräche (History)
- [x] Knowledge Base Integration
- [x] Auto-Eskalation an Menschen
- [x] Intelligente Vorschläge nach Antworten

### Technisch
- [x] JWT-Authentifizierung
- [x] Rate Limiting
- [x] CORS-Schutz
- [x] SQLite (Dev) / PostgreSQL (Prod)
- [x] Session-basierte Gesprächsverfolgung
- [x] Versionierung der Knowledge Base
- [x] Mobil-optimiertes Widget + Dashboard

---

## 🗺️ Roadmap / Erweiterungen

- [ ] Vektorsuche für Knowledge Base (embeddings)
- [ ] Webhook-Integrationen (Zapier, Make.com)
- [ ] Shopify / WooCommerce Plugin
- [ ] A/B Testing für verschiedene System-Prompts
- [ ] E-Mail-Benachrichtigungen bei Eskalationen
- [ ] Gesprächs-Export (CSV, JSON)
- [ ] White-Label Option

---

## 🔒 Sicherheit (Produktion)

1. Starken `JWT_SECRET` verwenden (min. 32 Zeichen)
2. CORS auf deine Domain einschränken
3. Rate Limiting auf Widget-Endpunkt
4. HTTPS erzwingen
5. OpenAI API Key nur serverseitig

---

## 📄 Lizenz

MIT — frei für kommerzielle und private Nutzung.
