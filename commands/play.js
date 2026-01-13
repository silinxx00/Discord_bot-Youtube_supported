const { SlashCommandBuilder } = require('@discordjs/builders');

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
        await interaction.deferReply();

        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            return interaction.followUp({
                content: 'You need to be in a voice channel to play music!',
                ephemeral: true
            });
        }

        const query = interaction.options.getString('query');
        console.log(`-[Play Command]- Received query: "${query}" from user: ${interaction.user.tag}`);

        try {
            // Let DisTube handle the query. It can determine if it's a URL or a search term.
            await client.distube.play(voiceChannel, query, {
                textChannel: interaction.channel,
                member: interaction.member
            });
            
            // This message just confirms the command was received.
            // More detailed feedback (like "Added to queue" or "Now playing") 
            // is handled by DisTube events in the main bot file (index.js).
            return interaction.followUp({ content: `🔎 Searching for \`${query}\`...` });
        } catch (e) {
            console.error(e);
            return interaction.followUp({ content: `❌ Something went wrong: ${e.message}`, ephemeral: true });
        }
    }
};