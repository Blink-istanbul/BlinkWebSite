import type { Say } from "./say";
import { tidyUsername } from "./username";

export const MIN_PASSWORD = 12;
/** What is wrong with a password, in a sentence, or null. The same rule wherever one is chosen, by the studio or by the client. */
export function weakPassword(password: string, username: string, a: Say): string | null {
  if (password.length < MIN_PASSWORD) return a(`Use at least ${MIN_PASSWORD} characters.`, `En az ${MIN_PASSWORD} karakter kullanın.`);
  if (password.length > 200 || /[\u0000-\u001f]/.test(password)) return a("This password can’t be used. Choose another one.", "Bu şifre kullanılamaz. Başka bir şifre seçin.");
  if (new Set(password).size < 5) return a("This password is too easy. Mix in other letters and digits.", "Bu şifre çok kolay. Farklı harf ve rakamlar kullanın.");
  // The name is known to many, so a password made of it is the first one that is tried. It doesn't count: what is left has to be long enough on its own.
  const plain = (s: string) => tidyUsername(s).replace(/[^a-z0-9]/g, ""), name = plain(username), all = plain(password);
  return name.length > 2 && all.includes(name) && all.replaceAll(name, "").length < MIN_PASSWORD ? a("The username must not be part of the password.", "Şifrenin içinde kullanıcı adı geçmemeli.") : null;
}

/** Turkish words that need no Turkish keyboard and can be read out on the phone. */
const WORDS = "akasya ananas armut atlas avize ayna badem bahar balina balkon banjo bavul beste beton biber bilet bronz bulut ceket ceviz dalga damla defne delta deniz dere derya destan dolap domino duman duvar ebru efsane elma elmas erik fener fidan filiz fincan flamingo gelincik geyik gitar granit halka hamak harita hasat havuz hazine helva hurma inci incir iskele jaguar kadife kahve kalem kamera kanat kandil kanepe kaplan karanfil karpuz kartal kasaba kavun kayak kekik kelebek keman kemer kereste kestane kilim kiraz kivi koala kolye korsan koza kristal kubbe kule kumru kumsal kutup lale lavanta leylek limon lodos lokum makara manolya mandalina masal melodi mercan meridyen mermer meyve mimoza misket mozaik nane nehir nergis nota okyanus olta orkide orman panda panjur papatya parke patika pelin pencere perde petek pilot piyano planet portakal pusula radyo reyhan roket safir sahil sahne salata sardunya saray sarmal sedef sedir selvi semaver sepet simit sinema sofra somun sonbahar spiral sumak tablo tarla tekne telgraf temmuz terazi teras tiyatro tohum topaz toprak tramvay turkuaz turna vadi vagon valiz vapur vazo volkan yakut yaprak yelken yelpaze yosun zambak zebra zencefil zeytin zirve".split(" ");
/** Three words and a number: long enough to be safe, short enough to be passed on. */
export function suggestPassword(): string {
  const dice = (n: number) => { const x = new Uint32Array(1), end = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(x); while (x[0] >= end); return x[0] % n; };
  return [...Array.from({ length: 3 }, () => WORDS[dice(WORDS.length)]), 100 + dice(900)].join("-");
}
/** The first word of a company, which is what people call it: "Kadooglu Holding" signs in as kadooglu. */
export const suggestUsername = (company: string) => { const all = tidyUsername(company).split(/[^a-z0-9]+/).filter(Boolean); return all.find((w) => w.length > 2 && w !== "the") ?? all.join("."); };
