const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, Events, GatewayIntentBits } = require('discord.js');
const { Player } = require('discord-player');
const { DefaultExtractors } = require('@discord-player/extractor');
const { YoutubeiExtractor } = require('discord-player-youtubei');
require("dotenv").config();

process.env.FFMPEG_PATH = require('ffmpeg-static');

const client = new Client({
	intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates]
});

const player = new Player(client);
player.on('debug', message => console.log(`[PLAYER DEBUG] ${message}`));

player.events.on('playerStart', (queue, track) => {
	console.log(`[QUEUE] Começou a tocar de verdade: ${track.title}`);
});

player.events.on('playerError', (queue, error) => {
	console.error('[QUEUE] Erro ao tocar a faixa:', error);
});

player.events.on('error', (queue, error) => {
	console.error('[QUEUE] Erro na fila:', error);
});

player.events.on('emptyChannel', queue => {
	console.log('[QUEUE] Canal de voz ficou vazio, saindo.');
});

player.events.on('disconnect', queue => {
	console.log('[QUEUE] O bot foi desconectado do canal de voz.');
});

player.events.on('connection', queue => {
	console.log('[QUEUE] Conexão de voz estabelecida.');
});

client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
	const filePath = path.join(commandsPath, file);
	const command = require(filePath);
	client.commands.set(command.data.name, command);
}

client.once(Events.ClientReady, async () => {
	await player.extractors.loadMulti(DefaultExtractors);

	try {
		await player.extractors.register(YoutubeiExtractor, {});
		console.log('Extractor do YouTube registrado com sucesso.');
	} catch (error) {
		console.error('Falha ao registrar o extractor do YouTube:', error);
	}

	console.log(`${client.user.tag} está ativo e operante!`);
});

client.on(Events.InteractionCreate, async interaction => {
	if (!interaction.isChatInputCommand()) return;

	const command = client.commands.get(interaction.commandName);

	if (!command) return;

	try {
		await command.execute(interaction);
	} catch (error) {
		console.error(error);
		await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
	}
});

client.login(process.env.TOKEN_BOT);
