const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('next')
        .setDescription('Skip the current song'),
    execute: async ({ client, interaction }) => {
        const queue = client.distube.getQueue(interaction.guild);
        if (!queue || !queue.playing) {
            await interaction.reply('No music is being played!');
            return;
        }
        const song = queue.songs[0];
        await queue.skip();
        await interaction.reply({
            content: `⏭️ Skipped **${song?.name || 'the current song'}**`
        });
    }
}