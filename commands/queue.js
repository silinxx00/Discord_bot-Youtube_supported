const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('queue')
        .setDescription('Show the current queue'),
    execute: async ({ client, interaction }) => {
        const queue = client.distube.getQueue(interaction.guild);
        if (!queue || !queue.songs.length) {
            await interaction.reply('There is nothing playing in the queue!');
            return;
        }
        const currentSong = queue.songs[0];
        const queueString = queue.songs.slice(1, 11).map((song, i) => {
            return `${i + 1}. ${song.name} - ${song.formattedDuration}`;
        }).join('\n');
        await interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setDescription(`**Now Playing**\n${currentSong.name} - ${currentSong.formattedDuration}\n\n**Up Next:**\n${queueString || 'Nothing'}`)
                    .setThumbnail(currentSong.thumbnail || null)
            ]
        });
    }
}
