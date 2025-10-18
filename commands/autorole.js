const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const fs = require('fs');
const path = require('path');

const settingsPath = path.join(__dirname, '..', 'settings.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('otorol')
        .setDescription('Yeni üyelere otomatik rol verme ayarları.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageRoles)
        .addSubcommand(subcommand =>
            subcommand
                .setName('set')
                .setDescription('Otomatik olarak verilecek rolü ayarlar.')
                .addRoleOption(option => 
                    option.setName('rol')
                        .setDescription('Yeni üyelere verilecek rol.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('disable')
                .setDescription('Otomatik rol vermeyi devre dışı bırakır.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('status')
                .setDescription('Mevcut otomatik rol ayarını gösterir.')),
    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        let settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));

        if (subcommand === 'set') {
            const role = interaction.options.getRole('rol');
            
            if (role.managed) {
                return interaction.reply({ content: 'Botların veya entegrasyonların yönettiği rolleri seçemezsiniz.', ephemeral: true });
            }
            
            if (role.position >= interaction.guild.members.me.roles.highest.position) {
                return interaction.reply({ content: 'Bu rol benim en yüksek rolümden daha yüksek veya aynı seviyede. Lütfen botun rolünü bu rolün üzerine taşıyın.', ephemeral: true });
            }

            settings.autoRole = role.id;
            fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
            await interaction.reply({ content: `Otomatik rol başarıyla ${role} olarak ayarlandı.` });

        } else if (subcommand === 'disable') {
            settings.autoRole = null;
            fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
            await interaction.reply({ content: 'Otomatik rol verme başarıyla devre dışı bırakıldı.' });

        } else if (subcommand === 'status') {
            if (settings.autoRole) {
                const role = interaction.guild.roles.cache.get(settings.autoRole);
                if (role) {
                    await interaction.reply({ content: `Mevcut otomatik rol: ${role}` });
                } else {
                    await interaction.reply({ content: 'Bir rol ayarlanmış ancak sunucuda bulunamıyor. Lütfen `/otorol set` ile yeniden ayarlayın.' });
                }
            } else {
                await interaction.reply({ content: 'Otomatik rol verme şu anda aktif değil.' });
            }
        }
    },
};
