const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Belirtilen kullanıcıyı sunucudan yasaklar.')
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Yasaklanacak kullanıcı')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('sebep')
                .setDescription('Yasaklama sebebi')),
    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
            return interaction.reply({ content: 'Bu komutu kullanmak için `Üyeleri Yasakla` yetkisine sahip olmalısınız.', ephemeral: true });
        }

        const userToBan = interaction.options.getUser('kullanıcı');
        const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';
        const memberToBan = interaction.guild.members.cache.get(userToBan.id);

        if (!memberToBan) {
            return interaction.reply({ content: 'Bu kullanıcı sunucuda bulunmuyor.', ephemeral: true });
        }

        if (!memberToBan.bannable) {
            return interaction.reply({ content: 'Bu kullanıcıyı yasaklayamam. Rolü benim rolümden daha yüksek olabilir.', ephemeral: true });
        }

        try {
            await memberToBan.ban({ reason: reason });
            await interaction.reply(`${userToBan.tag} başarıyla yasaklandı. Sebep: ${reason}`);
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Kullanıcıyı yasaklarken bir hata oluştu.', ephemeral: true });
        }
    },
};
