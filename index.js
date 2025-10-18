require('dotenv').config();
const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');
const { joinVoiceChannel } = require('@discordjs/voice');
const fs = require('fs');
const path = require('path');
let settings = require('./settings.json');

const token = process.env.TOKEN;
const guildId = process.env.GUILD_ID;
const afkChannelId = process.env.AFK_CHANNEL_ID;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
    ]
});

client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');

if (fs.existsSync(commandsPath)) {
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
        } else {
            console.log(`[UYARI] ${filePath} konumundaki komutta gerekli "data" veya "execute" özelliği eksik.`);
        }
    }
} else {
    console.error("[HATA] 'commands' klasörü bulunamadı! Lütfen botun ana dizininde bu klasörün olduğundan emin olun.");
}

client.once(Events.ClientReady, async () => {
    console.log(`Logged in as ${client.user.tag}!`);

    if (!guildId || !afkChannelId) {
        console.log("GUILD_ID veya AFK_CHANNEL_ID ortam değişkenlerinde ayarlanmamış. Otomatik katılma atlanıyor.");
        return;
    }

    try {
        const guild = await client.guilds.fetch(guildId);
        const channel = await guild.channels.fetch(afkChannelId);

        if (channel.isVoiceBased()) {
            joinVoiceChannel({
                channelId: channel.id,
                guildId: guild.id,
                adapterCreator: guild.voiceAdapterCreator,
            });
            console.log(`Başarıyla AFK kanalına katıldım: ${channel.name}`);
        } else {
            console.log('Belirtilen AFK kanalı bir ses kanalı değil.');
        }
    } catch (error) {
        console.error('AFK kanalına katılırken hata oluştu:', error);
    }
});

client.on(Events.GuildMemberAdd, async member => {
    // --- OTOROL ---
    if (settings.autoRole) {
        try {
            const role = member.guild.roles.cache.get(settings.autoRole);
            if (role) await member.roles.add(role);
        } catch (error) {
            console.error("Otorol hatası:", error);
        }
    }

    // --- HOŞ GELDİN MESAJI ---
    if (settings.welcomeChannel) {
        try {
            const channel = member.guild.channels.cache.get(settings.welcomeChannel);
            if (channel) {
                // Gelen üyeyi etiketlemek için member.toString() veya `<@${member.id}>` kullanılır.
                const message = `hosgeldin ${member.toString()}`;
                await channel.send(message);
            }
        } catch (error) {
            console.error("Hoş geldin mesajı hatası:", error);
        }
    }
});

client.on(Events.GuildMemberRemove, async member => {
    // --- GÜLE GÜLE MESAJI ---
    if (settings.goodbyeChannel) {
        try {
            const channel = member.guild.channels.cache.get(settings.goodbyeChannel);
            if (channel) {
                // Giden üye etiketlenemez, bu yüzden kullanıcı adı ve etiketi (örn: Kullanici#1234) kullanılır.
                const message = `${member.toString()} git oc`;
                await channel.send(message);
            }
        } catch (error) {
            console.error("Güle güle mesajı hatası:", error);
        }
    }
});

client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;

    // Reload settings before executing a command
    delete require.cache[require.resolve('./settings.json')];
    settings = require('./settings.json');

    const command = client.commands.get(interaction.commandName);

    if (!command) return;

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
        } else {
            await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
        }
    }
});

client.login(token);
