const { SlashCommandBuilder } = require('@discordjs/builders');
const { performSearchAndSelect } = require('./../utils/musicSearcher');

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
        // Defer reply to acknowledge the command quickly
        await interaction.deferReply();

        const query = interaction.options.getString('query');
        const voiceChannel = interaction.member.voice.channel;

        if (!voiceChannel) {
            return interaction.followUp({
                content: 'You need to be in a voice channel to search for music!',
                ephemeral: true
            });
        }

        const selectedSong = await performSearchAndSelect(interaction, query, client);

        if (selectedSong) {
            try {
                await client.distube.play(voiceChannel, selectedSong.url, {
                    textChannel: interaction.channel,
                    member: interaction.member
                });
                // The followUp for play will be handled by the distube 'addSong' or 'playSong' events
                // However, the initial ephemeral reply from search needs to be updated or cleared
                // Since performSearchAndSelect already updates the ephemeral message, we are good.
            } catch (e) {
                console.error(e);
                return interaction.followUp({ content: `❌ Something went wrong while trying to play the selected song: ${e.message}`, ephemeral: true });
            }
        }
        // If selectedSong is null, performSearchAndSelect already handled the message (timeout/cancel)
    }
};
