const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Bir kullanıcının sunucudaki yasağını kaldırır.')
        .addStringOption(option =>
            option.setName('kullanıcıid')
                .setDescription('Yasağı kaldırılacak kullanıcının ID si')
                .setRequired(true)),
    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
            return interaction.reply({ content: 'Bu komutu kullanmak için `Üyeleri Yasakla` yetkisine sahip olmalısınız.', ephemeral: true });
        }

        const userIdToUnban = interaction.options.getString('kullanıcıid');

        try {
            await interaction.guild.members.unban(userIdToUnban);
            await interaction.reply({ content: `Kullanıcı (${userIdToUnban}) başarıyla yasaktan kaldırıldı.` });
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Kullanıcının yasağını kaldırırken bir hata oluştu. Kullanıcı ID sinin doğru olduğundan veya kullanıcının gerçekten yasaklı olduğundan emin olun.', ephemeral: true });
        }
    },
};
