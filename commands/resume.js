const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('resume')
        .setDescription('Resume the current song'),
    execute: async ({ client, interaction }) => {
        const queue = client.distube.getQueue(interaction.guild);
        if (!queue) {
            await interaction.reply('There is nothing to resume!');
            return;
        }
        if (queue.paused) {
            await queue.resume();
            await interaction.reply("Current song has been resumed ▶️");
        } else {
            await interaction.reply('No music is paused!');
        }
    }
}