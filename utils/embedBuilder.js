const { EmbedBuilder } = require('discord.js');


function playingEmbed(queue, song){
    const cleanName = song.name.replace(/\s+/g, ' ').trim();
    return new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('▶️ Now Playing')
        .setURL(song.url)
        .setAuthor({ name: song.user.tag, iconURL: song.user.displayAvatarURL()})
        .setDescription(`[${cleanName}](${song.url})\n`)
        .setThumbnail(song.thumbnail)
        .addFields(
            { name: 'Duration', value: song.formattedDuration, inline: true },
            { name: 'Queue', value: `${queue.songs.length} songs`, inline: true },
        )
        .setTimestamp()
        .setFooter({ text: `Requested by ${song.user.tag}`, iconURL: song.user.displayAvatarURL() });
}

function addingEmbed(queue, song){
    const cleanName = song.name.replace(/\s+/g, ' ').trim();
    return new EmbedBuilder()
        .setColor('#00ff00')
        .setTitle('➕ Added to Queue')
        .setURL(song.url)
        .setAuthor({ name: song.user.tag, iconURL: song.user.displayAvatarURL()})
        .setDescription(`[${cleanName}](${song.url})\n`)
        .setThumbnail(song.thumbnail)
        .addFields(
            { name: 'Duration', value: song.formattedDuration, inline: true },
            { name: 'Queue', value: `${queue.songs.length} songs`, inline: true },
        )
        .setTimestamp()
        .setFooter({ text: `Requested by ${song.user.tag}`, iconURL: song.user.displayAvatarURL() });
}

function searchResultEmbed(results){
    return new EmbedBuilder()
        .setColor('#ffc0cb')
        .setTitle('🔎 Choose a song')
        .setDescription(results.map((song, i) => {
            const cleanName = song.name.replace(/\s+/g, ' ').trim();
            const truncatedName = cleanName.length > 40 ? cleanName.substring(0, 37) + '...' : cleanName;
            return `**${i + 1}**. [${truncatedName}](${song.url}) - \`${song.formattedDuration}\`\n`
        }).join('\n'))
}

module.exports = { playingEmbed, addingEmbed, searchResultEmbed };