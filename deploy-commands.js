require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

console.log('--- Komut Dağıtım Scripti Başlatıldı ---');

const token = process.env.TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

// 1. Adım: Ortam değişkenlerini kontrol et
console.log('1. Adım: Ortam değişkenleri kontrol ediliyor...');
if (!token || !clientId || !guildId) {
    console.error('[HATA] Gerekli ortam değişkenleri eksik: TOKEN, CLIENT_ID, veya GUILD_ID. Lütfen hosting platformunuzun "Secrets" bölümünü kontrol edin.');
    process.exit(1);
}
console.log(' -> Ortam değişkenleri başarıyla yüklendi.');
console.log(` -> CLIENT_ID: ${clientId}`);
console.log(` -> GUILD_ID: ${guildId}`);


// 2. Adım: Komutlar klasörünü kontrol et
console.log("\n2. Adım: 'commands' klasörü aranıyor...");
const commands = [];
const commandsPath = path.join(__dirname, 'commands');

if (!fs.existsSync(commandsPath)) {
    console.error(`[HATA] 'commands' klasörü bulunamadı! Aranan yol: ${commandsPath}`);
    console.error("Lütfen projenizin ana dizininde 'commands' adında bir klasör olduğundan ve içinde komut dosyalarınızın (.js) bulunduğundan emin olun.");
    process.exit(1);
}
console.log(" -> 'commands' klasörü bulundu.");

// 3. Adım: Komut dosyalarını yükle
console.log("\n3. Adım: Komut dosyaları yükleniyor...");
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    commands.push(command.data.toJSON());
    console.log(` -> ${file} yüklendi.`);
}
console.log(` -> Toplam ${commands.length} komut yüklendi.`);

// 4. Adım: Discord API'sine bağlan
console.log("\n4. Adım: Discord API'sine bağlanılıyor...");
const rest = new REST({ version: '10' }).setToken(token);
console.log(" -> REST istemcisi oluşturuldu.");

// 5. Adım: Komutları Discord'a gönder
console.log("\n5. Adım: Komutlar Discord sunucusuna gönderiliyor...");
(async () => {
    try {
        const data = await rest.put(
            Routes.applicationGuildCommands(clientId, guildId),
            { body: commands },
        );

        console.log(`\n--- BAŞARILI! ---`);
        console.log(`${data.length} adet slash (/) komutu başarıyla Discord'a kaydedildi.`);
        console.log("Artık 'node index.js' komutu ile botu başlatabilirsiniz.");
    } catch (error) {
        console.error('\n[HATA] Komutlar Discord API\'sine gönderilirken bir hata oluştu:');
        console.error(error);
        console.error("\nLütfen girdiğiniz TOKEN, CLIENT_ID ve GUILD_ID değerlerinin doğruluğundan emin olun.");
    }
})();
