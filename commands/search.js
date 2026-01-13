const { SlashCommandBuilder } = require('@discordjs/builders');
const { performSearchAndSelect } = require('./../utils/musicSearcher');
const { MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('search')
        .setDescription('Searches for a song and lets you select from the results.')
        .addStringOption(option =>
            option
                .setName('query')
                .setDescription("The song title or artist to search for.")
                .setRequired(true)
        ),
    execute: async ({ client, interaction }) => {
        // DO NOT defer reply here. performSearchAndSelect handles it.
        // await interaction.deferReply();

        const query = interaction.options.getString('query');
        const voiceChannel = interaction.member.voice.channel;

        if (!voiceChannel) {
            return interaction.reply({
                content: 'You need to be in a voice channel to search for music!',
                flags: MessageFlags.Ephemeral
            });
        }

        const selectedSong = await performSearchAndSelect(interaction, query, client);

        if (selectedSong) {
            try {
                const url = selectedSong.url;
                await client.distube.play(voiceChannel, url, {
                    textChannel: interaction.channel,
                    member: interaction.member
                });
                // The followUp for play will be handled by the distube 'addSong' or 'playSong' events.
                // performSearchAndSelect has already handled the feedback for the selection itself.
            } catch (e) {
                console.error(e);
                // This followUp should be fine since the interaction is already replied to and this would be a subsequent message.
                // However, to be safe and consistent, we could use channel.send
                await interaction.channel.send({ content: `❌ Something went wrong while trying to play the selected song: ${e.message}`});
            }
        }
        // If selectedSong is null, performSearchAndSelect already handled the message (timeout/cancel)
    }
};
