const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pause')
        .setDescription('Pause the current song'),
    execute: async ({ client, interaction }) => {
        const queue = client.distube.getQueue(interaction.guild);
        if (!queue) {
            await interaction.reply('There is nothing to pause!');
            return;
        }
        if (queue.paused) {
            await interaction.reply('The music is already paused!');
            return;
        }
        await queue.pause();
        await interaction.reply("Current song has been paused ⏸️");
    }
}