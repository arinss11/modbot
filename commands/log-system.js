const { SlashCommandBuilder, PermissionsBitField, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');

const settingsPath = path.join(__dirname, '..', 'settings.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('log-sistemi')
        .setDescription('Giriş-çıkış mesaj ayarları.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('set-welcome')
                .setDescription('Hoş geldin mesajlarının gönderileceği kanalı ayarlar.')
                .addChannelOption(option =>
                    option.setName('kanal')
                        .setDescription('Hoş geldin mesaj kanalı.')
                        .addChannelTypes(ChannelType.GuildText)
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('set-goodbye')
                .setDescription('Güle güle mesajlarının gönderileceği kanalı ayarlar.')
                .addChannelOption(option =>
                    option.setName('kanal')
                        .setDescription('Güle güle mesaj kanalı.')
                        .addChannelTypes(ChannelType.GuildText)
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('disable')
                .setDescription('Belirtilen log sistemini kapatır.')
                .addStringOption(option =>
                    option.setName('sistem')
                        .setDescription('Kapatılacak sistem.')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Hoş Geldin', value: 'welcome' },
                            { name: 'Güle Güle', value: 'goodbye' }
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('status')
                .setDescription('Mevcut log ayarlarını gösterir.')),
    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        let settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));

        if (subcommand === 'set-welcome') {
            const channel = interaction.options.getChannel('kanal');
            settings.welcomeChannel = channel.id;
            fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
            await interaction.reply({ content: `Hoş geldin kanalı başarıyla ${channel} olarak ayarlandı.` });
        } else if (subcommand === 'set-goodbye') {
            const channel = interaction.options.getChannel('kanal');
            settings.goodbyeChannel = channel.id;
            fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
            await interaction.reply({ content: `Güle güle kanalı başarıyla ${channel} olarak ayarlandı.` });
        } else if (subcommand === 'disable') {
            const system = interaction.options.getString('sistem');
            if (system === 'welcome') {
                settings.welcomeChannel = null;
                fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
                await interaction.reply({ content: 'Hoş geldin mesaj sistemi devre dışı bırakıldı.' });
            } else if (system === 'goodbye') {
                settings.goodbyeChannel = null;
                fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
                await interaction.reply({ content: 'Güle güle mesaj sistemi devre dışı bırakıldı.' });
            }
        } else if (subcommand === 'status') {
            const welcomeChannel = settings.welcomeChannel ? `<#${settings.welcomeChannel}>` : 'Ayarlanmamış';
            const goodbyeChannel = settings.goodbyeChannel ? `<#${settings.goodbyeChannel}>` : 'Ayarlanmamış';
            await interaction.reply({
                content: `**Log Sistemi Durumu:**\n- Hoş Geldin Kanalı: ${welcomeChannel}\n- Güle Güle Kanalı: ${goodbyeChannel}`,
                ephemeral: true
            });
        }
    },
};
