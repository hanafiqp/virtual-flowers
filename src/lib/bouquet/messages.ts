import { pick, type Rng } from "../rng";
import type { Locale, ThemeId } from "./catalog";

// Message templates per theme. "{to}" is replaced with the recipient's name.
// The greeting line is added only when a name is given, so every template
// must also read well without one.
const TEMPLATES: Record<ThemeId, Record<Locale, readonly string[]>> = {
  love: {
    id: [
      "Setiap kelopak di buket ini adalah alasan kenapa aku sayang kamu. Dan kelopaknya masih kurang banyak.",
      "Bunga ini akan layu, tapi rasa sayangku ke kamu nggak. Terima kasih sudah jadi rumah buat hatiku.",
      "Kalau bisa, aku kirim bunga sungguhan tiap hari. Untuk sekarang, terima dulu yang ini ya.",
      "Kamu bikin hari-hari biasa terasa seperti musim semi. Buket kecil ini buat kamu.",
      "Dari semua hal indah di dunia, kamu tetap favoritku.",
    ],
    en: [
      "Every petal in this bouquet is a reason I love you. I ran out of petals before I ran out of reasons.",
      "These flowers will fade, but how I feel about you won't. Thank you for being my home.",
      "If I could, I'd send you real flowers every day. For now, please take this one.",
      "You make ordinary days feel like spring. This little bouquet is for you.",
      "Of all the beautiful things in the world, you're still my favourite.",
    ],
  },
  birthday: {
    id: [
      "Selamat ulang tahun! Semoga tahun ini penuh tawa, kejutan baik, dan semua yang kamu doakan.",
      "Satu tahun lagi jadi versi terbaik dirimu. Selamat ulang tahun, semoga bahagia selalu!",
      "Bunga untuk orang yang hari ini paling spesial. Selamat bertambah umur!",
      "Semoga umur barumu semekar buket ini, dan jauh lebih awet. Selamat ulang tahun!",
      "Hari ini dunia merayakan kamu. Selamat ulang tahun, nikmati setiap detiknya!",
    ],
    en: [
      "Happy birthday! May this year bring you laughter, good surprises, and everything you've wished for.",
      "Another year of becoming the best version of you. Happy birthday!",
      "Flowers for the most special person of the day. Happy birthday!",
      "May your new year bloom like this bouquet, and last much longer. Happy birthday!",
      "Today the world celebrates you. Happy birthday, enjoy every second!",
    ],
  },
  thanks: {
    id: [
      "Terima kasih untuk semua bantuanmu. Hal kecil darimu ternyata berarti besar buatku.",
      "Buket kecil untuk bilang terima kasih yang besar.",
      "Aku beruntung ada kamu. Terima kasih sudah selalu ada.",
      "Kebaikanmu nggak akan aku lupa. Terima kasih banyak, ya!",
      "Kata terima kasih rasanya kurang, jadi aku tambahkan bunga.",
    ],
    en: [
      "Thank you for all your help. The little things you did meant a lot to me.",
      "A small bouquet to say a big thank you.",
      "I'm lucky to have you. Thank you for always being there.",
      "I won't forget your kindness. Thank you so much!",
      "Thank you didn't feel like enough, so I added flowers.",
    ],
  },
  sorry: {
    id: [
      "Maaf ya. Aku salah, dan aku mau memperbaikinya. Semoga bunga ini bisa jadi awal.",
      "Aku nggak pintar merangkai kata, jadi aku merangkai bunga. Maafkan aku.",
      "Maaf sudah bikin kamu kecewa. Kamu terlalu berarti untuk aku sakiti.",
      "Bunga ini permintaan maaf kecil dariku. Boleh kita bicara lagi?",
      "Aku menyesal. Terima kasih sudah sabar sama aku.",
    ],
    en: [
      "I'm sorry. I was wrong, and I want to make it right. I hope these flowers are a start.",
      "I'm not good with words, so I arranged flowers instead. Please forgive me.",
      "Sorry for letting you down. You mean too much to me to hurt you.",
      "These flowers are a small apology from me. Can we talk again?",
      "I regret it. Thank you for being patient with me.",
    ],
  },
  graduation: {
    id: [
      "Selamat wisuda! Semua begadang dan kerja kerasmu terbayar. Bangga sama kamu!",
      "Satu bab selesai, petualangan baru dimulai. Selamat atas kelulusanmu!",
      "Toga sudah, ijazah sudah, sekarang terima bunganya. Selamat wisuda!",
      "Kamu berhasil! Semoga langkah berikutnya sama hebatnya.",
      "Selamat lulus! Dunia sudah menunggu apa yang akan kamu lakukan.",
    ],
    en: [
      "Congratulations on graduating! All the late nights paid off. So proud of you!",
      "One chapter ends, a new adventure begins. Congratulations, graduate!",
      "Cap: done. Diploma: done. Now take the flowers. Happy graduation!",
      "You did it! May your next step be just as great.",
      "Congrats, grad! The world is waiting to see what you'll do next.",
    ],
  },
  "get-well": {
    id: [
      "Cepat sembuh ya! Istirahat yang cukup, bunga ini yang jaga kamu sementara.",
      "Semoga lekas pulih dan kembali ceria seperti biasa.",
      "Aku kirim bunga dan doa supaya kamu cepat sehat lagi.",
      "Jangan lupa minum obat dan air putih. Cepat sembuh, kangen kamu yang sehat!",
      "Semoga setiap hari kamu makin kuat. Get well soon!",
    ],
    en: [
      "Get well soon! Rest up, these flowers will keep you company.",
      "Wishing you a quick recovery and your usual smile back.",
      "Sending flowers and good thoughts so you feel better soon.",
      "Don't forget your medicine and water. Get well soon, I miss healthy you!",
      "May you feel a little stronger every day.",
    ],
  },
  friendship: {
    id: [
      "Buat sahabat yang selalu ada, di saat seru maupun saat berat. Makasih ya!",
      "Teman seperti kamu itu langka. Buket ini cuma pengingat kecil betapa berartinya kamu.",
      "Nggak perlu alasan khusus untuk kirim bunga ke sahabat. Ini buat kamu!",
      "Terima kasih sudah jadi teman cerita, teman tertawa, dan teman segalanya.",
      "Semoga persahabatan kita awet terus, lebih awet dari bunga ini.",
    ],
    en: [
      "For the friend who's always there, in the fun times and the hard ones. Thank you!",
      "Friends like you are rare. This bouquet is a small reminder of how much you mean.",
      "No special reason needed to send flowers to a friend. These are for you!",
      "Thanks for being my listener, my laugh partner, and my everything friend.",
      "Here's to our friendship lasting even longer than these flowers.",
    ],
  },
};

const GREETING: Record<Locale, (to: string) => string> = {
  id: (to) => `Untuk ${to},`,
  en: (to) => `Dear ${to},`,
};

export function messageCount(theme: ThemeId, locale: Locale): number {
  return TEMPLATES[theme][locale].length;
}

/**
 * Picks a template for the theme. Pass `avoid` (the current message) so
 * clicking "Generate" again always shows a different one.
 */
export function generateMessage(
  rng: Rng,
  theme: ThemeId,
  locale: Locale,
  names: { recipient?: string },
  avoid?: string,
): string {
  const to = names.recipient?.trim();
  const build = (body: string) => (to ? `${GREETING[locale](to)}\n\n${body}` : body);
  const options = TEMPLATES[theme][locale].map(build);
  const fresh = options.filter((m) => m !== avoid);
  return pick(rng, fresh.length ? fresh : options);
}

/**
 * When the recipient's name changes after a message was generated, update
 * the greeting line we added. Messages the user wrote are left alone.
 */
export function retargetGreeting(message: string, locale: Locale, oldTo: string, newTo: string): string {
  const old = oldTo.trim();
  if (!old) return message;
  const prefix = `${GREETING[locale](old)}\n\n`;
  if (!message.startsWith(prefix)) return message;
  const body = message.slice(prefix.length);
  const to = newTo.trim();
  return to ? `${GREETING[locale](to)}\n\n${body}` : body;
}
