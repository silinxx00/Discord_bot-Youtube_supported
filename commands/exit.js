const { SlashCommandBuilder } = require('@discordjs/builders');
//const { EmbedBuilder } = require('discord.js');

const quit_messages_list = [
    "Bye bye! 👋",
    "Goodbye! See you later! 👋",
    "Why kicking me out? 😢",
    "Don't miss me too much! 😜",
    "Why bullying me? 😭",
    "Noooooooo! 😭",
    "I don't want to leave! 😢",
    "Blah blah blah... I'm leaving now! 😜",
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('exit')
        .setDescription('Exit the voice channel and clear the queue'),
        
    execute: async ({ client, interaction }) => {
        const botVoice = client.distube.voices.get(interaction.guild);
        if (!botVoice) {
            return interaction.reply("I'm not in a voice channel!");
        }
        const userVoiceChannel = interaction.member.voice.channel;
        if (!userVoiceChannel || userVoiceChannel.id !== botVoice.channel.id) {
            return interaction.reply("You need to be in my voice channel to make me leave!");
        }
        
        const quit_message = quit_messages_list[Math.floor(Math.random() * quit_messages_list.length)];
        await interaction.reply(quit_message);
        
        await botVoice.leave();
    }
}