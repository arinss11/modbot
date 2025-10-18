const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('all-mute')
        .setDescription('Bulunduğunuz sesli kanaldaki herkesi susturur.'),
    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.MuteMembers)) {
            return interaction.reply({ content: 'Bu komutu kullanmak için `Üyeleri Sustur` yetkisine sahip olmalısınız.', ephemeral: true });
        }

        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) {
            return interaction.reply({ content: 'Bu komutu kullanmak için bir sesli kanalda olmalısınız.', ephemeral: true });
        }

        let mutedCount = 0;
        for (const [memberId, member] of voiceChannel.members) {
            if (member.id !== interaction.user.id && !member.user.bot) {
                try {
                    await member.voice.setMute(true);
                    mutedCount++;
                } catch (error) {
                    console.error(`Failed to mute ${member.user.tag}:`, error);
                }
            }
        }

        await interaction.reply(`${mutedCount} kullanıcı başarıyla susturuldu.`);
    },
};
