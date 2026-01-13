const { SlashCommandBuilder } = require('@discordjs/builders');
const { normalizeYoutubeUrl } = require('../utils/youtubeUrlNormalizer');
const { performSearchAndSelect } = require('../utils/musicSearcher');
const { MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Plays a song or playlist from various sources.')
        .addStringOption(option =>
            option
                .setName('query')
                .setDescription("A song title or song's url.")
                .setRequired(true)
        ),

    execute: async ({ client, interaction }) => {
        // We should not defer the reply here, because performSearchAndSelect will do it.
        // await interaction.deferReply(); 

        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            // If we defer, we have to use followUp. If not, we can use reply.
            return interaction.reply({
                content: 'You need to be in a voice channel to play music!',
                flags: MessageFlags.Ephemeral
            });
        }

        const query = interaction.options.getString('query');
        console.log(`-[Play Command]- Received query: "${query}" from user: ${interaction.user.tag}`);
        if(!query) {
            return interaction.reply({ content: '❌ No query provided.', flags: MessageFlags.Ephemeral });
        }

        // Check if the query is a URL
        const isUrl = query.startsWith('http://') || query.startsWith('https://');

        if (isUrl) {
            await interaction.deferReply();
            const normalizedUrl = normalizeYoutubeUrl(query);
            console.log(`-[Play Command]- Normalized URL: ${normalizedUrl}`);

            try {
                // Let DisTube handle the URL.
                await client.distube.play(voiceChannel, normalizedUrl, {
                    textChannel: interaction.channel,
                    member: interaction.member
                });
                
                return interaction.followUp({ content: `🎵 Playing from URL...` });
            } catch (e) {
                console.error(e);
                return interaction.followUp({ content: `❌ Something went wrong: ${e.message}`, flags: MessageFlags.Ephemeral });
            }
        } else {
            // If it's not a URL, perform a search
            const selectedSong = await performSearchAndSelect(interaction, query, client);
            console.log(`-[Play Command]- Selected song from search: ${selectedSong ? selectedSong.name : 'None'}`);
            if (selectedSong) {
                try {
                    await client.distube.play(voiceChannel, selectedSong.url, {
                        textChannel: interaction.channel,
                        member: interaction.member
                    });
                    // The 'addSong' or 'playSong' events will provide feedback to the user.
                    // The ephemeral message in performSearchAndSelect already confirms the selection.
                } catch (e) {
                    console.error(e);
                    // The interaction is already handled in performSearchAndSelect, 
                    // but we might need to send a new message if playing fails.
                    await interaction.channel.send({ content: `❌ Something went wrong while trying to play the selected song: ${e.message}`});
                }
            }
            // If selectedSong is null, performSearchAndSelect has already handled the interaction response.
        }
    }
};