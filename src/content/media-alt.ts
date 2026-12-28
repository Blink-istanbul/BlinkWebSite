import { clientAlts } from "./client-work-alt.ts";
import type { L } from "./types";
const t = (en: string, tr: string): L => ({ en, tr });

/** Alt text for every visual. Describes what is in the frame, not how we feel about it. */
export const alts: Record<string, L> = {
  ...clientAlts,
  "showreel": t("Showreel: films for Deichmann, Folkart, Tat and Netflix, then worlds BLINK generated, from a perfume bottle on red silk to a sunrise in a coffee cup", "Showreel: Deichmann, Folkart, Tat ve Netflix filmleri; ardından BLINK’in yapay zekâyla kurduğu dünyalar, kızıl ipeğin üzerindeki parfümden kahve fincanındaki gün doğumuna"),
  "showreel-loop": t("A woman in a leather jacket with a helmet in her hand, beside a motorcycle in a dim garage", "Loş bir garajda, motosikletin yanında, elinde kask tutan deri ceketli bir kadın"),
  "perfume-hero": t("A thick glass perfume bottle standing on crimson silk against a huge glowing orange disc", "Kızıl ipeğin üzerinde, dev bir turuncu ışık diskinin önünde duran kalın camlı parfüm şişesi"),
  "perfume-tall": t("Front view of the perfume bottle, engraved with the word Désir, with red silk rising around it", "Üzerine Désir yazısı kazınmış parfüm şişesi önden; çevresinde kızıl ipek yükseliyor"),
  "perfume-detail": t("Close view of the bottle’s glass shoulder, metal collar and black cap, with two air bubbles in the amber-red perfume", "Şişenin cam omzu, metal bileziği ve siyah kapağı yakından; kehribar kırmızısı parfümde iki hava kabarcığı"),
  "darkmatter-hero": t("A cratered planet of dark chocolate with an orange sunrise on its edge and broken chocolate pieces in orbit", "Kenarında turuncu bir gün doğumu olan, kraterli bitter çikolata gezegen ve yörüngesinde kırık çikolata parçaları"),
  "darkmatter-detail": t("Close-up of the chocolate planet: chipped craters, cocoa powder and a line of light along the edge", "Çikolata gezegene yakından bakış: kırık kenarlı kraterler, kakao tozu ve kenarda bir ışık çizgisi"),
  "darkmatter-square": t("The chocolate planet from far away, inside its complete ring of broken pieces", "Çikolata gezegen uzaktan, kırık parçalardan oluşan halkasının içinde"),
  "coffee-hero": t("A large orange sun rising behind the rim of a black coffee cup. Its light breaks into golden bands on the rings of the coffee", "Siyah bir kahve fincanının kenarından doğan büyük, turuncu güneş. Işığı kahvedeki halkalarda altın şeritlere bölünüyor"),
  "coffee-top": t("A cup of black coffee from directly above. The rings on its surface catch the orange morning light, steam drifts over the rim", "Tam tepeden siyah bir kahve fincanı. Yüzeydeki halkalar turuncu sabah ışığını yakalıyor, kenardan buhar süzülüyor"),
  "coffee-tall": t("A woman on a dark bus before dawn, holding a cup of coffee in both hands. The warm light on her face comes out of the cup", "Gün doğmadan karanlık bir otobüste, fincanını iki eliyle tutan bir kadın. Yüzündeki sıcak ışık fincandan geliyor"),
  "car-hero": t("A car under a white satin sheet floating above an orange glow in a pale grey studio", "Açık gri bir stüdyoda, beyaz saten örtünün altında turuncu bir ışığın üzerinde süzülen otomobil"),
  "car-detail": t("Folds of the white sheet over the front of the floating car", "Süzülen otomobilin önünde beyaz örtünün kıvrımları"),
  "car-top": t("The covered car seen from directly above", "Örtülü otomobil tam tepeden"),
  "track-hero": t("A red running track that lifts off the ground and loops into the air", "Yerden kalkıp havada halka çizen kırmızı koşu pisti"),
  "track-tall": t("The looping running track against a clear sky", "Açık gökyüzüne karşı halka çizen koşu pisti"),
  "track-detail": t("Lane number three where the running track begins to curve upward", "Pistin yukarı kıvrıldığı yerde üç numaralı kulvar"),
  "skin-hero": t("The top of a shoulder at sunrise, shaped like the crest of a dune, with a single drop of water on the skin", "Gün doğarken kumul sırtı gibi görünen bir omuz; tenin üzerinde tek bir su damlası"),
  "skin-detail": t("One drop of water on freckled skin; seen through it, the pores and fine lines look larger", "Çilli tenin üzerinde tek bir su damlası; gözenekler ve ince çizgiler damlanın içinden daha büyük görünüyor"),
  "skin-tall": t("A woman of about sixty with silver hair turns her face to the first light, her eyes closed", "Altmış yaşlarında, gümüş saçlı bir kadın; gözleri kapalı, yüzünü ilk ışığa dönmüş"),
  "watch-hero": t("Orange second hand crossing a midnight-blue watch dial", "Gece mavisi saat kadranının üzerinden geçen turuncu saniye ibresi"),
  "watch-top": t("Watch dial from above, thin orange second hand near six", "Saat kadranı yukarıdan; ince turuncu saniye ibresi altıya yakın"),
  "watch-tall": t("Watch hands seen from the edge of the dial, almost at eye level", "Saat ibreleri kadranın kenarından, neredeyse göz hizasında"),
  "hunger-hero": t("A burger as tall as a building in the desert with tiny people standing in front of it", "Çölde bina yüksekliğinde bir hamburger ve önünde duran küçücük insanlar"),
  "hunger-tall": t("The giant burger with three small figures walking toward it", "Dev hamburger ve ona doğru yürüyen üç küçük figür"),
  "hunger-detail": t("Melted cheese and lettuce the size of balconies, with a tiny person standing on one of the leaves", "Balkon büyüklüğünde erimiş peynir ve marul; yapraklardan birinin üstünde küçücük bir insan"),
  "afterearth-hero": t("A hooded figure in a pleated cloak on Mars, a long silk train in the wind before a small blue-white sun", "Mars’ta kukuletalı, pileli pelerinli bir figür; uzun ipek kuyruğu küçük mavi beyaz güneşin önünde savruluyor"),
  "afterearth-tall": t("The hooded figure from below, the silk train crossing the sky", "Pelerinli figür alttan; ipek kuyruk gökyüzünü kesiyor"),
  "afterearth-wide": t("Wide Martian dunes with the figure small on the horizon", "Geniş Mars kumulları, ufukta küçücük bir figür"),
  "device-hero": t("A phone in the dark with a glowing eye on its screen", "Karanlıkta bir telefon, ekranında parlayan bir göz"),
  "device-tall": t("The phone front on, the eye on its screen half open", "Telefon önden; ekrandaki göz yarı açık"),
  "device-detail": t("Corner of the phone catching a thin line of light, the glowing eye below", "İnce bir ışık çizgisi yakalayan telefon köşesi, altta parlayan göz"),
  "elsewhere-hero": t("Pink arches repeating over a quiet pool, with one red sphere on the water’s edge", "Durgun bir havuzun üzerinde tekrar eden pembe kemerler ve suyun kenarında kırmızı bir küre"),
  "elsewhere-tall": t("The pink arches in portrait, daylight at the far end", "Pembe kemerler dikey kadrajda, uzakta gün ışığı"),
  "elsewhere-square": t("A white sphere and a small flight of steps standing in still water", "Durgun suyun içinde beyaz bir küre ve birkaç basamaklık bir merdiven"),
  "little-hero": t("A paper boat glowing from inside, floating on dark water among out-of-focus city lights", "İçinden ışık sızan bir kâğıt gemi, flu şehir ışıkları arasında karanlık suda yüzüyor"),
  "little-square": t("The glowing paper boat from above, rings of water spreading around it", "Işıklı kâğıt gemi yukarıdan; çevresinde yayılan su halkaları"),
  "little-tall": t("The paper boat close to the water, lights drifting above it like fireflies", "Kâğıt gemi su seviyesinden; üzerinde ateşböceği gibi süzülen ışıklar"),
  "lab-gravity": t("A sunlit dining room where the table, chairs, oranges and black coffee float in mid-air", "Masanın, sandalyelerin, portakalların ve kahvenin havada süzüldüğü güneşli bir yemek odası"),
  "lab-green": t("A woman in a camel coat and a man in a charcoal suit cross a faded zebra crossing in an abandoned, overgrown city", "Deve tüyü paltolu bir kadın ve kömür grisi takımlı bir adam, terk edilmiş ve ot bürümüş bir şehirde silik yaya geçidinden karşıya geçiyor"),
  "lab-green-film": t("Green Light, a 15-second fashion film set in an abandoned city, with sound", "Yeşil Işık: terk edilmiş bir şehirde geçen 15 saniyelik moda filmi, sesli"),
  "lab-green-look-1": t("A woman with dark, chin-length hair in a camel wool coat, white T-shirt, dark jeans and black loafers on an overgrown avenue", "Ot bürümüş bir caddede; çenesine kadar koyu renk saçlı, deve tüyü paltolu, beyaz tişörtlü, koyu kot pantolonlu ve siyah loafer’lı bir kadın"),
  "lab-green-look-2": t("A bearded man in a charcoal wool suit, light grey knit and white sneakers at the edge of a faded crossing", "Silik bir yaya geçidinin kenarında; kömür grisi takım elbiseli, açık gri trikolu, beyaz spor ayakkabılı ve sakallı bir adam"),
  "lab-green-tall": t("The woman straightens the collar of her coat in the last standing shop window", "Kadın, ayakta kalan son vitrin camında paltosunun yakasını düzeltiyor"),
  "lab-city": t("A city skyline made of perfume bottles at sunset", "Gün batımında parfüm şişelerinden bir şehir silüeti"),
  "lab-planet": t("Dark chocolate plates with caramel flowing between them, and a white chocolate moon above the horizon", "Aralarından karamel akan bitter çikolata plakaları ve ufkun üzerinde beyaz çikolatadan bir ay"),
  "lab-time": t("A splash of liquid frozen above a wet court", "Islak bir sahanın üzerinde donmuş sıvı sıçraması"),
  "lab-coffee": t("A road with morning traffic winds through a valley of giant coffee beans toward the rising sun", "Dev kahve çekirdeklerinden bir vadide doğan güneşe doğru kıvrılan yol ve sabah trafiği"),
  "lab-coffee-film": t("Commute, an eight-second film of the sun rising over a valley of coffee beans, with sound", "Sabah Trafiği: kahve çekirdeklerinden bir vadide güneşin doğduğu sekiz saniyelik film, sesli"),
  "lab-coffee-tall": t("An old yellow school bus passes a coffee bean as tall as a cliff at sunrise", "Gün doğarken, uçurum kadar yüksek bir kahve çekirdeğinin önünden geçen eski, sarı bir okul servisi"),
  "lab-coffee-night": t("The same valley before sunrise: blue, asleep, one car on the road", "Aynı vadi gün doğmadan önce: mavi, uykuda, yolda tek bir araba"),
  "lab-water": t("A cube of water standing on a dark floor, with ripples on top, a paper boat inside and a sunset glowing under it", "Karanlık zeminde tek başına duran bir su küpü; üstünde halkalar, içinde kâğıttan bir gemi ve altında parlayan gün batımı"),
  "lab-mars": t("Seven models in orange, white and black coats walk down a runway of red sand on Mars. The orange train of the first one flies above a small blue sun", "Mars’ta, kızıl kumdan bir podyumda turuncu, beyaz ve siyah paltolarla yürüyen yedi model. En öndekinin turuncu kuyruğu küçük mavi güneşin üzerinde uçuşuyor"),
  "lab-mars-film": t("Fall / Winter / Mars, an eight-second fashion film in one take, with sound", "Sonbahar / Kış / Mars: tek planda sekiz saniyelik moda filmi, sesli"),
  "lab-mars-tall": t("A woman in an orange hooded coat. The silk train behind her covers the small cold sun", "Turuncu kapüşonlu paltosuyla bir kadın. Arkasındaki ipek kuyruk küçük, soğuk güneşi kapatıyor"),
  "lab-mars-empty": t("An empty runway in red sand, marked with stones, beneath a small blue sun", "Küçük mavi bir güneşin altında, kızıl kumda taşlarla çizilmiş boş bir podyum"),
  "lab-burger": t("A giant burger standing among dark towers on a misty night", "Sisli bir gecede karanlık kulelerin arasında yükselen dev bir hamburger"),
  "process-sketch": t("Pencil sketch of the perfume frame", "Parfüm karesinin kurşun kalem eskizi"),
  "process-wire": t("Wireframe of the perfume scene", "Parfüm sahnesinin tel kafes görünümü"),
  "process-clay": t("The perfume scene in plain grey clay", "Parfüm sahnesi düz gri kil hâlinde"),
  "process-raw": t("Ungraded render of the perfume scene", "Parfüm sahnesinin renk düzenlemesi yapılmamış render’ı"),
  "process-final": t("The finished perfume frame", "Parfüm karesinin bitmiş hâli"),
};
const LAB: Record<string, L> = {
  green: t("the fashion film Green Light", "Yeşil Işık moda filmi"),
  gravity: t("a dining room losing gravity", "yerçekimini kaybeden yemek odası"), city: t("the city of perfume bottles", "parfüm şişelerinden şehir"), planet: t("the chocolate planet", "çikolata gezegen"),
  coffee: t("the valley of coffee beans", "kahve çekirdeklerinden vadi"), water: t("the cube of water with a paper boat", "içinde kâğıt gemi olan su küpü"), mars: t("the runway on Mars", "Mars’taki podyum"), burger: t("the giant burger in the city", "şehirdeki dev hamburger"),
};
const TITLES: Record<string, string> = { perfume: "The Art of Desire", darkmatter: "Dark Matter", coffee: "Wake the World", car: "Beyond Gravity", track: "Born to Move", skin: "Future Skin", watch: "A Second Forever", hunger: "Bigger Than Hunger", afterearth: "After Earth", device: "Tomorrow in Your Hands", elsewhere: "Somewhere Else", little: "The Little Things" };

export function altFor(id: string): L {
  if (alts[id]) return alts[id];
  if (id.endsWith("-tall") && alts[id.slice(0, -5)]) { const a = alts[id.slice(0, -5)]; return t(`${a.en}, portrait crop`, `${a.tr}, dikey kadraj`); }
  const b = id.match(/^([a-z]+)-board-(\d)$/);
  if (b) return t(`Storyboard frame ${b[2]} for ${TITLES[b[1]]}`, `${TITLES[b[1]]} için storyboard karesi ${b[2]}`);
  const e = id.match(/^lab-([a-z]+)-board-(\d)$/);
  if (e && LAB[e[1]]) return t(`Pencil sketch ${e[2]} of ${LAB[e[1]].en}`, `Kurşun kalem eskiz ${e[2]}: ${LAB[e[1]].tr}`);
  return t(id, id);
}
