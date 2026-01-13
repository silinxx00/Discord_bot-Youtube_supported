const { SlashCommandBuilder } = require('@discordjs/builders');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('previous')
        .setDescription('Plays the previous song in the queue'),
        
    execute: async ({ client, interaction }) => {
        const queue = client.distube.getQueue(interaction.guild);
        if (!queue) {
            return interaction.reply("There is no music playing!");
        }
        if (queue.previousSongs.length === 0) {
            return interaction.reply("There is no previous song in the queue!");
        }
        await queue.previous();
        await interaction.reply("Playing the previous song! ⏪");
    }
};
