const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('server-info')
        .setDescription('Sunucu hakkında bilgileri gösterir.'),
    async execute(interaction) {
        const { guild } = interaction;
        const owner = await guild.fetchOwner();

        const embed = new EmbedBuilder()
            .setColor(0x0099FF)
            .setTitle(guild.name)
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .addFields(
                { name: 'Sunucu Sahibi', value: owner.user.tag, inline: true },
                { name: 'Sunucu ID', value: guild.id, inline: true },
                { name: 'Oluşturulma Tarihi', value: `<t:${parseInt(guild.createdTimestamp / 1000)}:F>`, inline: false },
                { name: 'Toplam Üye', value: `${guild.memberCount}`, inline: true },
                { name: 'Rol Sayısı', value: `${guild.roles.cache.size}`, inline: true },
                { name: 'Kanal Sayısı', value: `${guild.channels.cache.size}`, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: `İsteyen: ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL({ dynamic: true }) });

        await interaction.reply({ embeds: [embed] });
    },
};
