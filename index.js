const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const express = require('express');

// Express für Keep-Alive
const app = express();
const PORT = process.env.PORT || 3000;

// Web Server (hält Replit wach)
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>FiveM Discord Bot</title>
            <meta charset="utf-8">
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
                    color: #fff;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                }
                .container {
                    text-align: center;
                    padding: 60px 40px;
                    background: rgba(42, 42, 42, 0.9);
                    border-radius: 20px;
                    box-shadow: 0 10px 40px rgba(0, 255, 0, 0.2);
                    backdrop-filter: blur(10px);
                    max-width: 600px;
                }
                h1 { 
                    font-size: 2.5em; 
                    margin-bottom: 20px;
                    background: linear-gradient(45deg, #00ff00, #00cc00);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .status {
                    color: #00ff00;
                    font-size: 28px;
                    margin: 30px 0;
                    font-weight: bold;
                    text-shadow: 0 0 10px rgba(0, 255, 0, 0.5);
                }
                .info {
                    color: #aaa;
                    margin-top: 30px;
                    font-size: 16px;
                }
                .info p {
                    margin: 10px 0;
                    padding: 10px;
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 5px;
                }
                .pulse {
                    animation: pulse 2s infinite;
                }
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.5; }
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🤖 FiveM Discord Bot</h1>
                <div class="status pulse">✅ Bot ist online!</div>
                <p style="color: #888;">Der Bot läuft und ist bereit für Commands</p>
                <div class="info">
                    <p><strong>Server:</strong> ${client.guilds.cache.size} Server(s)</p>
                    <p><strong>Uptime:</strong> ${Math.floor(process.uptime() / 60)} Minuten</p>
                    <p><strong>Status:</strong> ${client.isReady() ? '🟢 Online' : '🔴 Offline'}</p>
                </div>
            </div>
        </body>
        </html>
    `);
});

app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        uptime: process.uptime(),
        discord: client.isReady() ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

app.get('/ping', (req, res) => {
    res.send('Pong! Bot is alive! 🏓');
});

// Discord Bot Setup
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

// FiveM Server Configuration
const SERVER_ID = process.env.SERVER_ID || 'mak3dv';
const API_URL = `https://servers-frontend.fivem.net/api/servers/single/${SERVER_ID}`;
const TOKEN = process.env.DISCORD_TOKEN;

// Funktion zum Abrufen der Spielerliste
async function fetchPlayers() {
    try {
        const response = await axios.get(API_URL);
        if (response.status === 200 && response.data.Data && response.data.Data.players) {
            return response.data.Data.players;
        }
        return [];
    } catch (error) {
        console.error('❌ Fehler beim Abrufen der Spielerdaten:', error.message);
        return null;
    }
}

// Bot Ready Event
client.once('ready', () => {
    console.log('═══════════════════════════════════════');
    console.log(`✅ ${client.user.tag} ist online und bereit!`);
    console.log(`📊 Bot läuft auf ${client.guilds.cache.size} Server(n)`);
    console.log(`🌐 FiveM Server ID: ${SERVER_ID}`);
    console.log('═══════════════════════════════════════');
    
    // Bot Status setzen
    client.user.setActivity('FiveM Server | !help', { type: 'WATCHING' });
    
    // Web Server starten (für Keep-Alive)
    app.listen(PORT, () => {
        console.log(`🌐 Web Server läuft auf Port ${PORT}`);
        console.log(`🔗 Health Check: http://localhost:${PORT}/health`);
        console.log('✅ Bot ist bereit für Befehle!');
    });
});

// Message Event Handler
client.on('messageCreate', async (message) => {
    // Ignoriere Bot-Nachrichten
    if (message.author.bot) return;

    // Prefix prüfen
    if (!message.content.startsWith('!')) return;

    const args = message.content.slice(1).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    // Command: !spieler <n>
    if (command === 'spieler') {
        if (args.length === 0) {
            return message.reply('❌ Bitte gib einen Spielernamen an!\n**Verwendung:** `!spieler <n>`');
        }

        const playerName = args.join(' ');
        const searchMsg = await message.channel.send(`🔍 Suche nach Spielern mit dem Namen **${playerName}**...`);

        const players = await fetchPlayers();

        if (players === null) {
            return searchMsg.edit('❌ Fehler beim Abrufen der Spielerdaten. Bitte versuche es später erneut.');
        }

        if (players.length === 0) {
            return searchMsg.edit('❌ Keine Spieler online oder Server nicht erreichbar.');
        }

        // Suche nach Spielern (case-insensitive)
        const matchingPlayers = players.filter(p => 
            p.name && p.name.toLowerCase().includes(playerName.toLowerCase())
        );

        if (matchingPlayers.length > 0) {
            const embed = new EmbedBuilder()
                .setTitle(`🎮 Spieler gefunden: ${playerName}`)
                .setDescription(`**Anzahl:** ${matchingPlayers.length} Spieler online`)
                .setColor(0x00FF00)
                .setTimestamp();

            // Zeige die ersten 10 gefundenen Spieler
            let playerList = matchingPlayers.slice(0, 10).map((p, index) => 
                `${index + 1}. **${p.name || 'Unbekannt'}** (ID: ${p.id || 'N/A'})`
            ).join('\n');

            if (matchingPlayers.length > 10) {
                playerList += `\n\n*...und ${matchingPlayers.length - 10} weitere Spieler*`;
            }

            embed.addFields({ name: '📋 Spielerliste', value: playerList, inline: false });
            embed.setFooter({ text: `Gesamt online: ${players.length} Spieler` });

            await searchMsg.delete();
            await message.channel.send({ embeds: [embed] });
        } else {
            await searchMsg.edit(
                `❌ Keine Spieler mit dem Namen **${playerName}** gefunden.\n` +
                `📊 Aktuell online: **${players.length} Spieler**`
            );
        }
    }

    // Command: !online
    else if (command === 'online') {
        const statusMsg = await message.channel.send('🔄 Lade Server-Daten...');
        
        const players = await fetchPlayers();

        if (players === null) {
            return statusMsg.edit('❌ Fehler beim Abrufen der Serverdaten.');
        }

        const embed = new EmbedBuilder()
            .setTitle('🌐 FiveM Server Status')
            .setColor(0x0099FF)
            .addFields(
                { name: '👥 Spieler Online', value: `**${players.length}** Spieler`, inline: true },
                { name: '🆔 Server ID', value: SERVER_ID, inline: true },
                { name: '🔗 Server Link', value: `[Zum Server](https://servers.fivem.net/servers/detail/${SERVER_ID})`, inline: false }
            )
            .setTimestamp()
            .setFooter({ text: 'FiveM Player Tracker' });

        await statusMsg.delete();
        await message.channel.send({ embeds: [embed] });
    }

    // Command: !help
    else if (command === 'help' || command === 'hilfe') {
        const embed = new EmbedBuilder()
            .setTitle('📋 Bot Befehle')
            .setDescription('Hier sind alle verfügbaren Befehle für den FiveM Player Tracker:')
            .setColor(0x9B59B6)
            .addFields(
                {
                    name: '!spieler <n>',
                    value: '```\nSucht nach Spielern mit einem bestimmten Namen\nund zeigt, wie viele online sind.\n\nBeispiel: !spieler Max```',
                    inline: false
                },
                {
                    name: '!online',
                    value: '```\nZeigt die Gesamtzahl der online Spieler\nund Server-Informationen an.\n\nBeispiel: !online```',
                    inline: false
                },
                {
                    name: '!help / !hilfe',
                    value: '```\nZeigt diese Hilfe-Nachricht an.\n\nBeispiel: !help```',
                    inline: false
                }
            )
            .setTimestamp()
            .setFooter({ text: 'Entwickelt für FiveM Community' });

        await message.channel.send({ embeds: [embed] });
    }

    // Unknown command
    else {
        // Leise ignorieren - keine Antwort auf unbekannte Commands
        return;
    }
});

// Error Handler
client.on('error', (error) => {
    console.error('❌ Discord Client Fehler:', error);
});

// Validierung vor dem Start
if (!TOKEN) {
    console.error('═══════════════════════════════════════');
    console.error('❌ FEHLER: Discord Bot Token fehlt!');
    console.error('');
    console.error('Auf Replit:');
    console.error('1. Klicke auf das Schloss-Symbol (🔒) links');
    console.error('2. Füge ein Secret hinzu:');
    console.error('   Key: DISCORD_TOKEN');
    console.error('   Value: dein_bot_token_hier');
    console.error('═══════════════════════════════════════');
    process.exit(1);
}

// Bot starten
console.log('🚀 Starte Discord Bot...');
client.login(TOKEN).catch((error) => {
    console.error('═══════════════════════════════════════');
    console.error('❌ Fehler beim Starten des Bots:', error.message);
    console.error('');
    console.error('Mögliche Ursachen:');
    console.error('- Bot Token ist ungültig');
    console.error('- Bot wurde in Discord Developer Portal gelöscht');
    console.error('- Netzwerkprobleme');
    console.error('═══════════════════════════════════════');
});

// Graceful Shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Bot wird heruntergefahren...');
    client.destroy();
    process.exit(0);
});
