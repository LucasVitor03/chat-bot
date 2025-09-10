// leitor de qr code
const qrcode = require('qrcode-terminal');
const { Client } = require('whatsapp-web.js');
const client = new Client();

client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});
client.on('ready', () => {
    console.log('Tudo certo! WhatsApp conectado.');
});
client.initialize();

const delay = ms => new Promise(res => setTimeout(res, ms));

async function sendDelayedMessages(chat, from, messages) {
    for (const msg of messages) {
        await delay(2000);
        await chat.sendStateTyping();
        await delay(2000);
        await client.sendMessage(from, msg);
    }
}

const menuOptions = {
    '1': [
        '🎾 Ofereço aulas de tênis personalizadas para todos os níveis, do iniciante ao avançado.\n\nAs aulas podem ser individuais ou em grupo, sempre adaptadas ao seu ritmo e objetivo.\n\nTrabalho tanto com técnica quanto com preparo físico e mental para o jogo.\n\nVocê pode começar quando quiser, sem burocracia!',
        '📌 COMO FUNCIONA?\n\n1º Passo → Entre em contato comigo e escolha o plano ou formato de aula que preferir.\n\n2º Passo → Defina os dias e horários que se encaixam na sua rotina.\n\n3º Passo → Venha para a quadra e comece suas aulas de imediato!',
        '👉 Link para agendamento: https://site.com'
    ],
    '2': [
        '*💰 Valores das aulas:*\n\n• Aula Avulsa Individual: R$100,00 por aula.\n\n• Pacote Mensal Individual: R$350,00 (4 aulas — 1x por semana).\n\n• Pacote Mensal Intensivo: R$650,00 (8 aulas — 2x por semana).\n\n• Aulas em Dupla/Grupo: Valores especiais sob consulta.',
        '👉 Link para agendamento: https://site.com'
    ],
    '3': [
        '✅ Aulas personalizadas de acordo com seu nível.\n\n✅ Flexibilidade de horários.\n\n✅ Exercícios focados em técnica, resistência e agilidade.\n\n✅ Acompanhamento constante da sua evolução.\n\n✅ Opção de treinos recreativos ou competitivos.',
        '👉 Link para agendamento: https://site.com'
    ],
    '4': [
        '📅 Você pode agendar suas aulas diretamente pelo site ou aqui mesmo no WhatsApp.\n\nApós o agendamento, confirmamos dia e horário e você já pode começar!',
        '👉 Link para agendamento: https://site.com'
    ],
    '5': [
        'ℹ️ Se tiver qualquer dúvida ou quiser mais informações sobre aulas, valores e disponibilidade de horários, fale comigo aqui pelo WhatsApp ou acesse o site: https://site.com'
    ]
};

// salva se recebeu a primera mensagem
const userState = {};

// palavras-chave extras para cada opção
const keywordOptions = {
    '1': /(funciona|funcionam|aula|como)/i,
    '2': /(valor|preço|planos|mensal|pacote)/i,
    '3': /(benefício|vantagem|diferencial)/i,
    '4': /(agendar|horário|marcar|reserva|agenda)/i,
    '5': /(duvida|dúvida|informação|contato|site)/i
};

client.on('message', async msg => {
    const chat = await msg.getChat();
    const text = msg.body.trim();
    const from = msg.from;

    // se for a primeira mensagem do usuário
    if (!userState[from]) {
        userState[from] = 'menu';

        await delay(2000);
        await chat.sendStateTyping();
        const contact = await msg.getContact();
        const name = contact.pushname;

        await client.sendMessage(
            from,
            `Olá, ${name.split(" ")[0]}! 👋 Sou o assistente virtual de aulas de tênis. Como posso te ajudar hoje?\n\nEscolha uma das opções abaixo:\n\n1️⃣ - Como funcionam as aulas\n2️⃣ - Valores dos planos\n3️⃣ - Benefícios\n4️⃣ - Como agendar\n5️⃣ - Outras dúvidas`
        );
        return;
    }

    // se for número de opção
    if (menuOptions[text]) {
        await sendDelayedMessages(chat, from, menuOptions[text]);
        return;
    }

    // se for palavra-chave que corresponde a uma opção
    for (const [key, regex] of Object.entries(keywordOptions)) {
        if (regex.test(text)) {
            await sendDelayedMessages(chat, from, menuOptions[key]);
            return;
        }
    }
});
