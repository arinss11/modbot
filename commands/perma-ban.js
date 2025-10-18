const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('perma-ban')
        .setDescription('Belirtilen kullanıcıyı ID ile sunucudan kalıcı olarak yasaklar.')
        .addStringOption(option =>
            option.setName('kullanıcıid')
                .setDescription('Yasaklanacak kullanıcının ID si')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('sebep')
                .setDescription('Yasaklama sebebi')),
    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
            return interaction.reply({ content: 'Bu komutu kullanmak için `Üyeleri Yasakla` yetkisine sahip olmalısınız.', ephemeral: true });
        }

        const userIdToBan = interaction.options.getString('kullanıcıid');
        const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';

        try {
            await interaction.guild.members.ban(userIdToBan, { reason: reason });
            await interaction.reply(`Kullanıcı ${userIdToBan} başarıyla kalıcı olarak yasaklandı. Sebep: ${reason}`);
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Kullanıcıyı yasaklarken bir hata oluştu. Kullanıcı ID sinin doğru olduğundan emin olun.', ephemeral: true });
        }
    },
};
