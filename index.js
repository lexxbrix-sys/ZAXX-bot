const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys')
const pino = require('pino')

const OWNER = ['6285236627977']
const BOT_NUMBER = '6282367920647'
const BOT_NAME = 'ZAXX'
const PREFIX = '.'
let CURRENT_TEMA = 'bvr'
let MUTE_GROUPS = []
let ALLOWED_GROUPS = ['120207xxx@g.us','120207xxx@g.us','120207xxx@g.us']

const TEBAK_LAGU = [
  { q: 'Lagu: "Takkan hilang cintaku padamu..." Siapa penyanyinya?', a: 'pasto' },
  { q: 'Lagu: "Aku yang jatuh cinta..." - Siapa?', a: 'raisa' },
  { q: 'Lagu: "Kita bikin romantis..." - Siapa?', a: 'malik' },
]
const TRUTH = ['Apa hal paling memalukan yang pernah lu lakuin di sekolah?', 'Siapa crush lu di kelas sekarang?', 'Pernah ngintip chat orang gak?', 'Apa kebohongan terbesar lu ke ortu?', 'Kalo bisa balikan sama mantan, mau gak?']
const DARE = ['Chat crush lu "hai" sekarang!', 'Ganti foto profil jadi foto jelek lu 1 jam!', 'VN nyanyi lagu galau!', 'Kirim chat ke grup "aku kangen kamu" tanpa nama!', 'Tiru gaya ngomong guru lu di VN!']
let GAME_STATE = {}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const { version } = await fetchLatestBaileysVersion()
  const sock = makeWASocket({ version, logger: pino({ level: 'silent' }), printQRInTerminal: false, auth: state, browser: ['ZAXX', 'Chrome', '1.0'] })
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u
    if (connection === 'close') {
      if (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start()
    }
  })
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0]
    if (!m.message || m.key.fromMe) return
    const from = m.key.remoteJid
    const isGroup = from.endsWith('@g.us')
    const sender = m.key.participant || m.key.remoteJid
    const senderNum = sender.split('@')[0]
    const isOwner = true;
    const pushName = m.pushName || 'Kak'
    if (MUTE_GROUPS.includes(from) && !isOwner) return
    const text = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || ''
    if (GAME_STATE[from] && !text.startsWith(PREFIX)) {
      if (text.toLowerCase().includes(GAME_STATE[from].a)) {
        delete GAME_STATE[from]
        return sock.sendMessage(from, { text: `✅ BENER! Pinter banget ${pushName} 🖤 +100 poin!` }, { quoted: m })
      }
    }
    if (!text.startsWith(PREFIX)) return
    const args = text.slice(1).trim().split(/ +/)
    const cmd = args.shift().toLowerCase()
    const q = args.join(' ')
    const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: m })
    const isAdminCheck = async () => {
      try {
        const meta = await sock.groupMetadata(from)
        return meta.participants.find(p => p.id === sender)?.admin != null
      } catch { return false }
    }
    const getMentioned = () => m.message.extendedTextMessage?.contextInfo?.mentionedJid || []
    if (['addgrup','delgrup','listgrup','on','off','tema','unmute'].includes(cmd)) {
      if (!isOwner) return reply('❌ Cuma OWN yang bisa! Admin aja gak bisa.')
    }
    switch (cmd) {
      case 'menu': return reply(`✦ *${BOT_NAME} MENU* ✦\nTema: ${CURRENT_TEMA} | Halo ${pushName}\n\n*FUN*\n.menu\n.brat [teks]\n.sticker\n.sound hore / nangis / jedag / kaget\n.tts [teks]\n.vn pagi / ultah / semangat\n.tebaklagu\n.tod\n.truth / .dare\n\n*ADMIN*\n.tagall [pesan]\n.kick @tag\n.mute / .unmute\n\n*OWN*\n.addgrup / .delgrup / .listgrup\n.tema bvr / galak / cute / anime\n.off / .on\n.ping`)
      case 'brat':
        if (!q) return reply('Contoh: .brat bvr')
        return reply(`🖤 *BRAT ZAXX*\n\n"${q}"\nTema: ${CURRENT_TEMA}`)
      case 'sticker': case 's': {
        const quoted = m.message.extendedTextMessage?.contextInfo?.quotedMessage
        if (!quoted?.imageMessage && !m.message.imageMessage) return reply('Reply foto dulu, terus ketik .sticker')
        return reply('✅ Stiker lu lagi dibikin...')
      }
      case 'sound': {
        const sounds = { hore: '🎉 HOREEE! BVR MENANG!', nangis: '😭 huhu sedih banget...', jedag: '💥 JEDAG JEDUG BVR!', kaget: '😱 HAH? SERIUS?', ketawa: '😂 HAHAHA NGAKAK' }
        if (!q) return reply('Pilih: .sound hore / nangis / jedag / kaget / ketawa')
        return reply(`🔊 *SOUND: ${q}*\n${sounds[q.toLowerCase()] || 'Sound belum ada!'}`)
      }
      case 'tts':
        if (!q) return reply('Contoh: .tts semangat ya BVR!')
        return reply(`🔊 *TTS ZAXX*\n"${q}"`)
      case 'vn': {
        const vns = { pagi: 'Pagi BVR! Semangat ya hari ini!', ultah: 'HAPPY BIRTHDAY! Panjang umur, sehat selalu!', semangat: 'Semangat ya! Capek boleh, nyerah jangan!' }
        return reply(`🔊 *VN ZAXX:* ${vns[q.toLowerCase()] || q || 'Pagi BVR semangat ya!'}`)
      }
      case 'tebaklagu': {
        const soal = TEBAK_LAGU[Math.floor(Math.random() * TEBAK_LAGU.length)]
        GAME_STATE[from] = soal
        return reply(`🎵 *TEBAK LAGU*\n\n${soal.q}\n\nJawab aja langsung tanpa titik!`)
      }
      case 'tod': return reply(`🎲 *TRUTH OR DARE*\nKetik .truth atau .dare`)
      case 'truth': return reply(`🫣 *TRUTH*\n${TRUTH[Math.floor(Math.random() * TRUTH.length)]}`)
      case 'dare': return reply(`😈 *DARE*\n${DARE[Math.floor(Math.random() * DARE.length)]}`)
      case 'tagall': {
        if (!isOwner && !(await isAdminCheck())) return reply('❌ Cuma Admin / Own yang bisa tagall!')
        try {
          const meta = await sock.groupMetadata(from)
          const members = meta.participants.map(p => p.id)
          let txt = `📢 *TAGALL BY ${BOT_NAME}*\n${q || 'Kumpul woy!'}\n\n`
          members.forEach(mem => txt += `@${mem.split('@')[0]} `)
          return sock.sendMessage(from, { text: txt, mentions: members }, { quoted: m })
        } catch { return reply('Gagal tagall') }
      }
      case 'kick': {
        if (!isOwner && !(await isAdminCheck())) return reply('❌ Cuma Admin yang bisa kick!')
        const target = getMentioned()[0]
        if (!target) return reply('Tag orangnya: .kick @orangnya')
        try { await sock.groupParticipantsUpdate(from, [target], 'remove'); return reply('✅ Udah di-kick!') } catch { return reply('Gagal kick, botnya bukan admin ya?') }
      }
      case 'mute':
        if (!isOwner && !(await isAdminCheck())) return reply('❌ Cuma Admin!')
        if (!MUTE_GROUPS.includes(from)) MUTE_GROUPS.push(from)
        return reply('🔇 Grup di-mute. Bot diem, cuma OWN yang bisa buka pake .unmute')
      case 'unmute':
        MUTE_GROUPS = MUTE_GROUPS.filter(g => g !== from)
        return reply('🔊 Grup udah di-unmute lagi!')
      case 'addgrup':
        if (!ALLOWED_GROUPS.includes(from)) ALLOWED_GROUPS.push(from)
        return reply('✅ Grup ini udah ON.')
      case 'delgrup':
        ALLOWED_GROUPS = ALLOWED_GROUPS.filter(g => g !== from)
        return reply('✅ Grup ini dihapus. ZAXX DIEM disini.')
      case 'listgrup': return reply(`📋 Grup yang ON:\n${ALLOWED_GROUPS.join('\n') || 'Belum ada'}`)
      case 'tema':
        if (!q) return reply('Pilih: .tema bvr / galak / cute / anime')
        CURRENT_TEMA = q.toLowerCase()
        return reply(`✅ Tema diganti jadi: ${CURRENT_TEMA}`)
      case 'off':
        ALLOWED_GROUPS = ALLOWED_GROUPS.filter(g => g !== from)
        return reply('💤 ZAXX OFF di grup ini.')
      case 'on':
        if (!ALLOWED_GROUPS.includes(from)) ALLOWED_GROUPS.push(from)
        return reply('✨ ZAXX ON lagi!')
      case 'ping': return reply('ZAXX ON 🖤 Tema: ' + CURRENT_TEMA)
      default: return reply(`Command .${cmd} belum ada. Ketik .menu`)
    }
  })
  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(BOT_NUMBER)
        console.log(`PAIRING CODE LU: ${code}`)
      } catch (e) { console.log('Pairing gagal, coba ulang') }
    }, 3000)
  }
}
start()
