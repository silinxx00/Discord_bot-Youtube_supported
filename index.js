require("dotenv").config();
let sodium;
let sodiumReady;
try {
    sodium = require('sodium-native');
    sodiumReady = Promise.resolve();
    globalThis.sodium = sodium;
    console.log('Using sodium-native for voice encryption.');
} catch (e) {
    sodium = require('libsodium-wrappers');
    sodiumReady = sodium.ready;
    globalThis.sodium = sodium;
    console.log('Using libsodium-wrappers for voice encryption.');
}

const { REST } = require("@discordjs/rest");
const { Routes } = require("discord-api-types/v10");
const { Client, IntentsBitField, Collection, Events } = require("discord.js");
const { playingEmbed, addingEmbed } = require("./utils/embedBuilder");
const { DisTube } = require("distube");
const { YtDlpPlugin } = require("@distube/yt-dlp");

const fs = require("node:fs");
const path = require("node:path");
const { logSongPlay } = require('./utils/played_music_summary');
//const { on } = require("node:events");

const client = new Client({
    intents: [
        IntentsBitField.Flags.Guilds,
        IntentsBitField.Flags.GuildVoiceStates,
        IntentsBitField.Flags.GuildMessages
    ],
    disableMentions: { parse: ["users", "roles"] },
});

//Load all commands (moved back to original position)
const commands = [];
client.commands = new Collection();

const commandsPath = path.join(__dirname, "commands");
const commandFiles = fs
    .readdirSync(commandsPath)
    .filter((file) => file.endsWith(".js"));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);

    // Ensure the command has a 'data' property and a 'name' within it
    if (command.data && command.data.name) {
        client.commands.set(command.data.name, command);
        commands.push(command.data.toJSON());
    } else {
        console.warn(`The command at ${filePath} is missing a required "data" or "data.name" property.`);
    }
}

client.config = require("./config.js");


// Initialize DisTube after client is ready

async function main() {
    // Wait for sodium to be ready (libsodium-wrappers only)
    await sodiumReady;

    // Log sodium detection for debugging
    if (sodium && sodium.crypto_secretbox_easy) {
        console.log('Sodium implementation detected:', sodium.crypto_secretbox_easy.name || 'native');
    } else if (sodium && sodium.ready) {
        console.log('Sodium implementation detected: libsodium-wrappers');
    } else {
        console.log('No sodium implementation detected!');
    }
    require('@discordjs/voice');

    // Initialize DisTube
    client.distube = new DisTube(client, {
        plugins: [
            new YtDlpPlugin()
        ]
    });
    

    // DisTube event handlers for logging and interaction
    client.distube.on('playSong', (queue, song) => {
        console.log(`-[DisTube]- Playing '${song.name}' in '${queue.voiceChannel.name}'`);
        const embed = playingEmbed(queue, song);
        queue.textChannel?.send({ embeds: [embed] });
        
        // Log the song play
        if (song.url && song.member) {
            logSongPlay(song.url, song.name, song.member.id, song.member.user.username);
        }
    });

    client.distube.on('addSong', (queue, song) => {
        console.log(`-[DisTube]- Added '${song.name}' to the queue.`);
        const embed = addingEmbed(queue, song);
        queue.textChannel?.send({ embeds: [embed] });
    });

    client.distube.on('error', (error, queue) => {
        console.error('-[DisTube]- An error occurred:', error);
        if (queue && queue.textChannel) {
            queue.textChannel.send(`❌ Error: ${error.toString().slice(0, 2000)}`);
        } else {
            console.error('-[DisTube]- Error occurred but no text channel available to send message.');
        }
    });


    // Register commands for each guild on startup

    client.once(Events.ClientReady, () => {
        const guildIds = client.guilds.cache.map((g) => g.id);

        const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);
        for (const guildId of guildIds) {
            rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, guildId), {
                body: commands,
            })
            .then(() => console.log(`Successfully registered application commands to ${guildId}`))
            .catch(console.error);
        }
    });

    // You will need to update your commands/play.js to use distube instead of discord-player
    // Example: client.distube.play(voiceChannel, query, { textChannel, member });
    client.on("interactionCreate", async (interaction) => {
        if (!interaction.isCommand()) return;
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        try {
            await command.execute({client, interaction});
        } catch (error) {
            console.error(error);
        }
    });

    await client.login(process.env.TOKEN);
}

main();