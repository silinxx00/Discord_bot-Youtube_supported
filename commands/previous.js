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
        
        try {
            await queue.previous();
            await interaction.reply("Playing the previous song! ⏪");
        } catch (e) {
            if (e.errorCode === 'NO_PREVIOUS') {
                await queue.stop();
                await interaction.reply("There is no previous song in the queue!");
            } else {
                console.error(e);
                await interaction.reply("An error occurred while trying to play the previous song.");
            }
        }
    }
};
