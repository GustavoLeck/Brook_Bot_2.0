const { SlashCommandBuilder } = require('discord.js');
const { useMainPlayer, QueryType } = require('discord-player');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('tocar')
		.setDescription('Toca uma música no canal de voz')
		.addStringOption(option =>
			option
				.setName('musica')
				.setDescription('Nome ou link da música')
				.setRequired(true)
		),
	async execute(interaction) {
		const player = useMainPlayer();
		const canalDeVoz = interaction.member.voice.channel;

		if (!canalDeVoz) {
			return interaction.reply({ content: 'Entra num canal de voz primeiro!', ephemeral: true });
		}

		const musica = interaction.options.getString('musica');

		await interaction.deferReply();

		try {
			const { track } = await player.play(canalDeVoz, musica, {
				searchEngine: QueryType.YOUTUBE_SEARCH,
				nodeOptions: { metadata: interaction },
			});

			return interaction.followUp(`Tocando agora: **${track.cleanTitle}**`);
		} catch (error) {
			console.error(error);
			return interaction.followUp(`Deu ruim pra tocar essa música: ${error.message}`);
		}
	},
};
