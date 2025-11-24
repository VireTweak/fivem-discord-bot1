# FiveM Player Tracker Discord Bot (Node.js) - Setup Anleitung

## 📋 Voraussetzungen

- Node.js (Version 16.9.0 oder höher) - Download: https://nodejs.org/
- Ein Discord Account
- npm (wird mit Node.js installiert)

## 🚀 Schnellstart (3 Schritte)

### Schritt 1: Discord Bot erstellen

1. Gehe zu https://discord.com/developers/applications
2. Klicke auf **"New Application"**
3. Gib deinem Bot einen Namen (z.B. "FiveM Tracker")
4. Gehe zu **"Bot"** im linken Menü
5. Klicke auf **"Add Bot"**
6. Scrolle zu **"Privileged Gateway Intents"** und aktiviere:
   - ✅ **MESSAGE CONTENT INTENT** (sehr wichtig!)
7. Kopiere den Bot Token:
   - Klicke auf **"Reset Token"** (falls nötig)
   - Klicke auf **"Copy"**

### Schritt 2: Bot zum Server einladen

1. Gehe zu **"OAuth2"** → **"URL Generator"**
2. Wähle unter **"SCOPES"**:
   - ✅ bot
3. Wähle unter **"BOT PERMISSIONS"**:
   - ✅ Send Messages
   - ✅ Embed Links
   - ✅ Read Message History
4. Kopiere die generierte URL am Ende der Seite
5. Öffne die URL in deinem Browser
6. Wähle deinen Server aus und autorisiere den Bot

### Schritt 3: Bot installieren und starten

#### Option A: Mit Environment Variables (.env) - EMPFOHLEN

1. **Projekt einrichten:**
   ```bash
   npm install
   ```

2. **Environment Datei erstellen:**
   - Kopiere `.env.example` zu `.env`:
   ```bash
   copy .env.example .env
   ```
   
3. **Token einfügen:**
   - Öffne die `.env` Datei
   - Füge deinen Bot Token ein:
   ```
   DISCORD_TOKEN=dein_bot_token_hier
   SERVER_ID=mak3dv
   ```

4. **Bot starten:**
   ```bash
   node bot-with-env.js
   ```
   
   Oder mit automatischem Neustart bei Änderungen:
   ```bash
   npm run dev
   ```

#### Option B: Ohne .env (Einfache Version)

1. **Projekt einrichten:**
   ```bash
   npm install
   ```

2. **Token direkt einfügen:**
   - Öffne `bot.js`
   - Ersetze in Zeile 15:
   ```javascript
   const TOKEN = 'DEIN_BOT_TOKEN';
   ```
   mit deinem echten Token

3. **Bot starten:**
   ```bash
   node bot.js
   ```

## 🎮 Verfügbare Befehle

### !spieler <n>
Sucht nach Spielern mit einem bestimmten Namen
```
Beispiele:
!spieler Max          → Zeigt alle Spieler mit "Max" im Namen
!spieler admin        → Zeigt alle Spieler mit "admin" im Namen
!spieler John Doe     → Sucht nach "John Doe"
```

### !online
Zeigt die Gesamtzahl der aktuell online Spieler
```
Beispiel:
!online              → Zeigt Server Status mit Spieleranzahl
```

### !help oder !hilfe
Zeigt eine Übersicht aller verfügbaren Befehle
```
Beispiel:
!help                → Zeigt diese Hilfe
!hilfe               → Zeigt diese Hilfe (deutsch)
```

## 📁 Projektstruktur

```
fivem-bot/
├── bot.js                 # Einfache Version (Token direkt im Code)
├── bot-with-env.js        # Version mit .env Support (empfohlen)
├── package.json           # Projekt-Konfiguration
├── .env.example           # Beispiel für Environment Variables
├── .env                   # Deine Token (erstelle diese Datei selbst)
└── README.md              # Diese Anleitung
```

## ⚙️ Features

✅ Echtzeit-Spielersuche auf deinem FiveM Server
✅ Case-insensitive Suche (Groß-/Kleinschreibung egal)
✅ Übersichtliche Embeds mit Farben und Icons
✅ Zeigt bis zu 10 Spieler pro Suche (verhindert Spam)
✅ Server Status Anzeige
✅ Fehlerbehandlung und hilfreiche Fehlermeldungen

## 🔧 Troubleshooting

### Bot startet nicht
- ✅ Überprüfe, ob Node.js installiert ist: `node --version`
- ✅ Überprüfe, ob alle Dependencies installiert sind: `npm install`
- ✅ Stelle sicher, dass der Token korrekt ist
- ✅ Überprüfe die .env Datei (falls verwendet)

### Bot antwortet nicht auf Befehle
- ✅ Stelle sicher, dass **"MESSAGE CONTENT INTENT"** aktiviert ist
- ✅ Überprüfe, ob der Bot die Berechtigung hat, Nachrichten zu lesen und zu senden
- ✅ Stelle sicher, dass du das Prefix `!` verwendest

### "Keine Spieler online" Fehler
- ✅ Überprüfe, ob der FiveM Server online ist
- ✅ Teste die URL: https://servers.fivem.net/servers/detail/mak3dv
- ✅ Die FiveM API könnte temporär nicht verfügbar sein

### Bot disconnected/crashed
- ✅ Überprüfe die Console auf Fehlermeldungen
- ✅ Stelle sicher, dass deine Internetverbindung stabil ist
- ✅ Verwende `npm run dev` für automatischen Neustart

## 📝 Anpassungen

### Anderen FiveM Server verwenden

**Mit .env:**
Ändere in der `.env` Datei:
```
SERVER_ID=deine_server_id
```

**Ohne .env:**
Ändere in `bot.js` Zeile 14:
```javascript
const SERVER_ID = 'deine_server_id';
```

### Command Prefix ändern

Ändere in der Bot-Datei (Zeile ~37):
```javascript
if (!message.content.startsWith('!')) return;
```
zu
```javascript
if (!message.content.startsWith('?')) return;  // Nutzt ? statt !
```

### Bot Status ändern

Ändere in der Bot-Datei (bei "ready" Event):
```javascript
client.user.setActivity('FiveM Server', { type: 'WATCHING' });
```

Verfügbare Types: `PLAYING`, `WATCHING`, `LISTENING`, `COMPETING`

## 🔒 Sicherheit

⚠️ **WICHTIG:**
- Teile deinen Bot Token NIEMALS mit anderen!
- Füge `.env` zur `.gitignore` hinzu, wenn du das Projekt auf GitHub hochlädst
- Wenn dein Token geleaked wurde, generiere sofort einen neuen in der Discord Developer Console

Erstelle eine `.gitignore` Datei:
```
node_modules/
.env
*.log
```

## 📚 Dependencies

- **discord.js** (v14.14.1) - Discord API Wrapper
- **axios** (v1.6.2) - HTTP Client für API Requests
- **dotenv** (v16.3.1) - Environment Variables Support

## 🆘 Support

Bei Problemen oder Fragen:
1. Überprüfe diese Anleitung nochmal
2. Schau in die Console nach Fehlermeldungen
3. Stelle sicher, dass alle Schritte korrekt befolgt wurden

## 📜 Lizenz

MIT License - Nutze den Bot frei für deine Zwecke!
