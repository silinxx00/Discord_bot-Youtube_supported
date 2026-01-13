const { EmbedBuilder } = require('discord.js');


function playingEmbed(queue, song){
    return new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('▶️ Now Playing')
        .setURL(song.url)
        .setAuthor({ name: song.user.tag, iconURL: song.user.displayAvatarURL()})
        .setDescription(`[${song.name}](${song.url})`)
        .setThumbnail(song.thumbnail)
        .addFields(
            { name: 'Duration', value: song.formattedDuration, inline: true },
            { name: 'Queue', value: `${queue.songs.length} songs`, inline: true },
        )
        .setTimestamp()
        .setFooter({ text: `Requested by ${song.user.tag}`, iconURL: song.user.displayAvatarURL() });
}

function addingEmbed(queue, song){
    return new EmbedBuilder()
        .setColor('#00ff00')
        .setTitle('➕ Added to Queue')
        .setURL(song.url)
        .setAuthor({ name: song.user.tag, iconURL: song.user.displayAvatarURL()})
        .setDescription(`[${song.name}](${song.url})`)
        .setThumbnail(song.thumbnail)
        .addFields(
            { name: 'Duration', value: song.formattedDuration, inline: true },
            { name: 'Queue', value: `${queue.songs.length} songs`, inline: true },
        )
        .setTimestamp()
        .setFooter({ text: `Requested by ${song.user.tag}`, iconURL: song.user.displayAvatarURL() });
}
module.exports = { playingEmbed, addingEmbed };