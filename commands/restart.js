const { SlashCommandBuilder } = require('discord.js');
const ownerId = process.env.OWNER_ID;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('restart')
        .setDescription('Botu yeniden başlatır. (Sadece Sahip)'),
    async execute(interaction) {
        if (interaction.user.id !== ownerId) {
            return interaction.reply({ content: 'Bu komutu sadece bot sahibi kullanabilir!', ephemeral: true });
        }

        await interaction.reply({ content: 'Bot yeniden başlatılıyor...', ephemeral: true });
        
        // Gerçek bir yeniden başlatma işlemi için process manager (pm2 gibi) gerekir.
        // Bu komut, botun yeniden başlatıldığını simüle eder ve işlemi sonlandırır.
        // Hosting servisiniz (Replit, Glitch vb.) bot çöktüğünde otomatik olarak yeniden başlatacaktır.
        console.log(`Bot, sahip (${interaction.user.tag}) tarafından yeniden başlatılıyor...`);
        process.exit();
    },
};
