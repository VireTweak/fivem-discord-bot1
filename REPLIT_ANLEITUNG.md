# Discord Bot auf Replit hosten - Komplette Anleitung

## 🎯 Was ist Replit?

Replit ist eine Online-IDE, wo du direkt im Browser coden und hosten kannst.

**Vorteile:**
✅ Komplett kostenlos (mit einigen Einschränkungen)
✅ Kein Git/GitHub nötig
✅ Code direkt im Browser
✅ Super einfaches Setup
✅ Instant Deployment

**Nachteile:**
⚠️ Schläft nach Inaktivität ein (kostenlose Version)
⚠️ Ressourcen sind limitiert
⚠️ Kann manchmal langsam sein

---

## 🚀 Methode 1: Von GitHub importieren (Empfohlen)

### Schritt 1: Code auf GitHub hochladen

Falls du den Code noch nicht auf GitHub hast:

```bash
# In deinem Bot-Ordner
git init
git add .
git commit -m "Initial commit"
gh repo create fivem-discord-bot --public --push
```

### Schritt 2: Repl von GitHub erstellen

1. Gehe zu https://replit.com/
2. Klicke **"Sign up"** (oder Login)
3. Wähle **"Sign up with GitHub"** (empfohlen)
4. Klicke oben links auf **"+ Create Repl"**
5. Wähle **"Import from GitHub"**
6. Füge deine GitHub URL ein:
   ```
   https://github.com/deinusername/fivem-discord-bot
   ```
7. Klicke **"Import from GitHub"**
8. Warte bis der Import fertig ist

### Schritt 3: Secrets konfigurieren

1. Klicke links auf das **"Secrets"** (Schloss) Symbol 🔒
2. Füge deine Secrets hinzu:

**Secret 1:**
- Key: `DISCORD_TOKEN`
- Value: `dein_discord_bot_token_hier`

**Secret 2:**
- Key: `SERVER_ID`
- Value: `mak3dv`

3. Klicke **"Add new secret"** für jedes Secret

### Schritt 4: Bot starten

1. In der Replit Shell (unten), führe aus:
   ```bash
   npm install
   ```

2. Klicke oben auf den grünen **"Run"** Button
3. Dein Bot sollte jetzt starten!

**Erfolgreiche Logs:**
```
✅ BotName#1234 ist online und bereit!
📊 Bot läuft auf 1 Server(n)
🌐 Web Server läuft auf Port 3000
```

---

## 🚀 Methode 2: Direkt auf Replit erstellen (Einfacher für Anfänger)

### Schritt 1: Neues Repl erstellen

1. Gehe zu https://replit.com/
2. **"Sign up"** oder **"Log in"**
3. Klicke **"+ Create Repl"**
4. Wähle Template: **"Node.js"**
5. Name: `fivem-discord-bot`
6. Klicke **"Create Repl"**

### Schritt 2: Dateien erstellen

#### 1. `package.json` erstellen

Klicke links auf **"Add file"** → Name: `package.json`

```json
{
  "name": "fivem-discord-bot",
  "version": "1.0.0",
  "description": "Discord Bot für FiveM Player Tracking",
  "main": "index.js",
  "scripts": {
    "start": "node index.js"
  },
  "dependencies": {
    "discord.js": "^14.14.1",
    "axios": "^1.6.2",
    "express": "^4.18.2"
  }
}
```

#### 2. `.env` erstellen

Klicke auf **"Secrets"** (🔒) links:
- Key: `DISCORD_TOKEN` → Value: `dein_bot_token`
- Key: `SERVER_ID` → Value: `mak3dv`

#### 3. `index.js` erstellen (Hauptdatei)

Lösche die vorhandene `index.js` und ersetze mit diesem Code:

```javascript
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const express = require('express');

// Express für Keep-Alive
const app = express();
const PORT = process.env.PORT || 3000;

// Web Server
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>FiveM Discord Bot</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background: #1a1a1a;
                    color: #fff;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                }
                .container {
                    text-align: center;
                    padding: 40px;
                    background: #2a2a2a;
                    border-radius: 10px;
                }
                .status {
                    color: #00ff00;
                    font-size: 24px;
                    margin: 20px 0;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🤖 FiveM Discord Bot</h1>
                <div class="status">✅ Bot ist online!</div>
                <p>Uptime: ${Math.floor(process.uptime() / 60)} Minuten</p>
            </div>
        </body>
        </html>
    `);
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
});

// Discord Bot
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

const SERVER_ID = process.env.SERVER_ID || 'mak3dv';
const API_URL = `https://servers-frontend.fivem.net/api/servers/single/${SERVER_ID}`;
const TOKEN = process.env.DISCORD_TOKEN;

async function fetchPlayers() {
    try {
        const response = await axios.get(API_URL);
        if (response.status === 200 && response.data.Data && response.data.Data.players) {
            return response.data.Data.players;
        }
        return [];
    } catch (error) {
        console.error('Fehler:', error.message);
        return null;
    }
}

client.once('ready', () => {
    console.log(`✅ ${client.user.tag} ist online!`);
    console.log(`📊 Bot läuft auf ${client.guilds.cache.size} Server(n)`);
    client.user.setActivity('FiveM Server', { type: 'WATCHING' });
    
    app.listen(PORT, () => {
        console.log(`🌐 Web Server auf Port ${PORT}`);
    });
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith('!')) return;

    const args = message.content.slice(1).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (command === 'spieler') {
        if (args.length === 0) {
            return message.reply('❌ Bitte Namen angeben: `!spieler <n>`');
        }

        const playerName = args.join(' ');
        await message.channel.send(`🔍 Suche **${playerName}**...`);

        const players = await fetchPlayers();
        if (!players) {
            return message.channel.send('❌ Fehler beim Abrufen der Daten.');
        }

        const matching = players.filter(p => 
            p.name && p.name.toLowerCase().includes(playerName.toLowerCase())
        );

        if (matching.length > 0) {
            const embed = new EmbedBuilder()
                .setTitle(`🎮 Spieler: ${playerName}`)
                .setDescription(`**Anzahl:** ${matching.length}`)
                .setColor(0x00FF00);

            let list = matching.slice(0, 10).map(p => 
                `• ${p.name} (ID: ${p.id})`
            ).join('\n');

            if (matching.length > 10) {
                list += `\n\n*...und ${matching.length - 10} weitere*`;
            }

            embed.addFields({ name: 'Spielerliste', value: list });
            embed.setFooter({ text: `Gesamt: ${players.length} Spieler` });

            await message.channel.send({ embeds: [embed] });
        } else {
            await message.channel.send(
                `❌ Keine Spieler gefunden.\n📊 Online: ${players.length}`
            );
        }
    }

    else if (command === 'online') {
        const players = await fetchPlayers();
        if (!players) {
            return message.channel.send('❌ Fehler.');
        }

        const embed = new EmbedBuilder()
            .setTitle('🌐 FiveM Server')
            .setColor(0x0099FF)
            .addFields(
                { name: '👥 Online', value: players.length.toString(), inline: true },
                { name: '🔗 Link', value: `[Server](https://servers.fivem.net/servers/detail/${SERVER_ID})`, inline: true }
            );

        await message.channel.send({ embeds: [embed] });
    }

    else if (command === 'help' || command === 'hilfe') {
        const embed = new EmbedBuilder()
            .setTitle('📋 Befehle')
            .setColor(0x9B59B6)
            .addFields(
                { name: '!spieler <n>', value: 'Sucht Spieler', inline: false },
                { name: '!online', value: 'Server Status', inline: false },
                { name: '!help', value: 'Diese Hilfe', inline: false }
            );

        await message.channel.send({ embeds: [embed] });
    }
});

client.on('error', console.error);

if (!TOKEN) {
    console.error('❌ Token fehlt!');
    process.exit(1);
}

client.login(TOKEN);
```

### Schritt 3: Dependencies installieren

1. Öffne die **Shell** (unten in Replit)
2. Führe aus:
   ```bash
   npm install
   ```

### Schritt 4: Bot starten

1. Klicke auf den grünen **"Run"** Button oben
2. Warte ~30 Sekunden
3. Dein Bot sollte online sein!

---

## 🔄 Keep-Alive: Bot 24/7 laufen lassen

Replit schläft nach Inaktivität ein. Hier sind 3 Lösungen:

### Lösung 1: UptimeRobot (Kostenlos & Einfach) ⭐

1. Kopiere deine Repl URL (z.B. `https://fivem-discord-bot.username.repl.co`)
2. Gehe zu https://uptimerobot.com/
3. **Sign Up** → **Add New Monitor**
4. Monitor Type: **HTTP(s)**
5. Friendly Name: `FiveM Bot`
6. URL: Deine Repl URL
7. Monitoring Interval: **5 minutes**
8. **Create Monitor**

✅ UptimeRobot pingt deinen Bot alle 5 Minuten → Bot bleibt wach!

### Lösung 2: Replit Always On (Kostenpflichtig)

- $7/Monat für "Always On"
- Bot läuft 24/7 ohne Einschlafen
- Bessere Performance

### Lösung 3: Cron-job.org (Kostenlos)

1. Gehe zu https://cron-job.org/
2. Registriere dich
3. Erstelle neuen Cron Job
4. URL: Deine Repl URL
5. Interval: `*/5 * * * *` (alle 5 Minuten)

---

## 🔧 Replit spezifische Tipps

### Secrets vs .env

- ❌ Nutze KEINE `.env` Datei auf Replit
- ✅ Nutze immer **"Secrets"** (🔒 Symbol)
- Secrets sind sicher und nicht im Code sichtbar

### Shell Commands

```bash
# Dependencies installieren
npm install

# Logs anschauen
# (werden automatisch angezeigt)

# Bot neu starten
# (klicke "Run" erneut)
```

### Repl Config

Replit erstellt automatisch eine `.replit` Datei:

```toml
run = "node index.js"
entrypoint = "index.js"

[nix]
channel = "stable-22_11"

[deployment]
run = ["sh", "-c", "node index.js"]
```

---

## 📊 Monitoring auf Replit

### Logs anschauen

- Alle Console-Ausgaben erscheinen im **Console** Tab
- Suche nach:
  ```
  ✅ BotName#1234 ist online!
  ```

### Webview nutzen

- Klicke oben auf **"Webview"**
- Siehst du die Status-Seite? → Bot läuft! ✅

---

## 🐛 Troubleshooting

### "Cannot find module 'discord.js'"

**Lösung:**
```bash
npm install discord.js axios express
```

### Bot startet nicht

**Lösung:**
1. Überprüfe Secrets (🔒)
2. Stelle sicher, dass `DISCORD_TOKEN` gesetzt ist
3. Schaue in Console nach Fehlern

### "Error: Used disallowed intents"

**Lösung:**
- Gehe zu https://discord.com/developers/applications
- Wähle deinen Bot
- Bot → Privileged Gateway Intents
- Aktiviere **"MESSAGE CONTENT INTENT"** ✅

### Repl lädt nicht / ist langsam

**Lösung:**
- Replit kann manchmal überlastet sein
- Warte ein paar Minuten
- Versuche es später nochmal
- Oder probiere einen anderen Browser

### "Out of memory" Error

**Lösung:**
- Free Tier hat limitierten RAM
- Lösche unnötige Dependencies
- Upgraden auf Replit Core ($7/Monat)

---

## 🎯 Checkliste

✅ Replit Account erstellt  
✅ Neues Repl erstellt  
✅ Alle Dateien hochgeladen  
✅ Secrets konfiguriert (DISCORD_TOKEN)  
✅ Dependencies installiert (`npm install`)  
✅ Bot läuft (grüner "Run" Button)  
✅ In Discord getestet (`!help`)  
✅ UptimeRobot eingerichtet (Keep-Alive)  

---

## 💡 Pro-Tipps

### 1. Mehrere Bots auf Replit

Du kannst mehrere Repls für verschiedene Bots haben!
- Jeder Bot = Eigenes Repl

### 2. Kollaboration

Du kannst andere einladen:
- Repl Settings → Invite → E-Mail eingeben

### 3. Version Control

Replit hat eingebautes Git:
- Klicke auf Version Control (links)
- Committe deine Änderungen

### 4. Mobile App

Replit hat eine Mobile App:
- iOS: https://apps.apple.com/app/replit/id1523278973
- Android: https://play.google.com/store/apps/details?id=com.replit.app

---

## 🆓 Kostenlos vs Bezahlt

### Replit Free Tier:
- ✅ Unbegrenzte Public Repls
- ✅ 500 MB Storage
- ✅ Basic Resources
- ⚠️ Schläft nach Inaktivität

### Replit Core ($7/Monat):
- ✅ Always On (24/7)
- ✅ 2GB RAM
- ✅ Mehr CPU
- ✅ Private Repls

**Empfehlung:** Starte mit Free + UptimeRobot!

---

## 🎉 Fertig!

Dein Bot läuft jetzt auf Replit!

**Nächste Schritte:**
1. Teste alle Befehle in Discord
2. Richte UptimeRobot ein
3. Customise den Bot nach deinen Wünschen

Bei Fragen: Schaue in die Replit Docs oder frag nach Hilfe!

**Replit Docs:** https://docs.replit.com/
