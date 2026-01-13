const { searchResultEmbed } = require('./embedBuilder');
const { MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const YouTube = require('youtube-sr').default;

async function performSearchAndSelect(interaction, query, client) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const results = await YouTube.search(query, { limit: 10, type: 'video' });

    if (!results || results.length === 0) {
        await interaction.editReply({ content: 'No results found for your query.'});
        return null;
    }

    const songs = results.map(video => ({
        name: video.title,
        url: `https://www.youtube.com/watch?v=${video.id}`,
        formattedDuration: video.durationFormatted,
        thumbnail: video.thumbnail.url,
        user: interaction.user
    }));

    const embed = searchResultEmbed(songs);
    
    // Create buttons for the top 5 results
    const songButtons = songs.slice(0, 5).map((song, index) => {
        return new ButtonBuilder()
            .setCustomId(`song_${index}`)
            .setLabel(`${index + 1}`)
            .setStyle(ButtonStyle.Primary);
    });

    const components = [];
    if(songButtons.length > 0) {
        const songRow = new ActionRowBuilder().addComponents(songButtons);
        components.push(songRow);
    }

    const cancelRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('cancel')
            .setLabel('Cancel')
            .setStyle(ButtonStyle.Danger)
    );
    components.push(cancelRow);

    const message = await interaction.editReply({ embeds: [embed], components: components, fetchReply: true });

    const collector = message.createMessageComponentCollector({ 
        componentType: ComponentType.Button, 
        time: 60000 // 1 minute timeout
    });

    return new Promise((resolve) => {
        collector.on('collect', async i => {
            if (i.user.id !== interaction.user.id) {
                return i.reply({ content: `You can't use these buttons.`, ephemeral: true });
            }

            await i.deferUpdate();

            if (i.customId === 'cancel') {
                await interaction.editReply({ content: 'Search cancelled.', embeds: [], components: [] });
                collector.stop();
                resolve(null);
                return;
            }

            const choice = parseInt(i.customId.split('_')[1], 10);
            const selectedSong = songs[choice];
            
            await interaction.editReply({ content: `You selected: **${selectedSong.name}**`, embeds: [], components: [] });
            collector.stop();
            resolve(selectedSong);
        });

        collector.on('end', async (collected, reason) => {
            if (reason === 'time') {
                await interaction.editReply({ content: 'Search timed out.', embeds: [], components: [] });
                resolve(null);
            }
        });
    });
}

module.exports = { performSearchAndSelect };