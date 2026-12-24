// Black Friday page copy (German and Spanish), plus the lines it lends to the checkout, emails and thank-you page.
// {date}: cutoff day; {days}: delivery days; {price}/{per}/{save}: money already formatted.
import { bfOfferFor, type BfLocale, type BfOfferId } from "@/lib/black-friday";

export type BfCopy = {
  /** Photos of the offer: hero (with its size), the cut-out used on the 1/2/3 options and in "To your home". */
  /** cutIsBox: the cut-out is a whole box, laid out as 1, 2 or 3 boxes on the options (Poço do Canto). */
  images: { hero: string; heroW: number; heroH: number; cut: string; cutIsPhoto?: boolean; cutIsBox?: boolean; who?: string };
  metaTitle: string;
  metaDescription: string;
  topBar: string;
  kicker: string;
  h1a: string;
  h1b: string;
  /** Product and price as the main headline ({price} = 1 box), with a line under it; "BLACK FRIDAY" moves to the kicker. */
  headline?: string;
  headlineNote?: string;
  /** No countdown on the page (the Belgian Cheda page, 30/11/2026: not a dated offer). */
  noCountdown?: boolean;
  sub: string;
  mix: [string, string, string];
  countdownTitle: string;
  countdownUnits: [string, string, string, string];
  countdownNote: string;
  closedTitle: string;
  closedText: string;
  usual: string;
  perBox: string;
  perBottle: string;
  youSave: string;
  vsOne: string;
  bundles: Record<string, { title: string; bottles: string; badge?: string }>;
  cta: string;
  ctaSticky: string;
  checks: [string, string, string, string];
  /** The big free-shipping stamp on the hero photo. */
  freeShip: { big: string; small: string };
  winesTitle: string;
  /** photo: a plain photo (no cut-out bottle with reflection). */
  wines: { type: string; name: string; text: string; count: string; img: string | null; photo?: boolean }[];
  /** The producer video (Pedro, Martin Boutique Wines): only on the Douro box. */
  producer: { title: string; p: string; label: string; note: string } | null;
  storyTitle: string;
  story: { img: string; h: string; p: string }[];
  eveningTitle: string;
  /** img: a cut-out bottle (Douro box); icon: a symbol instead, so the cards do not repeat one photo. */
  evening: { when: string; wine: string; img?: string; icon?: string; p: string }[];
  whoTitle: string;
  who: { p1: string; p2: string; company: string; about: string; alt: string };
  whyTitle: string;
  why: { h: string; p: string }[];
  howTitle: string;
  how: string[];
  faqTitle: string;
  faq: { q: string; a: string }[];
  productName: string;
  trust: string[];
  footer18: string;
  legal: { terms: string; privacy: string; shipping: string; about: string };
  /** Abandoned-checkout reminders for Black Friday orders (replace the Christmas texts of the dictionary). */
  recovery: { titleFirst: string; subjectFirst: string; subjectFinal: string; textFirst: string; textFinal: string; help: string; smsNamed: string; smsAnon: string };
};

/** The 6-bottle Douro box page: German (Cheda) and Spanish (Galhofa). */
export const BF_COPY: Record<"de" | "es" | "ru", BfCopy> = {
  es: {
    images: { hero: "/lp/bf/bottles.webp", heroW: 1200, heroH: 712, cut: "/lp/bf/bottles-cut.webp" },
    metaTitle: "Black Friday · 6 vinos del Douro por 45 € con envío gratis",
    metaDescription: "3 tintos, 2 blancos y 1 rosado del Douro DOC, directos del productor. 45 € la caja de 6, 75 € las 2, 99 € las 3, impuestos incluidos y envío gratis. Solo hasta el {date}.",
    topBar: "🔥 BLACK FRIDAY · ENVÍO GRATIS · IMPUESTOS INCLUIDOS · HASTA EL {date} 🔥",
    kicker: "Wine-Portugal.com",
    h1a: "BLACK",
    h1b: "FRIDAY",
    sub: "6 vinos del Douro, del productor a tu puerta",
    mix: ["3 tintos", "2 blancos", "1 rosado"],
    countdownTitle: "La oferta termina en",
    countdownUnits: ["días", "horas", "min", "seg"],
    countdownNote: "Oferta válida para pedidos hasta el {date}. Entrega en {days} días laborables.",
    closedTitle: "La oferta de Black Friday ha terminado",
    closedText: "Gracias a todos. Escríbenos por WhatsApp si quieres saber cuándo vuelve.",
    usual: "Precio habitual",
    perBox: "{per} / caja",
    perBottle: "{per} / botella",
    youSave: "Ahorras {save}",
    vsOne: "{save} menos que comprarlas por separado",
    bundles: {
      bf1: { title: "1 caja", bottles: "6 botellas" },
      bf2: { title: "2 cajas", bottles: "12 botellas", badge: "El más elegido" },
      bf3: { title: "3 cajas", bottles: "18 botellas", badge: "Mejor precio" },
    },
    cta: "Comprar ahora · {price}",
    ctaSticky: "Comprar · {price}",
    freeShip: { big: "Envío gratis", small: "Entrega en {days} días laborables" },
    checks: ["Todos los impuestos incluidos", "Envío gratis", "Entrega en {days} días laborables", "Pago seguro: tarjeta, PayPal, Apple Pay, Google Pay"],
    winesTitle: "Lo que hay en la caja",
    wines: [
      { type: "Tinto", count: "× 3", name: "Galhofa Tinto 2024 · Douro DOC", text: "Touriga Nacional, Tinta Roriz y castas tradicionales de altura. Fruta roja fresca, equilibrado y aromático. Para asados, guisos y la comida de cada día. Servir a 16 °C.", img: "/lp/bf/red.webp" },
      { type: "Blanco", count: "× 2", name: "Galhofa Blanco 2025 · Douro DOC", text: "Rabigato, Viosinho, Gouveio y Fernão Pires. Aroma joven e intenso, con notas cítricas y florales de los blancos de altitud del Douro Superior; fresco, cremoso y equilibrado, con buena persistencia. De aperitivo o con mariscos, pescados, carnes ligeras, pasta, pizza o cocina asiática. Servir a 8 a 10 °C.", img: "/lp/bf/white.webp" },
      { type: "Rosado", count: "× 1", name: "Galhofa Rosé 2025 · Douro DOC", text: "Color cereza y aroma delicado a frambuesa. Buena acidez y textura: perfecto con sushi, pizza y ensaladas. Servir a 10 °C.", img: "/lp/bf/rose.webp" },
    ],
    producer: {
      title: "Del productor",
      p: "Pedro, de Martin Boutique Wines, nos lleva al Duero: de dónde viene el río, sus tres subregiones y lo que un vino equilibrado tiene que tener.",
      label: "Vídeo: Pedro, de Martin Boutique Wines, en el Duero",
      note: "Con subtítulos · 40 segundos",
    },
    storyTitle: "Del Duero a tu casa",
    story: [
      { img: "/lp/bf/story-douro.webp", h: "El valle del Duero", p: "Terrazas empinadas, veranos calurosos e inviernos fríos: la región vinícola demarcada más antigua del mundo, en el noreste de Portugal." },
      { img: "/lp/bf/story-harvest.webp", h: "La vendimia", p: "La uva se vendimia a finales del verano y llega a la bodega en cajas pequeñas." },
      { img: "/lp/bf/story-harvest2.webp", h: "En la bodega", p: "Despalillado, selección y fermentación: así nacen el tinto, el blanco y el rosado, con variedades tradicionales del Duero." },
      { img: "/lp/bf/bottles-cut.webp", h: "A tu casa", p: "Preparamos tu caja en nuestro almacén de Bélgica y la recibes en {days} días laborables, con seguimiento." },
    ],
    eveningTitle: "Una noche, seis vinos",
    evening: [
      { when: "De aperitivo", wine: "Rosado", img: "/lp/bf/rose.webp", p: "El Galhofa Rosé, bien frío, con aceitunas, queso y algo para picar." },
      { when: "De entrante", wine: "Blanco", img: "/lp/bf/white.webp", p: "El Galhofa Branco con marisco, pescado o ensalada." },
      { when: "De principal", wine: "Tinto", img: "/lp/bf/red.webp", p: "El Galhofa Tinto con asados, guisos y quesos curados." },
    ],
    whoTitle: "Quiénes somos",
    who: {
      p1: "Wine Portugal es una tienda online de Lisboa. Trabajamos directamente con bodegas portuguesas y llevamos sus vinos hasta ti sin intermediarios.",
      p2: "Preparamos cada pedido con cuidado, con protección para cada botella. Respondemos personalmente por WhatsApp y por correo.",
      company: "Empresa",
      about: "Más sobre nosotros",
      alt: "Vino preparándose para el envío",
    },
    whyTitle: "Por qué este precio",
    why: [
      { h: "Del productor a tu puerta", p: "Sin distribuidores ni tiendas en medio. Los vinos salen de la bodega del Douro y llegan a tu casa." },
      { h: "Douro DOC", p: "Vinos con Denominación de Origen del valle del Douro, la región vinícola más antigua demarcada del mundo." },
      { h: "Solo por Black Friday", p: "Precio de lanzamiento para conocernos, con envío incluido. Cuando termine la cuenta atrás, termina la oferta." },
    ],
    howTitle: "Cómo funciona",
    how: ["Eliges 1, 2 o 3 cajas y pagas de forma segura.", "Preparamos tu pedido en nuestro almacén de Bélgica.", "Lo recibes en casa en {days} días laborables, con número de seguimiento."],
    faqTitle: "Preguntas frecuentes",
    faq: [
      { q: "¿El envío es realmente gratis?", a: "Sí. El precio incluye el envío a la España peninsular, Baleares y Portugal continental, y todos los impuestos (IVA). No hay ningún coste más." },
      { q: "¿Cuándo llega?", a: "En {days} días laborables desde la confirmación del pago. La oferta es válida para pedidos hasta el {date}. Recibirás el número de seguimiento por e-mail." },
      { q: "¿A dónde enviáis?", a: "A la España peninsular, las Islas Baleares y Portugal continental. De momento no enviamos a Canarias, Ceuta, Melilla, Azores ni Madeira." },
      { q: "¿Cómo puedo pagar?", a: "Con tarjeta (Visa, Mastercard), Apple Pay o Google Pay, en la página segura de Stripe. No guardamos los datos de tu tarjeta." },
      { q: "¿Y si una botella llega rota?", a: "Envíanos una foto por WhatsApp o e-mail y la reponemos sin coste. Además tienes 14 días para desistir de la compra." },
      { q: "¿Tengo que ser mayor de edad?", a: "Sí. Solo vendemos a mayores de 18 años." },
      { q: "¿Quién está detrás de Wine Portugal?", a: "W.O.P Wines of Portugal, Unipessoal Lda., empresa portuguesa con sede en Lisboa (NIF 519629914). Puedes escribirnos a INFO@wine-portugal.com o por WhatsApp al +351 910 348 577." },
      { q: "¿Recibo factura?", a: "Sí. Te la enviamos por correo electrónico." },
    ],
    productName: "Black Friday · 6 vinos del Douro",
    trust: ["🍷 3 tintos, 2 blancos y 1 rosado · Douro DOC", "🚚 Envío gratis con seguimiento · {days} días laborables · pedidos hasta el {date}", "🔒 Pago seguro con Stripe · no guardamos los datos de tu tarjeta", "↩️ ¿Botella rota? La reponemos gratis · 14 días para desistir", "💬 ¿Dudas? WhatsApp +351 910 348 577"],
    footer18: "Venta solo a mayores de 18 años. Bebe con moderación.",
    legal: { terms: "Condiciones", privacy: "Privacidad", shipping: "Envíos y devoluciones", about: "Sobre nosotros" },
    recovery: {
      titleFirst: "Tus 6 vinos del Douro te esperan",
      subjectFirst: "Tu caja de Black Friday te espera",
      subjectFinal: "Último aviso: la oferta de Black Friday termina pronto",
      textFirst: "Hemos visto que tu pedido de Black Friday no se ha completado. Hemos guardado tu selección:",
      textFinal: "Un último aviso: tu pedido de Black Friday todavía no se ha completado.",
      help: "La oferta termina el {cutoff}: con envío gratis y todos los impuestos incluidos. ¿Alguna duda? Responde a este correo o escríbenos por WhatsApp: {whatsapp}.",
      smsNamed: "Wine Portugal: Hola, {name}, tu pedido de Black Friday ({boxes}) no se ha completado. Continúa aquí: {link} La oferta termina el {cutoff}. No recibir más mensajes: {stop}",
      smsAnon: "Wine Portugal: tu pedido de Black Friday ({boxes}) no se ha completado. Continúa aquí: {link} La oferta termina el {cutoff}. No recibir más mensajes: {stop}",
    },
  },
  de: {
    images: { hero: "/lp/bf/cheda-hero.webp", heroW: 1200, heroH: 712, cut: "/lp/bf/cheda-cut.webp" },
    metaTitle: "Black Friday · 6 Cheda Douro-Weine für 68,50 € mit Gratisversand",
    metaDescription: "Cheda: 3 Rotweine, 2 Weißweine und 1 Rosé aus dem Douro DOC, direkt vom Erzeuger. 68,50 € für 6 Flaschen, inkl. MwSt. und Versand. Nur bis {date}.",
    topBar: "🔥 BLACK FRIDAY · GRATISVERSAND · INKL. MWST. · NUR BIS {date} 🔥",
    kicker: "Wine-Portugal.com",
    h1a: "BLACK",
    h1b: "FRIDAY",
    sub: "6 Cheda-Weine aus dem Douro‑Tal in Portugal 🇵🇹\nDirekt vom Erzeuger", // two lines (David, 23/11/2026); a non-breaking hyphen keeps "Douro-Tal" whole
    mix: ["3 Rotweine", "2 Weißweine", "1 Rosé"],
    countdownTitle: "Das Angebot endet in",
    countdownUnits: ["Tage", "Std.", "Min.", "Sek."],
    countdownNote: "Das Angebot gilt für Bestellungen bis {date}. Voraussichtliche Lieferung in {days} Werktagen nach Versand.",
    closedTitle: "Das Black-Friday-Angebot ist beendet",
    closedText: "Vielen Dank an alle! Schreiben Sie uns per WhatsApp, wenn Sie wissen möchten, wann es wiederkommt.",
    usual: "Normalpreis",
    perBox: "{per} / Box",
    perBottle: "{per} / Flasche",
    youSave: "Sie sparen {save}",
    vsOne: "{save} günstiger als einzeln",
    bundles: {
      bf1: { title: "1 Box", bottles: "6 Flaschen" },
      bf2: { title: "2 Boxen", bottles: "12 Flaschen", badge: "Am beliebtesten" },
      bf3: { title: "3 Boxen", bottles: "18 Flaschen", badge: "Bester Preis" },
    },
    cta: "Jetzt kaufen · {price}",
    ctaSticky: "Kaufen · {price}",
    freeShip: { big: "Gratis-versand", small: "ca. {days} Werktage nach Versand" },
    checks: ["Inklusive MwSt.", "Gratisversand", "Lieferung in ca. {days} Werktagen nach Versand", "Sicher bezahlen: Karte, Apple Pay, Google Pay"],
    winesTitle: "Das ist in der Box",
    wines: [
      { type: "Rotwein", count: "× 3", name: "Cheda Tinto · Douro DOC", text: "Touriga Franca, Tinta Roriz und Touriga Nacional, die klassischen Rebsorten des Douro. Rote Früchte, rund und ausgewogen. Zu Braten, Pasta und gereiftem Käse. Bei 16 bis 18 °C servieren.", img: "/lp/bf/cheda-red.webp" },
      { type: "Weißwein", count: "× 2", name: "Cheda Branco · Douro DOC", text: "Frisch und fruchtig, mit Zitrusnoten und einem Hauch von Melone und Ananas. Als Aperitif oder zu Fisch, Meeresfrüchten und Salaten. Bei 8 bis 10 °C servieren.", img: "/lp/bf/cheda-white.webp" },
      { type: "Rosé", count: "× 1", name: "Cheda Rosé · Douro DOC", text: "Touriga Nacional und Touriga Franca aus den höheren, kühleren Lagen des Douro. Frisch, mit roten Früchten. Zu Sushi, Pizza und Salaten. Bei 10 °C servieren.", img: "/lp/bf/cheda-rose.webp" },
    ],
    producer: null, // the producer video is Pedro (Martin Boutique Wines, the Galhofa wines); Cheda is Lavradores de Feitoria
    storyTitle: "Vom Douro zu Ihnen nach Hause",
    story: [
      { img: "/lp/bf/story-douro.webp", h: "Das Douro-Tal", p: "Steile Terrassen, heiße Sommer, kalte Winter: das älteste abgegrenzte Weinbaugebiet der Welt, im Nordosten Portugals." },
      { img: "/lp/bf/story-harvest.webp", h: "Die Lese", p: "Die Trauben werden im Spätsommer gelesen und in kleinen Kisten direkt in den Keller gebracht." },
      { img: "/lp/bf/story-harvest2.webp", h: "Im Keller", p: "Entrappen, sortieren, vergären: So entstehen Rotwein, Weißwein und Rosé aus traditionellen Douro-Rebsorten." },
      { img: "/lp/bf/cheda-cut.webp", h: "Zu Ihnen", p: "Ihre Box wird in unserem Lager in Belgien gepackt und kommt voraussichtlich {days} Werktage nach dem Versand mit Sendungsverfolgung bei Ihnen an." },
    ],
    eveningTitle: "Drei Weine, sechs Flaschen", // 3 red, 2 white, 1 rosé (David, 23/11/2026)
    evening: [
      { when: "Zum Aperitif", wine: "Rosé", img: "/lp/bf/cheda-rose.webp", p: "Der Cheda Rosé, gut gekühlt, zu Oliven, Käse und kleinen Häppchen." },
      { when: "Zur Vorspeise", wine: "Weißwein", img: "/lp/bf/cheda-white.webp", p: "Der Cheda Branco zu Meeresfrüchten, Fisch oder Salat." },
      { when: "Zum Hauptgang", wine: "Rotwein", img: "/lp/bf/cheda-red.webp", p: "Der Cheda Tinto zu Braten, Schmorgerichten und gereiftem Käse." },
    ],
    whoTitle: "Wer wir sind",
    who: {
      p1: "Wine Portugal ist ein Online-Shop aus Lissabon. Wir arbeiten direkt mit Weingütern in Portugal zusammen und bringen ihre Weine ohne Zwischenhändler zu Ihnen.",
      p2: "Jede Bestellung packen wir sorgfältig, mit Schutz für jede Flasche. Ihre Fragen beantworten wir persönlich per WhatsApp und E-Mail.",
      company: "Unternehmen",
      about: "Mehr über uns",
      alt: "Wein wird für den Versand verpackt",
    },
    whyTitle: "Warum dieser Preis",
    why: [
      { h: "Direkt vom Erzeuger", p: "Kein Großhandel, kein Laden dazwischen. Cheda kommt von Lavradores de Feitoria, einem Zusammenschluss von Weinbauern im Douro, direkt zu Ihnen nach Hause." },
      { h: "Douro DOC", p: "Weine mit geschützter Herkunft aus dem Douro-Tal, dem ältesten abgegrenzten Weinbaugebiet der Welt." },
      { h: "Nur zum Black Friday", p: "Ein Kennenlernpreis mit Versand inklusive. Wenn der Countdown abläuft, endet das Angebot." },
    ],
    howTitle: "So funktioniert es",
    how: ["Sie wählen 1, 2 oder 3 Boxen und bezahlen sicher.", "Wir packen Ihre Bestellung in unserem Lager in Belgien.", "Sie erhalten sie voraussichtlich in {days} Werktagen nach Versand, mit Sendungsverfolgung."],
    faqTitle: "Häufige Fragen",
    faq: [
      { q: "Ist der Versand wirklich gratis?", a: "Ja. Der Preis enthält den Versand innerhalb Deutschlands und die Mehrwertsteuer. Es kommen keine weiteren Kosten hinzu." },
      { q: "Wann kommt meine Bestellung an?", a: "Voraussichtlich in {days} Werktagen nach dem Versand aus unserem Lager in Belgien. Das Angebot gilt für Bestellungen bis {date}. Die Sendungsnummer erhalten Sie per E-Mail." },
      { q: "Wohin liefern Sie?", a: "Diese Box liefern wir zum Black Friday innerhalb Deutschlands." },
      { q: "Wie kann ich bezahlen?", a: "Mit Kredit- oder Debitkarte, Apple Pay oder Google Pay auf der sicheren Seite von Stripe. Wir speichern Ihre Kartendaten nicht." },
      { q: "Und wenn eine Flasche kaputt ankommt?", a: "Schicken Sie uns ein Foto per WhatsApp oder E-Mail, wir ersetzen sie kostenlos. Außerdem haben Sie 14 Tage Widerrufsrecht." },
      { q: "Muss ich volljährig sein?", a: "Ja. Wir verkaufen nur an Personen ab 18 Jahren." },
      { q: "Wer steckt hinter Wine Portugal?", a: "W.O.P Wines of Portugal, Unipessoal Lda., ein portugiesisches Unternehmen mit Sitz in Lissabon (NIF 519629914). Sie erreichen uns per E-Mail an INFO@wine-portugal.com oder per WhatsApp unter +351 910 348 577." },
      { q: "Bekomme ich eine Rechnung?", a: "Ja. Die Rechnung kommt per E-Mail." },
    ],
    productName: "Black Friday · 6 Cheda Douro-Weine",
    trust: ["🍷 Cheda: 3 Rotweine, 2 Weißweine, 1 Rosé · Douro DOC", "🚚 Gratisversand mit Sendungsverfolgung · ca. {days} Werktage nach Versand · Bestellungen bis {date}", "🔒 Sichere Zahlung über Stripe · wir speichern keine Kartendaten", "↩️ Flasche beschädigt? Kostenloser Ersatz · 14 Tage Widerrufsrecht", "💬 Fragen? WhatsApp +351 910 348 577"],
    footer18: "Verkauf nur an Personen ab 18 Jahren. Bitte genießen Sie verantwortungsvoll.",
    legal: { terms: "AGB", privacy: "Datenschutz", shipping: "Versand und Rückgabe", about: "Über uns" },
    recovery: {
      titleFirst: "Ihre 6 Cheda-Weine warten auf Sie",
      subjectFirst: "Ihre Black-Friday-Box wartet auf Sie",
      subjectFinal: "Letzte Erinnerung: das Black-Friday-Angebot endet bald",
      textFirst: "Uns ist aufgefallen, dass Ihre Black-Friday-Bestellung noch nicht abgeschlossen ist. Wir haben Ihre Auswahl gespeichert:",
      textFinal: "Eine letzte Erinnerung: Ihre Black-Friday-Bestellung ist noch nicht abgeschlossen.",
      help: "Das Angebot endet am {cutoff}, mit Gratisversand und inklusive MwSt. Fragen? Antworten Sie auf diese E-Mail oder schreiben Sie uns per WhatsApp: {whatsapp}.",
      smsNamed: "Wine Portugal: Hallo {name}, Ihre Black-Friday-Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Das Angebot endet am {cutoff}. Keine Nachrichten mehr: {stop}",
      smsAnon: "Wine Portugal: Ihre Black-Friday-Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Das Angebot endet am {cutoff}. Keine Nachrichten mehr: {stop}",
    },
  },
  // Russian (David, 19/11/2026): the German Cheda box for the Russian-speaking community in Germany, its own link.
  ru: {
    images: { hero: "/lp/bf/cheda-hero.webp", heroW: 1200, heroH: 712, cut: "/lp/bf/cheda-cut.webp" },
    metaTitle: "Black Friday · 6 вин Cheda из Дору за 68,50 € с бесплатной доставкой по Германии",
    metaDescription: "Cheda: 3 красных, 2 белых и 1 розовое вино Douro DOC, напрямую от производителя. 68,50 € за 6 бутылок, НДС и доставка по Германии включены. Только до {date}.",
    topBar: "🔥 BLACK FRIDAY · БЕСПЛАТНАЯ ДОСТАВКА ПО ГЕРМАНИИ · НДС ВКЛЮЧЁН · ТОЛЬКО ДО {date} 🔥",
    kicker: "Wine-Portugal.com",
    h1a: "BLACK",
    h1b: "FRIDAY",
    sub: "6 вин Cheda из долины Дору, от производителя прямо к вам",
    mix: ["3 красных", "2 белых", "1 розовое"],
    countdownTitle: "Предложение заканчивается через",
    countdownUnits: ["дн.", "ч.", "мин.", "сек."],
    countdownNote: "Предложение действует для заказов до {date}. Доставка за {days} рабочих дня.",
    closedTitle: "Предложение Black Friday завершено",
    closedText: "Спасибо всем! Напишите нам в WhatsApp, если хотите узнать, когда оно вернётся.",
    usual: "Обычная цена",
    perBox: "{per} / коробка",
    perBottle: "{per} / бутылка",
    youSave: "Вы экономите {save}",
    vsOne: "На {save} дешевле, чем по одной",
    bundles: {
      bf1: { title: "1 коробка", bottles: "6 бутылок" },
      bf2: { title: "2 коробки", bottles: "12 бутылок", badge: "Чаще всего выбирают" },
      bf3: { title: "3 коробки", bottles: "18 бутылок", badge: "Лучшая цена" },
    },
    cta: "Купить сейчас · {price}",
    ctaSticky: "Купить · {price}",
    freeShip: { big: "Бесплатная доставка", small: "Доставка за {days} рабочих дня" },
    checks: ["НДС включён", "Бесплатная доставка", "Доставка за {days} рабочих дня", "Безопасная оплата: карта, Apple Pay, Google Pay"],
    winesTitle: "Что в коробке",
    wines: [
      { type: "Красное", count: "× 3", name: "Cheda Tinto · Douro DOC", text: "Турига Франка, Тинта Рориш и Турига Насьонал, классические сорта Дору. Красные ягоды, мягкое и сбалансированное. К жаркому, пасте и выдержанным сырам. Подавать при 16–18 °C.", img: "/lp/bf/cheda-red.webp" },
      { type: "Белое", count: "× 2", name: "Cheda Branco · Douro DOC", text: "Свежее и фруктовое, с нотами цитрусовых, дыни и ананаса. Как аперитив или к рыбе, морепродуктам и салатам. Подавать при 8–10 °C.", img: "/lp/bf/cheda-white.webp" },
      { type: "Розовое", count: "× 1", name: "Cheda Rosé · Douro DOC", text: "Турига Насьонал и Турига Франка с высоких, прохладных виноградников Дору. Свежее, с красными ягодами. К суши, пицце и салатам. Подавать при 10 °C.", img: "/lp/bf/cheda-rose.webp" },
    ],
    producer: null,
    storyTitle: "Из долины Дору к вам домой",
    story: [
      { img: "/lp/bf/story-douro.webp", h: "Долина Дору", p: "Крутые террасы, жаркое лето, холодная зима: старейший в мире демаркированный винодельческий регион, на северо-востоке Португалии." },
      { img: "/lp/bf/story-harvest.webp", h: "Сбор урожая", p: "Виноград собирают в конце лета и в небольших ящиках сразу везут на винодельню." },
      { img: "/lp/bf/story-harvest2.webp", h: "На винодельне", p: "Отделение гребней, сортировка, брожение: так из традиционных сортов Дору получаются красное, белое и розовое вино." },
      { img: "/lp/bf/cheda-cut.webp", h: "К вам", p: "Вашу коробку упаковывают на нашем складе в Бельгии, и она приходит за {days} рабочих дня с номером для отслеживания." },
    ],
    eveningTitle: "Один вечер, шесть вин",
    evening: [
      { when: "На аперитив", wine: "Розовое", img: "/lp/bf/cheda-rose.webp", p: "Cheda Rosé, хорошо охлаждённое, к оливкам, сыру и закускам." },
      { when: "К закуске", wine: "Белое", img: "/lp/bf/cheda-white.webp", p: "Cheda Branco к морепродуктам, рыбе или салату." },
      { when: "К горячему", wine: "Красное", img: "/lp/bf/cheda-red.webp", p: "Cheda Tinto к жаркому, тушёному мясу и выдержанному сыру." },
    ],
    whoTitle: "Кто мы",
    who: {
      p1: "Wine Portugal — интернет-магазин из Лиссабона. Мы работаем напрямую с винодельнями Португалии и привозим их вина к вам без посредников.",
      p2: "Каждый заказ мы бережно упаковываем, защищая каждую бутылку. На ваши вопросы отвечаем лично в WhatsApp и по электронной почте.",
      company: "Компания",
      about: "Подробнее о нас",
      alt: "Вино упаковывают для отправки",
    },
    whyTitle: "Почему такая цена",
    why: [
      { h: "Напрямую от производителя", p: "Без оптовиков и магазинов. Cheda от Lavradores de Feitoria, объединения виноградарей Дору, приходит прямо к вам домой." },
      { h: "Douro DOC", p: "Вина защищённого происхождения из долины Дору, старейшего в мире демаркированного винодельческого региона." },
      { h: "Только на Black Friday", p: "Цена для знакомства, доставка включена. Когда закончится обратный отсчёт, закончится и предложение." },
    ],
    howTitle: "Как это работает",
    how: ["Вы выбираете 1, 2 или 3 коробки и безопасно оплачиваете.", "Мы упаковываем ваш заказ на нашем складе в Бельгии.", "Вы получаете его за {days} рабочих дня, с номером для отслеживания."],
    faqTitle: "Частые вопросы",
    faq: [
      { q: "Доставка действительно бесплатная?", a: "Да. В цену входят доставка по Германии и НДС. Никаких дополнительных расходов." },
      { q: "Когда придёт мой заказ?", a: "За {days} рабочих дня после оплаты. Предложение действует для заказов до {date}. Номер для отслеживания придёт по электронной почте." },
      { q: "Куда вы доставляете?", a: "Эту коробку на Black Friday мы доставляем по всей Германии." },
      { q: "Как можно оплатить?", a: "Кредитной или дебетовой картой, Apple Pay или Google Pay на защищённой странице Stripe. Мы не храним данные вашей карты." },
      { q: "А если бутылка придёт разбитой?", a: "Пришлите нам фото в WhatsApp или по электронной почте, и мы бесплатно её заменим. Кроме того, у вас есть 14 дней на отказ от покупки." },
      { q: "Нужно ли быть совершеннолетним?", a: "Да. Мы продаём алкоголь только лицам старше 18 лет." },
      { q: "Кто стоит за Wine Portugal?", a: "W.O.P Wines of Portugal, Unipessoal Lda., португальская компания из Лиссабона (NIF 519629914). Пишите нам на INFO@wine-portugal.com или в WhatsApp: +351 910 348 577." },
      { q: "Я получу счёт?", a: "Да. Счёт придёт по электронной почте." },
    ],
    productName: "Black Friday · 6 вин Cheda из Дору",
    trust: ["🍷 Cheda: 3 красных, 2 белых, 1 розовое · Douro DOC", "🚚 Бесплатная доставка по Германии с отслеживанием · {days} рабочих дня · заказы до {date}", "🔒 Безопасная оплата через Stripe · мы не храним данные карты", "↩️ Бутылка разбилась? Бесплатная замена · 14 дней на отказ", "💬 Вопросы? WhatsApp +351 910 348 577"],
    footer18: "Продажа только лицам старше 18 лет. Пожалуйста, пейте ответственно.",
    legal: { terms: "Условия", privacy: "Конфиденциальность", shipping: "Доставка и возврат", about: "О нас" },
    recovery: {
      titleFirst: "Ваши 6 вин Cheda ждут вас",
      subjectFirst: "Ваша коробка Black Friday ждёт вас",
      subjectFinal: "Последнее напоминание: предложение Black Friday скоро закончится",
      textFirst: "Мы заметили, что ваш заказ Black Friday ещё не завершён. Мы сохранили ваш выбор:",
      textFinal: "Последнее напоминание: ваш заказ Black Friday ещё не завершён.",
      help: "Предложение заканчивается {cutoff}, доставка бесплатная, НДС включён. Вопросы? Ответьте на это письмо или напишите нам в WhatsApp: {whatsapp}.",
      smsNamed: "Wine Portugal: Здравствуйте, {name}, ваш заказ Black Friday ({boxes}) ещё не завершён. Продолжить: {link} Предложение заканчивается {cutoff}. Отписаться: {stop}",
      smsAnon: "Wine Portugal: ваш заказ Black Friday ({boxes}) ещё не завершён. Продолжить: {link} Предложение заканчивается {cutoff}. Отписаться: {stop}",
    },
  },
};

const ES = BF_COPY.es;
const DE = BF_COPY.de;

/** Spain only (16/11/2026): the sparkling wine and the Poço do Canto pages. Shared lines come from the Douro box page. */
export const BF_OFFER_COPY: Record<Exclude<BfOfferId, "douro6">, Partial<Record<BfLocale, BfCopy>>> = {
  burbujas: {
    es: {
      ...ES,
      images: { hero: "/lp/bf/espumoso-hero.webp", heroW: 940, heroH: 591, cut: "/lp/bf/espumoso-bottle.webp", cutIsPhoto: true, who: "/lp/bf/story-douro.webp" },
      who: { ...ES.who, alt: "El valle del Douro" },
      metaTitle: "Black Friday · 3 espumosos del Douro por 90 € con envío gratis",
      metaDescription: "Colección de burbujas: 3 botellas de espumoso D. Graça Bruto del Douro, directas del productor. 90 € la caja de 3, impuestos incluidos y envío gratis. Solo hasta el {date}.",
      sub: "Colección de burbujas: 3 botellas de espumoso brut del Douro",
      mix: ["3 botellas", "Espumoso Bruto", "Del Douro"],
      bundles: {
        bfs1: { title: "1 caja", bottles: "3 botellas" },
        bfs2: { title: "2 cajas", bottles: "6 botellas", badge: "El más elegido" },
        bfs3: { title: "3 cajas", bottles: "9 botellas", badge: "Mejor precio" },
      },
      winesTitle: "Lo que hay en la caja",
      wines: [
        {
          type: "Espumoso Bruto",
          count: "× 3",
          name: "D. Graça Espumante Bruto · Douro",
          text: "Espumoso brut del Douro, de viñas en suelos de esquisto y granito. Fresco y elegante. Para brindar en Navidad y Nochevieja, de aperitivo o con marisco. Servir bien frío, a 6 a 8 °C.",
          img: "/lp/bf/espumoso-hero.webp",
          photo: true,
        },
      ],
      producer: null,
      story: [
        ES.story[0],
        ES.story[1],
        { img: "/lp/bf/story-harvest2.webp", h: "En la bodega", p: "De la uva nace un vino base fresco, que después se convierte en espumoso." },
        { img: "/lp/bf/espumoso-hero.webp", h: "A tu casa", p: "Preparamos tu caja con protección para cada botella y la recibes en {days} días laborables, con seguimiento." },
      ],
      eveningTitle: "Tres momentos para brindar",
      evening: [
        { when: "Black Friday", wine: "La primera botella", icon: "🥂", p: "Para estrenar la caja con algo para picar." },
        { when: "Nochebuena", wine: "La segunda", icon: "🎄", p: "Con el marisco o de aperitivo antes de la cena." },
        { when: "Nochevieja", wine: "La tercera", icon: "🎆", p: "Para las doce campanadas." },
      ],
      why: [
        { h: "Del productor a tu puerta", p: "Sin distribuidores ni tiendas en medio. El espumoso sale de la bodega del Douro y llega a tu casa." },
        { h: "Del Douro", p: "Espumoso del valle del Douro, la región vinícola demarcada más antigua del mundo." },
        { h: "Solo por Black Friday", p: "La mitad del precio habitual, con envío incluido. Cuando termine la cuenta atrás, termina la oferta." },
      ],
      how: ["Eliges 1, 2 o 3 cajas y pagas de forma segura.", "Preparamos tu pedido con protección para cada botella.", "Lo recibes en casa en {days} días laborables, con número de seguimiento."],
      productName: "Black Friday · 3 espumosos D. Graça Bruto",
      trust: ["🍾 3 botellas de espumoso brut · Douro", "🚚 Envío gratis con seguimiento · {days} días laborables · pedidos hasta el {date}", "🔒 Pago seguro con Stripe · no guardamos los datos de tu tarjeta", "↩️ ¿Botella rota? La reponemos gratis · 14 días para desistir", "💬 ¿Dudas? WhatsApp +351 910 348 577"],
      recovery: {
        ...ES.recovery,
        titleFirst: "Tus 3 espumosos del Douro te esperan",
      },
    },
  },
  poco: {
    es: {
      ...ES,
      images: { hero: "/lp/bf/poco-row.webp", heroW: 1100, heroH: 766, cut: "/lp/bf/poco-cut.webp", cutIsBox: true, who: "/lp/bf/story-douro.webp" },
      who: { ...ES.who, alt: "El valle del Douro" },
      metaTitle: "Black Friday · 6 Poço do Canto Palhete 2019 por 55 € con envío gratis",
      metaDescription: "Caja de 6 botellas de Poço do Canto Palhete 2019, vino tinto del Douro. 55 € la caja, impuestos incluidos y envío gratis. Solo 500 cajas, hasta el {date}.",
      sub: "Poço do Canto Palhete 2019 · vino tinto del Douro",
      mix: ["6 botellas", "Cosecha 2019", "Solo 500 cajas"],
      bundles: {
        bfp1: { title: "1 caja", bottles: "6 botellas" },
        bfp2: { title: "2 cajas", bottles: "12 botellas", badge: "El más elegido" },
        bfp3: { title: "3 cajas", bottles: "18 botellas", badge: "Mejor precio" },
      },
      winesTitle: "Lo que hay en la caja",
      wines: [
        {
          type: "Tinto · Palhete",
          count: "× 6",
          name: "Poço do Canto Palhete 2019 · Douro",
          text: "El palhete es un estilo tradicional del Douro: uvas tintas y blancas que fermentan juntas. Un tinto de color claro, fresco y fácil de beber. Para la comida de cada día, tapas, carnes a la brasa y quesos. Servir a 14 a 16 °C.",
          img: "/lp/bf/poco-row.webp",
          photo: true,
        },
      ],
      producer: null,
      story: [
        ES.story[0],
        ES.story[1],
        { img: "/lp/bf/story-harvest2.webp", h: "En la bodega", p: "Uvas tintas y blancas fermentan juntas, como se ha hecho siempre en el Douro para el palhete." },
        { img: "/lp/bf/poco-cut.webp", h: "A tu casa", p: "Preparamos tu caja con protección para cada botella y la recibes en {days} días laborables, con seguimiento." },
      ],
      eveningTitle: "Para cada ocasión",
      evening: [
        { when: "Entre semana", wine: "Con la cena", icon: "🍽️", p: "Un tinto ligero para la comida de cada día." },
        { when: "El fin de semana", wine: "Con amigos", icon: "🧀", p: "Con tapas, embutidos y queso." },
        { when: "En Navidad", wine: "En la mesa", icon: "🎄", p: "Con asados y carnes a la brasa." },
      ],
      why: [
        { h: "Del productor a tu puerta", p: "Sin distribuidores ni tiendas en medio. El vino sale del Douro y llega a tu casa." },
        { h: "Cosecha 2019", p: "Un tinto de 2019, listo para beber." },
        { h: "Solo 500 cajas", p: "Una cantidad limitada para Black Friday, con envío incluido. Cuando se acaben o termine la cuenta atrás, termina la oferta." },
      ],
      how: ["Eliges 1, 2 o 3 cajas y pagas de forma segura.", "Preparamos tu pedido con protección para cada botella.", "Lo recibes en casa en {days} días laborables, con número de seguimiento."],
      productName: "Black Friday · 6 Poço do Canto Palhete 2019",
      trust: ["🍷 6 botellas de Poço do Canto Palhete 2019 · Douro", "🚚 Envío gratis con seguimiento · {days} días laborables · pedidos hasta el {date}", "🔒 Pago seguro con Stripe · no guardamos los datos de tu tarjeta", "↩️ ¿Botella rota? La reponemos gratis · 14 días para desistir", "💬 ¿Dudas? WhatsApp +351 910 348 577"],
      recovery: {
        ...ES.recovery,
        titleFirst: "Tus 6 Poço do Canto te esperan",
      },
    },
    // Portugal (20/11/2026, David): the same Poço do Canto box and prices as in Spain, for the past customers of the
    // Portuguese shop. European Portuguese; delivery in mainland Portugal (and Spain), MB WAY / Multibanco / card.
    pt: {
      images: { hero: "/lp/bf/poco-row.webp", heroW: 1100, heroH: 766, cut: "/lp/bf/poco-cut.webp", cutIsBox: true, who: "/lp/bf/story-douro.webp" },
      metaTitle: "Black Friday · 6 Poço do Canto Palhete 2019 por 55 € com envio grátis",
      metaDescription: "Caixa de 6 garrafas de Poço do Canto Palhete 2019, vinho tinto do Douro. 55 € a caixa, IVA incluído e envio grátis. Só 500 caixas, até {date}.",
      topBar: "🔥 BLACK FRIDAY · ENVIO GRÁTIS · IVA INCLUÍDO · ATÉ {date} 🔥",
      kicker: "Wine-Portugal.com",
      h1a: "BLACK",
      h1b: "FRIDAY",
      sub: "Poço do Canto Palhete 2019 · vinho tinto do Douro",
      mix: ["6 garrafas", "Colheita 2019", "Só 500 caixas"],
      countdownTitle: "A oferta termina em",
      countdownUnits: ["dias", "horas", "min", "seg"],
      countdownNote: "Oferta válida para encomendas até {date}. Entrega em {days} dias úteis.",
      closedTitle: "A oferta de Black Friday terminou",
      closedText: "Obrigado a todos. Escreva-nos por WhatsApp se quiser saber quando volta.",
      usual: "Preço habitual",
      perBox: "{per} / caixa",
      perBottle: "{per} / garrafa",
      youSave: "Poupa {save}",
      vsOne: "Menos {save} do que comprar em separado",
      bundles: {
        bfp1: { title: "1 caixa", bottles: "6 garrafas" },
        bfp2: { title: "2 caixas", bottles: "12 garrafas", badge: "O mais escolhido" },
        bfp3: { title: "3 caixas", bottles: "18 garrafas", badge: "Melhor preço" },
      },
      cta: "Comprar agora · {price}",
      ctaSticky: "Comprar · {price}",
      checks: ["IVA incluído", "Envio grátis", "Entrega em {days} dias úteis", "Pagamento seguro: MB WAY, Multibanco ou cartão"],
      freeShip: { big: "Envio grátis", small: "Entrega em {days} dias úteis" },
      winesTitle: "O que vem na caixa",
      wines: [
        {
          type: "Tinto · Palhete",
          count: "× 6",
          name: "Poço do Canto Palhete 2019 · Douro",
          text: "O palhete é um estilo tradicional do Douro: uvas tintas e brancas que fermentam juntas. Um tinto de cor clara, fresco e fácil de beber. Para a refeição do dia a dia, petiscos, carnes grelhadas e queijos. Servir a 14 a 16 °C.",
          img: "/lp/bf/poco-row.webp",
          photo: true,
        },
      ],
      producer: null,
      storyTitle: "Do Douro até sua casa",
      story: [
        { img: "/lp/bf/story-douro.webp", h: "O vale do Douro", p: "Socalcos íngremes, verões quentes e invernos frios: a região vinícola demarcada mais antiga do mundo." },
        { img: "/lp/bf/story-harvest.webp", h: "A vindima", p: "As uvas são vindimadas no fim do verão e chegam à adega em caixas pequenas." },
        { img: "/lp/bf/story-harvest2.webp", h: "Na adega", p: "Uvas tintas e brancas fermentam juntas, como sempre se fez no Douro para o palhete." },
        { img: "/lp/bf/poco-cut.webp", h: "Até sua casa", p: "Preparamos a sua caixa com proteção para cada garrafa e recebe-a em {days} dias úteis, com seguimento." },
      ],
      eveningTitle: "Para cada ocasião",
      evening: [
        { when: "Durante a semana", wine: "Ao jantar", icon: "🍽️", p: "Um tinto leve para a refeição de todos os dias." },
        { when: "Ao fim de semana", wine: "Com amigos", icon: "🧀", p: "Com petiscos, enchidos e queijo." },
        { when: "No Natal", wine: "À mesa", icon: "🎄", p: "Com assados e carnes grelhadas." },
      ],
      whoTitle: "Quem somos",
      who: {
        p1: "A Wine Portugal é uma loja online de Lisboa. Trabalhamos diretamente com produtores portugueses e levamos os seus vinhos até si, sem intermediários.",
        p2: "Preparamos cada encomenda com cuidado, com proteção para cada garrafa. Respondemos pessoalmente por WhatsApp e por email.",
        company: "Empresa",
        about: "Mais sobre nós",
        alt: "O vale do Douro",
      },
      whyTitle: "Porquê este preço",
      why: [
        { h: "Do produtor até sua casa", p: "Sem distribuidores nem lojas pelo meio. O vinho sai do Douro e chega a sua casa." },
        { h: "Colheita 2019", p: "Um tinto de 2019, pronto a beber." },
        { h: "Só 500 caixas", p: "Uma quantidade limitada para o Black Friday, com envio incluído. Quando acabarem ou terminar a contagem decrescente, termina a oferta." },
      ],
      howTitle: "Como funciona",
      how: ["Escolhe 1, 2 ou 3 caixas e paga em segurança.", "Preparamos a sua encomenda com proteção para cada garrafa.", "Recebe em casa em {days} dias úteis, com número de seguimento."],
      faqTitle: "Perguntas frequentes",
      faq: [
        { q: "O envio é mesmo grátis?", a: "Sim. O preço inclui o envio para Portugal continental e o IVA. Não há mais nenhum custo." },
        { q: "Quando chega?", a: "Em {days} dias úteis a partir da confirmação do pagamento. A oferta é válida para encomendas até {date}. Recebe o número de seguimento por email." },
        { q: "Para onde enviam?", a: "Para Portugal continental e Espanha peninsular. Por agora não enviamos para os Açores nem para a Madeira." },
        { q: "Como posso pagar?", a: "Com MB WAY, referência Multibanco ou cartão (Visa, Mastercard), Apple Pay ou Google Pay, em página segura. Não guardamos os dados do seu cartão." },
        { q: "E se uma garrafa chegar partida?", a: "Envie-nos uma foto por WhatsApp ou email e substituímos sem custos. Tem ainda 14 dias para desistir da compra." },
        { q: "Tenho de ser maior de idade?", a: "Sim. Só vendemos a maiores de 18 anos." },
        { q: "Quem está por trás da Wine Portugal?", a: "W.O.P Wines of Portugal, Unipessoal Lda., empresa portuguesa com sede em Lisboa (NIF 519629914). Pode escrever-nos para INFO@wine-portugal.com ou por WhatsApp para o +351 910 348 577." },
        { q: "Recebo fatura?", a: "Sim. Enviamo-la por email; se precisar de NIF na fatura, indique-o no checkout." },
      ],
      productName: "Black Friday · 6 Poço do Canto Palhete 2019",
      trust: ["🍷 6 garrafas de Poço do Canto Palhete 2019 · Douro", "🚚 Envio grátis com seguimento · {days} dias úteis · encomendas até {date}", "🔒 Pagamento seguro · MB WAY, Multibanco ou cartão", "↩️ Garrafa partida? Substituímos sem custos · 14 dias para desistir", "💬 Dúvidas? WhatsApp +351 910 348 577"],
      footer18: "Venda apenas a maiores de 18 anos. Seja responsável, beba com moderação.",
      legal: { terms: "Termos", privacy: "Privacidade", shipping: "Envios e devoluções", about: "Sobre nós" },
      recovery: {
        titleFirst: "As suas 6 garrafas de Poço do Canto esperam por si",
        subjectFirst: "A sua caixa de Black Friday espera por si",
        subjectFinal: "Último aviso: a oferta de Black Friday termina em breve",
        textFirst: "Vimos que a sua encomenda de Black Friday não ficou concluída. Guardámos a sua escolha:",
        textFinal: "Um último aviso: a sua encomenda de Black Friday ainda não está concluída.",
        help: "A oferta termina a {cutoff}, com envio grátis e IVA incluído. Alguma dúvida? Responda a este email ou escreva-nos por WhatsApp: {whatsapp}.",
        smsNamed: "Wine Portugal: Olá, {name}, a sua encomenda de Black Friday ({boxes}) não ficou concluída. Continue aqui: {link} A oferta termina a {cutoff}. Não receber mais mensagens: {stop}",
        smsAnon: "Wine Portugal: a sua encomenda de Black Friday ({boxes}) não ficou concluída. Continue aqui: {link} A oferta termina a {cutoff}. Não receber mais mensagens: {stop}",
      },
    },
  },
  galhofa: {}, // filled below from the Dutch and French Poço do Canto pages
  sekt: {}, // filled below from the Spanish sparkling page, in German
  chedade: {}, // filled below from the German Cheda page
  chedabe: {}, // filled below from the Belgian Galhofa pages
  galhofagift: {}, // filled below from the Dutch and French Galhofa pages
  // Germany, the Netherlands and Belgium (18/11/2026): the same box from the Belgian warehouse, 60 €, reference 120 €.
  pocoeu: {
    de: {
      ...DE,
      images: { hero: "/lp/bf/poco-row.webp", heroW: 1100, heroH: 766, cut: "/lp/bf/poco-cut.webp", cutIsBox: true, who: "/lp/bf/story-douro.webp" },
      who: { ...DE.who, alt: "Das Douro-Tal" },
      metaTitle: "Black Friday · 6 Poço do Canto Palhete 2019 für 55 € mit Gratisversand",
      metaDescription: "Box mit 6 Flaschen Poço do Canto Palhete 2019, Rotwein aus dem Douro. 55 € pro Box, inkl. MwSt. und Versand. Nur 360 Boxen, bis {date}.",
      headline: "6 Flaschen Rotwein aus dem Douro, Portugal – {price}",
      headlineNote: "Inkl. MwSt. und Gratisversand",
      sub: "Poço do Canto Palhete 2019 · Rotwein aus dem Douro",
      mix: ["6 Flaschen", "Jahrgang 2019", "Nur 360 Boxen"],
      bundles: {
        bfq1: { title: "1 Box", bottles: "6 Flaschen" },
        bfq2: { title: "2 Boxen", bottles: "12 Flaschen", badge: "Am beliebtesten" },
        bfq3: { title: "3 Boxen", bottles: "18 Flaschen", badge: "Bester Preis" },
      },
      wines: [
        {
          type: "Rotwein · Palhete",
          count: "× 6",
          name: "Poço do Canto Palhete 2019 · Douro",
          text: "Palhete ist ein traditioneller Stil aus dem Douro: rote und weiße Trauben werden zusammen vergoren. Ein heller, frischer und leicht zu trinkender Rotwein. Für jeden Tag, zu Tapas, Gegrilltem und Käse. Bei 14 bis 16 °C servieren.",
          img: "/lp/bf/poco-row.webp",
          photo: true,
        },
      ],
      producer: null,
      story: [
        DE.story[0],
        DE.story[1],
        { img: "/lp/bf/story-harvest2.webp", h: "Im Keller", p: "Rote und weiße Trauben gären zusammen, so wie Palhete im Douro schon immer gemacht wird." },
        { img: "/lp/bf/poco-cut.webp", h: "Zu Ihnen", p: "Ihre Box wird in unserem Lager in Belgien gepackt und kommt voraussichtlich {days} Werktage nach dem Versand mit Sendungsverfolgung bei Ihnen an." },
      ],
      eveningTitle: "Für jede Gelegenheit",
      evening: [
        { when: "Unter der Woche", wine: "Zum Abendessen", icon: "🍽️", p: "Ein leichter Rotwein für jeden Tag." },
        { when: "Am Wochenende", wine: "Mit Freunden", icon: "🧀", p: "Zu Tapas, Wurst und Käse." },
        { when: "An Weihnachten", wine: "Auf dem Tisch", icon: "🎄", p: "Zu Braten und Gegrilltem." },
      ],
      why: [
        { h: "Direkt vom Erzeuger", p: "Kein Großhandel, kein Laden dazwischen. Der Wein kommt aus dem Douro direkt zu Ihnen nach Hause." },
        { h: "Jahrgang 2019", p: "Ein Rotwein aus 2019, trinkfertig." },
        { h: "Nur 360 Boxen", p: "Eine begrenzte Menge zum Black Friday, Versand inklusive. Wenn sie ausverkauft sind oder der Countdown abläuft, endet das Angebot." },
      ],
      faq: DE.faq.map((f) => (f.q === "Wohin liefern Sie?" ? { ...f, a: "Diese Box liefern wir zum Black Friday nach Deutschland, in die Niederlande und nach Belgien." } : f)),
      productName: "Black Friday · 6 Poço do Canto Palhete 2019",
      trust: ["🍷 6 Flaschen Poço do Canto Palhete 2019 · Douro", "🚚 Gratisversand mit Sendungsverfolgung · ca. {days} Werktage nach Versand · Bestellungen bis {date}", "🔒 Sichere Zahlung über Stripe · wir speichern keine Kartendaten", "↩️ Flasche beschädigt? Kostenloser Ersatz · 14 Tage Widerrufsrecht", "💬 Fragen? WhatsApp +351 910 348 577"],
      recovery: { ...DE.recovery, titleFirst: "Ihre 6 Poço do Canto warten auf Sie" },
    },
    nl: {
      images: { hero: "/lp/bf/poco-row.webp", heroW: 1100, heroH: 766, cut: "/lp/bf/poco-cut.webp", cutIsBox: true, who: "/lp/bf/story-douro.webp" },
      metaTitle: "Black Friday · 6 Poço do Canto Palhete 2019 voor € 55 met gratis verzending",
      metaDescription: "Doos met 6 flessen Poço do Canto Palhete 2019, rode wijn uit de Douro. € 55 per doos, inclusief btw en verzending. Slechts 360 dozen, geldig t/m {date}.",
      topBar: "🔥 BLACK FRIDAY · GRATIS VERZENDING · INCL. BTW · T/M {date} 🔥",
      kicker: "Wine-Portugal.com",
      h1a: "BLACK",
      h1b: "FRIDAY",
      headline: "6 flessen rode wijn uit de Douro, Portugal – {price}",
      headlineNote: "Inclusief btw en gratis verzending",
      sub: "Poço do Canto Palhete 2019 · rode wijn uit de Douro",
      mix: ["6 flessen", "Oogst 2019", "Slechts 360 dozen"],
      countdownTitle: "De aanbieding eindigt over",
      countdownUnits: ["dagen", "uur", "min", "sec"],
      countdownNote: "De aanbieding geldt voor bestellingen t/m {date} (Nederlandse tijd). Verwachte levering binnen {days} werkdagen na verzending.",
      closedTitle: "De Black Friday-aanbieding is afgelopen",
      closedText: "Bedankt allemaal! Stuur ons een WhatsApp als je wilt weten wanneer ze terugkomt.",
      usual: "Normale prijs",
      perBox: "{per} / doos",
      perBottle: "{per} / fles",
      youSave: "Je bespaart {save}",
      vsOne: "{save} goedkoper dan los",
      bundles: {
        bfq1: { title: "1 doos", bottles: "6 flessen" },
        bfq2: { title: "2 dozen", bottles: "12 flessen", badge: "Meest gekozen" },
        bfq3: { title: "3 dozen", bottles: "18 flessen", badge: "Laagste prijs per fles" },
      },
      cta: "Nu kopen · {price}",
      ctaSticky: "Kopen · {price}",
      checks: ["Inclusief btw", "Gratis verzending", "Levering binnen {days} werkdagen na verzending", "Veilig betalen: kaart, PayPal, Apple Pay, Google Pay"],
      freeShip: { big: "Gratis verzending", small: "Verwacht binnen {days} werkdagen na verzending" },
      winesTitle: "Dit zit er in de doos",
      wines: [
        {
          type: "Rood · Palhete",
          count: "× 6",
          name: "Poço do Canto Palhete 2019 · Douro",
          text: "Palhete is een traditionele stijl uit de Douro: rode en witte druiven gisten samen. Een lichte, frisse rode wijn die makkelijk drinkt. Voor elke dag, bij tapas, vlees van de grill en kaas. Schenken op 14 tot 16 °C.",
          img: "/lp/bf/poco-row.webp",
          photo: true,
        },
      ],
      producer: null,
      storyTitle: "Van de Douro naar jouw huis",
      story: [
        { img: "/lp/bf/story-douro.webp", h: "De Douro-vallei", p: "Steile terrassen, hete zomers en koude winters: het oudste afgebakende wijngebied ter wereld, in het noordoosten van Portugal." },
        { img: "/lp/bf/story-harvest.webp", h: "De oogst", p: "De druiven worden aan het einde van de zomer geplukt en in kleine kisten naar de kelder gebracht." },
        { img: "/lp/bf/story-harvest2.webp", h: "In de kelder", p: "Rode en witte druiven gisten samen, volgens de palhete-traditie van de Douro." },
        { img: "/lp/bf/poco-cut.webp", h: "Naar jou", p: "Je doos wordt ingepakt in ons magazijn in België en komt naar verwachting binnen {days} werkdagen na verzending aan, met track & trace." },
      ],
      eveningTitle: "Voor elke gelegenheid",
      evening: [
        { when: "Doordeweeks", wine: "Bij het eten", icon: "🍽️", p: "Een lichte rode wijn voor elke dag." },
        { when: "In het weekend", wine: "Met vrienden", icon: "🧀", p: "Bij tapas, vleeswaren en kaas." },
        { when: "Met Kerst", wine: "Op tafel", icon: "🎄", p: "Bij gebraad en vlees van de grill." },
      ],
      whoTitle: "Wie we zijn",
      who: {
        p1: "Wine Portugal is een webshop uit Lissabon. We werken rechtstreeks met wijnhuizen in Portugal en brengen hun wijnen zonder tussenhandel naar jou.",
        p2: "Elke bestelling pakken we zorgvuldig in, met bescherming voor elke fles. Je vragen beantwoorden we persoonlijk via WhatsApp en e-mail.",
        company: "Bedrijf",
        about: "Meer over ons",
        alt: "De Douro-vallei",
      },
      whyTitle: "Waarom deze prijs",
      why: [
        { h: "Rechtstreeks van de producent", p: "Geen groothandel, geen winkel ertussen. De wijn komt uit de Douro rechtstreeks bij jou thuis." },
        { h: "Oogst 2019", p: "Een rode wijn uit 2019, klaar om te drinken." },
        { h: "Slechts 360 dozen", p: "Een beperkte hoeveelheid voor Black Friday, verzending inbegrepen. Als ze op zijn of de teller op nul staat, eindigt de aanbieding." },
      ],
      howTitle: "Zo werkt het",
      how: ["Je kiest 1, 2 of 3 dozen en betaalt veilig.", "We pakken je bestelling in ons magazijn in België in.", "Je ontvangt ze naar verwachting binnen {days} werkdagen na verzending, met track & trace."],
      faqTitle: "Veelgestelde vragen",
      faq: [
        { q: "Is de verzending echt gratis?", a: "Ja. De prijs is inclusief verzending en btw. Er komen geen extra kosten bij." },
        { q: "Wanneer komt mijn bestelling aan?", a: "Naar verwachting binnen {days} werkdagen na verzending. De aanbieding geldt voor bestellingen t/m {date} (Nederlandse tijd). Je ontvangt het track & trace-nummer per e-mail." },
        { q: "Waar leveren jullie?", a: "Deze doos leveren we voor Black Friday in Nederland, België en Duitsland." },
        { q: "Hoe kan ik betalen?", a: "Met creditcard of debitcard, PayPal, Apple Pay of Google Pay op de beveiligde pagina van Stripe. We bewaren je kaartgegevens niet." },
        { q: "En als er een fles kapot aankomt?", a: "Stuur ons een foto via WhatsApp of e-mail, dan vervangen we hem gratis. Je hebt bovendien 14 dagen bedenktijd." },
        { q: "Moet ik meerderjarig zijn?", a: "Ja. We verkopen alleen aan personen van 18 jaar en ouder." },
        { q: "Wie zit er achter Wine Portugal?", a: "W.O.P Wines of Portugal, Unipessoal Lda., een Portugees bedrijf gevestigd in Lissabon (NIF 519629914). Je bereikt ons per e-mail via INFO@wine-portugal.com of via WhatsApp op +351 910 348 577." },
        { q: "Krijg ik een factuur?", a: "Ja. De factuur ontvang je per e-mail." },
      ],
      productName: "Black Friday · Poço do Canto Palhete 2019",
      trust: ["🍷 Poço do Canto Palhete 2019 · Douro · 6 flessen per doos", "🚚 Gratis verzending met track & trace · verwacht binnen {days} werkdagen na verzending · bestellingen t/m {date}", "🔒 Veilig betalen via Stripe · we bewaren geen kaartgegevens", "↩️ Fles kapot? Gratis vervangen · 14 dagen bedenktijd", "💬 Vragen? WhatsApp +351 910 348 577"],
      footer18: "Verkoop alleen aan personen van 18 jaar en ouder. Geniet, maar drink met mate.",
      legal: { terms: "Voorwaarden", privacy: "Privacy", shipping: "Verzending en retour", about: "Over ons" },
      recovery: {
        titleFirst: "Je 6 Poço do Canto wachten op je",
        subjectFirst: "Je Black Friday-doos wacht op je",
        subjectFinal: "Laatste herinnering: de Black Friday-aanbieding eindigt binnenkort",
        textFirst: "We zagen dat je Black Friday-bestelling nog niet is afgerond. We hebben je keuze bewaard:",
        textFinal: "Een laatste herinnering: je Black Friday-bestelling is nog niet afgerond.",
        help: "De aanbieding eindigt op {cutoff}, met gratis verzending en inclusief btw. Vragen? Beantwoord deze e-mail of stuur ons een WhatsApp: {whatsapp}.",
        smsNamed: "Wine Portugal: Hallo {name}, je Black Friday-bestelling ({boxes}) is nog niet afgerond. Ga hier verder: {link} De aanbieding eindigt op {cutoff}. Geen berichten meer: {stop}",
        smsAnon: "Wine Portugal: je Black Friday-bestelling ({boxes}) is nog niet afgerond. Ga hier verder: {link} De aanbieding eindigt op {cutoff}. Geen berichten meer: {stop}",
      },
    },
    fr: {
      images: { hero: "/lp/bf/poco-row.webp", heroW: 1100, heroH: 766, cut: "/lp/bf/poco-cut.webp", cutIsBox: true, who: "/lp/bf/story-douro.webp" },
      metaTitle: "Black Friday · 6 Poço do Canto Palhete 2019 pour 55 € livraison offerte",
      metaDescription: "Caisse de 6 bouteilles de Poço do Canto Palhete 2019, vin rouge du Douro. 55 € la caisse, TVA et livraison comprises. Seulement 360 caisses, jusqu'au {date}.",
      topBar: "🔥 BLACK FRIDAY · LIVRAISON OFFERTE · TVA COMPRISE · JUSQU'AU {date} 🔥",
      kicker: "Wine-Portugal.com",
      h1a: "BLACK",
      h1b: "FRIDAY",
      headline: "6 bouteilles de vin rouge du Douro, Portugal – {price}",
      headlineNote: "TVA incluse, livraison offerte",
      sub: "Poço do Canto Palhete 2019 · vin rouge du Douro",
      mix: ["6 bouteilles", "Millésime 2019", "Seulement 360 caisses"],
      countdownTitle: "L'offre se termine dans",
      countdownUnits: ["jours", "h", "min", "s"],
      countdownNote: "Offre valable pour les commandes jusqu'au {date}. Livraison en {days} jours ouvrables.",
      closedTitle: "L'offre Black Friday est terminée",
      closedText: "Merci à tous ! Écrivez-nous sur WhatsApp si vous voulez savoir quand elle revient.",
      usual: "Prix habituel",
      perBox: "{per} / caisse",
      perBottle: "{per} / bouteille",
      youSave: "Vous économisez {save}",
      vsOne: "{save} de moins qu'à l'unité",
      bundles: {
        bfq1: { title: "1 caisse", bottles: "6 bouteilles" },
        bfq2: { title: "2 caisses", bottles: "12 bouteilles", badge: "Le plus choisi" },
        bfq3: { title: "3 caisses", bottles: "18 bouteilles", badge: "Meilleur prix" },
      },
      cta: "Acheter · {price}",
      ctaSticky: "Acheter · {price}",
      checks: ["TVA comprise", "Livraison offerte", "Livraison en {days} jours ouvrables", "Paiement sécurisé : carte, PayPal, Apple Pay, Google Pay"],
      freeShip: { big: "Livraison offerte", small: "Livraison en {days} jours ouvrables" },
      winesTitle: "Ce qu'il y a dans la caisse",
      wines: [
        {
          type: "Rouge · Palhete",
          count: "× 6",
          name: "Poço do Canto Palhete 2019 · Douro",
          text: "Le palhete est un style traditionnel du Douro : raisins rouges et blancs fermentent ensemble. Un rouge clair, frais et facile à boire. Pour tous les jours, avec des tapas, des grillades et du fromage. Servir entre 14 et 16 °C.",
          img: "/lp/bf/poco-row.webp",
          photo: true,
        },
      ],
      producer: null,
      storyTitle: "Du Douro à chez vous",
      story: [
        { img: "/lp/bf/story-douro.webp", h: "La vallée du Douro", p: "Terrasses abruptes, étés chauds, hivers froids : la plus ancienne région viticole délimitée au monde, au nord-est du Portugal." },
        { img: "/lp/bf/story-harvest.webp", h: "Les vendanges", p: "Les raisins sont cueillis à la fin de l'été et apportés au chai dans de petites caisses." },
        { img: "/lp/bf/story-harvest2.webp", h: "Au chai", p: "Raisins rouges et blancs fermentent ensemble, comme on a toujours fait le palhete dans le Douro." },
        { img: "/lp/bf/poco-cut.webp", h: "Chez vous", p: "Votre caisse est préparée dans notre entrepôt en Belgique et arrive en {days} jours ouvrables, avec suivi." },
      ],
      eveningTitle: "Pour chaque occasion",
      evening: [
        { when: "En semaine", wine: "Au dîner", icon: "🍽️", p: "Un rouge léger pour tous les jours." },
        { when: "Le week-end", wine: "Entre amis", icon: "🧀", p: "Avec des tapas, de la charcuterie et du fromage." },
        { when: "À Noël", wine: "À table", icon: "🎄", p: "Avec les rôtis et les grillades." },
      ],
      whoTitle: "Qui sommes-nous",
      who: {
        p1: "Wine Portugal est une boutique en ligne de Lisbonne. Nous travaillons directement avec des domaines au Portugal et vous apportons leurs vins sans intermédiaire.",
        p2: "Chaque commande est emballée avec soin, avec une protection pour chaque bouteille. Nous répondons personnellement à vos questions par WhatsApp et par e-mail.",
        company: "Entreprise",
        about: "En savoir plus",
        alt: "La vallée du Douro",
      },
      whyTitle: "Pourquoi ce prix",
      why: [
        { h: "Du producteur à votre porte", p: "Ni grossiste ni magasin entre les deux. Le vin part du Douro et arrive chez vous." },
        { h: "Millésime 2019", p: "Un rouge de 2019, prêt à boire." },
        { h: "Seulement 360 caisses", p: "Une quantité limitée pour le Black Friday, livraison comprise. Quand elles sont épuisées ou que le compte à rebours se termine, l'offre s'arrête." },
      ],
      howTitle: "Comment ça marche",
      how: ["Vous choisissez 1, 2 ou 3 caisses et payez en toute sécurité.", "Nous préparons votre commande dans notre entrepôt en Belgique.", "Vous la recevez en {days} jours ouvrables, avec numéro de suivi."],
      faqTitle: "Questions fréquentes",
      faq: [
        { q: "La livraison est-elle vraiment offerte ?", a: "Oui. Le prix comprend la livraison et la TVA. Aucun frais ne s'ajoute." },
        { q: "Quand arrive ma commande ?", a: "En {days} jours ouvrables après le paiement. L'offre est valable pour les commandes jusqu'au {date}. Vous recevez le numéro de suivi par e-mail." },
        { q: "Où livrez-vous ?", a: "Pour le Black Friday, nous livrons cette caisse en Belgique, aux Pays-Bas et en Allemagne." },
        { q: "Comment payer ?", a: "Par carte de crédit ou de débit, Apple Pay ou Google Pay sur la page sécurisée de Stripe. Nous ne conservons pas les données de votre carte." },
        { q: "Et si une bouteille arrive cassée ?", a: "Envoyez-nous une photo par WhatsApp ou par e-mail, nous la remplaçons gratuitement. Vous avez aussi 14 jours pour vous rétracter." },
        { q: "Faut-il être majeur ?", a: "Oui. Nous vendons uniquement aux personnes de 18 ans et plus." },
        { q: "Qui est derrière Wine Portugal ?", a: "W.O.P Wines of Portugal, Unipessoal Lda., une société portugaise basée à Lisbonne (NIF 519629914). Écrivez-nous à INFO@wine-portugal.com ou sur WhatsApp au +351 910 348 577." },
        { q: "Vais-je recevoir une facture ?", a: "Oui. La facture vous est envoyée par e-mail." },
      ],
      productName: "Black Friday · 6 Poço do Canto Palhete 2019",
      trust: ["🍷 6 bouteilles de Poço do Canto Palhete 2019 · Douro", "🚚 Livraison offerte avec suivi · {days} jours ouvrables · commandes jusqu'au {date}", "🔒 Paiement sécurisé avec Stripe · nous ne conservons pas les données de carte", "↩️ Bouteille cassée ? Remplacée gratuitement · 14 jours de rétractation", "💬 Des questions ? WhatsApp +351 910 348 577"],
      footer18: "Vente réservée aux personnes de 18 ans et plus. L'abus d'alcool est dangereux pour la santé, à consommer avec modération.",
      legal: { terms: "Conditions", privacy: "Confidentialité", shipping: "Livraison et retours", about: "À propos" },
      recovery: {
        titleFirst: "Vos 6 Poço do Canto vous attendent",
        subjectFirst: "Votre caisse Black Friday vous attend",
        subjectFinal: "Dernier rappel : l'offre Black Friday se termine bientôt",
        textFirst: "Nous avons remarqué que votre commande Black Friday n'est pas terminée. Nous avons gardé votre choix :",
        textFinal: "Un dernier rappel : votre commande Black Friday n'est pas encore terminée.",
        help: "L'offre se termine le {cutoff}, livraison offerte et TVA comprise. Des questions ? Répondez à cet e-mail ou écrivez-nous sur WhatsApp : {whatsapp}.",
        smsNamed: "Wine Portugal : Bonjour {name}, votre commande Black Friday ({boxes}) n'est pas terminée. Continuez ici : {link} L'offre se termine le {cutoff}. Ne plus recevoir de messages : {stop}",
        smsAnon: "Wine Portugal : votre commande Black Friday ({boxes}) n'est pas terminée. Continuez ici : {link} L'offre se termine le {cutoff}. Ne plus recevoir de messages : {stop}",
      },
    },
  },
};

/** Galhofa mix for the Netherlands and Belgium (18/11/2026): 3 red, 2 white, 1 rosé, 68,50 € (reference 137 €). */
const GALHOFA_NL = BF_OFFER_COPY.pocoeu.nl!;
const GALHOFA_FR = BF_OFFER_COPY.pocoeu.fr!;
BF_OFFER_COPY.galhofa = {
  nl: {
    ...GALHOFA_NL,
    headline: undefined,
    headlineNote: undefined,
    images: { hero: "/lp/bf/bottles.webp", heroW: 1200, heroH: 712, cut: "/lp/bf/bottles-cut.webp", who: "/lp/bf/who-warehouse.webp" },
    who: { ...GALHOFA_NL.who, alt: "Wijn wordt ingepakt voor verzending" },
    metaTitle: "Black Friday · 6 Douro-wijnen Galhofa voor € 68,50 met gratis verzending",
    metaDescription: "3 rode, 2 witte en 1 rosé Galhofa, Douro DOC, rechtstreeks van de producent. € 68,50 per doos van 6, inclusief btw en verzending. Slechts 360 dozen, geldig t/m {date}.",
    sub: "6 Galhofa-wijnen uit de Douro, van de producent naar je deur",
    mix: ["3 rode", "2 witte", "1 rosé"],
    bundles: {
      bfg1: { title: "1 doos", bottles: "6 flessen" },
      bfg2: { title: "2 dozen", bottles: "12 flessen", badge: "Meest gekozen" },
      bfg3: { title: "3 dozen", bottles: "18 flessen", badge: "Laagste prijs per fles" },
    },
    wines: [
      { type: "Rood", count: "× 3", name: "Galhofa Tinto 2024 · Douro DOC", text: "Touriga Nacional, Tinta Roriz en traditionele druiven van hooggelegen wijngaarden. Fris rood fruit, evenwichtig en aromatisch. Bij gebraad, stoofschotels en voor elke dag. Schenken op 16 °C.", img: "/lp/bf/red.webp" },
      { type: "Wit", count: "× 2", name: "Galhofa Branco 2025 · Douro DOC", text: "Rabigato, Viosinho, Gouveio en Fernão Pires. Jong en intens aroma met citrus en bloemen, typisch voor de hooggelegen witte wijnen van de Douro Superior; fris, romig en evenwichtig. Als aperitief of bij zeevruchten, vis, licht vlees, pasta of Aziatische gerechten. Schenken op 8 tot 10 °C.", img: "/lp/bf/white.webp" },
      { type: "Rosé", count: "× 1", name: "Galhofa Rosé 2025 · Douro DOC", text: "Kersenrode kleur en een delicaat aroma van framboos. Goede frisheid en structuur: perfect bij sushi, pizza en salades. Schenken op 10 °C.", img: "/lp/bf/rose.webp" },
    ],
    story: [
      GALHOFA_NL.story[0],
      GALHOFA_NL.story[1],
      { img: "/lp/bf/story-harvest2.webp", h: "In de kelder", p: "Ontsteeld, geselecteerd en vergist: zo ontstaan rood, wit en rosé van traditionele Douro-druiven." },
      { img: "/lp/bf/bottles-cut.webp", h: "Naar jou", p: "Je doos wordt ingepakt in ons magazijn in België en komt in {days} werkdagen aan, met track & trace." },
    ],
    eveningTitle: "Eén avond, zes wijnen",
    evening: [
      { when: "Als aperitief", wine: "Rosé", img: "/lp/bf/rose.webp", p: "De Galhofa Rosé, goed gekoeld, bij olijven, kaas en hapjes." },
      { when: "Als voorgerecht", wine: "Wit", img: "/lp/bf/white.webp", p: "De Galhofa Branco bij zeevruchten, vis of salade." },
      { when: "Als hoofdgerecht", wine: "Rood", img: "/lp/bf/red.webp", p: "De Galhofa Tinto bij gebraad, stoofschotels en belegen kaas." },
    ],
    why: [
      { h: "Rechtstreeks van de producent", p: "Geen groothandel, geen winkel ertussen. De wijnen komen van het wijnhuis in de Douro rechtstreeks bij jou thuis." },
      { h: "Douro DOC", p: "Wijnen met beschermde oorsprong uit de Douro-vallei, het oudste afgebakende wijngebied ter wereld." },
      { h: "Slechts 360 dozen", p: "Een beperkte hoeveelheid voor Black Friday, verzending inbegrepen. Als ze op zijn of de teller op nul staat, eindigt de aanbieding." },
    ],
    faq: GALHOFA_NL.faq.map((f) => (f.q === "Waar leveren jullie?" ? { ...f, a: "Deze doos leveren we voor Black Friday in Nederland en België." } : f)),
    productName: "Black Friday · Galhofa-wijnen uit de Douro",
    trust: ["🍷 3 rode, 2 witte, 1 rosé Galhofa · Douro DOC", ...GALHOFA_NL.trust.slice(1)],
    recovery: { ...GALHOFA_NL.recovery, titleFirst: "Je 6 Douro-wijnen wachten op je" },
  },
  fr: {
    ...GALHOFA_FR,
    headline: undefined,
    headlineNote: undefined,
    images: { hero: "/lp/bf/bottles.webp", heroW: 1200, heroH: 712, cut: "/lp/bf/bottles-cut.webp", who: "/lp/bf/who-warehouse.webp" },
    who: { ...GALHOFA_FR.who, alt: "Du vin préparé pour l'envoi" },
    metaTitle: "Black Friday · 6 vins du Douro Galhofa pour 68,50 € livraison offerte",
    metaDescription: "3 rouges, 2 blancs et 1 rosé Galhofa, Douro DOC, directement du producteur. 68,50 € la caisse de 6, TVA et livraison comprises. Seulement 360 caisses, jusqu'au {date}.",
    sub: "6 vins Galhofa du Douro, du producteur à votre porte",
    mix: ["3 rouges", "2 blancs", "1 rosé"],
    bundles: {
      bfg1: { title: "1 caisse", bottles: "6 bouteilles" },
      bfg2: { title: "2 caisses", bottles: "12 bouteilles", badge: "Le plus choisi" },
      bfg3: { title: "3 caisses", bottles: "18 bouteilles", badge: "Meilleur prix" },
    },
    wines: [
      { type: "Rouge", count: "× 3", name: "Galhofa Tinto 2024 · Douro DOC", text: "Touriga Nacional, Tinta Roriz et cépages traditionnels d'altitude. Fruits rouges frais, équilibré et aromatique. Avec les rôtis, les plats mijotés et pour tous les jours. Servir à 16 °C.", img: "/lp/bf/red.webp" },
      { type: "Blanc", count: "× 2", name: "Galhofa Branco 2025 · Douro DOC", text: "Rabigato, Viosinho, Gouveio et Fernão Pires. Nez jeune et intense, notes d'agrumes et de fleurs, typique des blancs d'altitude du Douro Superior ; frais, crémeux et équilibré. À l'apéritif ou avec fruits de mer, poisson, viandes blanches, pâtes ou cuisine asiatique. Servir entre 8 et 10 °C.", img: "/lp/bf/white.webp" },
      { type: "Rosé", count: "× 1", name: "Galhofa Rosé 2025 · Douro DOC", text: "Couleur cerise et arôme délicat de framboise. Belle fraîcheur et belle texture : parfait avec sushis, pizza et salades. Servir à 10 °C.", img: "/lp/bf/rose.webp" },
    ],
    story: [
      GALHOFA_FR.story[0],
      GALHOFA_FR.story[1],
      { img: "/lp/bf/story-harvest2.webp", h: "Au chai", p: "Éraflage, tri et fermentation : ainsi naissent le rouge, le blanc et le rosé, avec des cépages traditionnels du Douro." },
      { img: "/lp/bf/bottles-cut.webp", h: "Chez vous", p: "Votre caisse est préparée dans notre entrepôt en Belgique et arrive en {days} jours ouvrables, avec suivi." },
    ],
    eveningTitle: "Une soirée, six vins",
    evening: [
      { when: "À l'apéritif", wine: "Rosé", img: "/lp/bf/rose.webp", p: "Le Galhofa Rosé, bien frais, avec olives, fromage et amuse-bouches." },
      { when: "En entrée", wine: "Blanc", img: "/lp/bf/white.webp", p: "Le Galhofa Branco avec fruits de mer, poisson ou salade." },
      { when: "En plat", wine: "Rouge", img: "/lp/bf/red.webp", p: "Le Galhofa Tinto avec rôtis, plats mijotés et fromages affinés." },
    ],
    why: [
      { h: "Du producteur à votre porte", p: "Ni grossiste ni magasin entre les deux. Les vins partent du domaine dans le Douro et arrivent chez vous." },
      { h: "Douro DOC", p: "Des vins d'appellation d'origine de la vallée du Douro, la plus ancienne région viticole délimitée au monde." },
      { h: "Seulement 360 caisses", p: "Une quantité limitée pour le Black Friday, livraison comprise. Quand elles sont épuisées ou que le compte à rebours se termine, l'offre s'arrête." },
    ],
    faq: GALHOFA_FR.faq.map((f) => (f.q === "Où livrez-vous ?" ? { ...f, a: "Pour le Black Friday, nous livrons cette caisse en Belgique et aux Pays-Bas." } : f)),
    productName: "Black Friday · 6 vins Galhofa du Douro",
    trust: ["🍷 3 rouges, 2 blancs, 1 rosé Galhofa · Douro DOC", ...GALHOFA_FR.trust.slice(1)],
    recovery: { ...GALHOFA_FR.recovery, titleFirst: "Vos 6 vins du Douro vous attendent" },
  },
};

/** Germany (19/11/2026): the D. Graça sparkling box from the Belgian warehouse, 90 € (reference 180 €, as in the ad). */
BF_OFFER_COPY.sekt = {
  de: {
    ...DE,
    images: { hero: "/lp/bf/espumoso-hero.webp", heroW: 940, heroH: 591, cut: "/lp/bf/espumoso-bottle.webp", cutIsPhoto: true, who: "/lp/bf/story-douro.webp" },
    who: { ...DE.who, alt: "Das Douro-Tal" },
    metaTitle: "Black Friday · 3 Flaschen Douro-Schaumwein für 90 € mit Gratisversand",
    metaDescription: "3 Flaschen D. Graça Espumante Bruto aus dem Douro, direkt vom Erzeuger. 90 € pro Box mit 3 Flaschen, inkl. MwSt. und Versand. Nur bis {date}.",
    sub: "3 Flaschen Brut-Schaumwein aus dem Douro",
    mix: ["3 Flaschen", "Brut", "Aus dem Douro"],
    bundles: {
      bfk1: { title: "1 Box", bottles: "3 Flaschen" },
      bfk2: { title: "2 Boxen", bottles: "6 Flaschen", badge: "Am beliebtesten" },
      bfk3: { title: "3 Boxen", bottles: "9 Flaschen", badge: "Bester Preis" },
    },
    winesTitle: "Das ist in der Box",
    wines: [
      {
        type: "Schaumwein · Brut",
        count: "× 3",
        name: "D. Graça Espumante Bruto · Douro",
        text: "Brut-Schaumwein aus dem Douro, von Reben auf Schiefer- und Granitböden. Frisch und elegant. Zum Anstoßen an Weihnachten und Silvester, als Aperitif oder zu Meeresfrüchten. Gut gekühlt bei 6 bis 8 °C servieren.",
        img: "/lp/bf/espumoso-hero.webp",
        photo: true,
      },
    ],
    producer: null,
    story: [
      DE.story[0],
      DE.story[1],
      { img: "/lp/bf/story-harvest2.webp", h: "Im Keller", p: "Aus den Trauben entsteht ein frischer Grundwein, der danach zum Schaumwein wird." },
      { img: "/lp/bf/espumoso-hero.webp", h: "Zu Ihnen", p: "Ihre Box wird in unserem Lager in Belgien gepackt und kommt voraussichtlich {days} Werktage nach dem Versand mit Sendungsverfolgung bei Ihnen an." },
    ],
    eveningTitle: "Drei Momente zum Anstoßen",
    evening: [
      { when: "Black Friday", wine: "Die erste Flasche", icon: "🥂", p: "Zum Auspacken, mit einer Kleinigkeit zum Knabbern." },
      { when: "Heiligabend", wine: "Die zweite", icon: "🎄", p: "Als Aperitif vor dem Essen oder zu Meeresfrüchten." },
      { when: "Silvester", wine: "Die dritte", icon: "🎆", p: "Für den Countdown um Mitternacht." },
    ],
    why: [
      { h: "Direkt vom Erzeuger", p: "Kein Großhandel, kein Laden dazwischen. Der Schaumwein kommt aus dem Douro direkt zu Ihnen nach Hause." },
      { h: "Aus dem Douro", p: "Schaumwein aus dem Douro-Tal, dem ältesten abgegrenzten Weinbaugebiet der Welt." },
      { h: "Nur zum Black Friday", p: "Die Hälfte des regulären Preises, Versand inklusive. Wenn der Countdown abläuft, endet das Angebot." },
    ],
    productName: "Black Friday · 3 D. Graça Sekt",
    trust: ["🍾 3 Flaschen Brut-Schaumwein · Douro", "🚚 Gratisversand mit Sendungsverfolgung · ca. {days} Werktage nach Versand · Bestellungen bis {date}", "🔒 Sichere Zahlung über Stripe · wir speichern keine Kartendaten", "↩️ Flasche beschädigt? Kostenloser Ersatz · 14 Tage Widerrufsrecht", "💬 Fragen? WhatsApp +351 910 348 577"],
    recovery: { ...DE.recovery, titleFirst: "Ihre 3 Flaschen Douro-Schaumwein warten auf Sie" },
  },
};

/** Germany price test (23/11/2026): the Cheda page at 55 € (/de/black-friday/cheda-55), Spain keeps 68,50 €.
 *  No longer a Black Friday page (David, 24/12/2026): no countdown, no end date, no exit popup, like the Belgian Cheda page.
 *  Prices, packs and the address stay (live ads point to it). /de/black-friday and /de/black-friday/cheda keep BF_COPY.de. */
BF_OFFER_COPY.chedade = {
  de: {
    ...DE,
    noCountdown: true,
    metaTitle: "Cheda · 6 Douro-Weine für 55 € · Gratisversand",
    metaDescription: "Cheda, Douro DOC: 3 Rotweine, 2 Weißweine und 1 Rosé, direkt vom Erzeuger. 55 € für 6 Flaschen, inkl. MwSt. und Versand.",
    topBar: "🍷 CHEDA · WEINE AUS DEM DOURO · GRATISVERSAND · INKL. MWST. 🍷",
    h1a: "CHEDA",
    h1b: "· WEINE AUS PORTUGAL",
    headline: "1 Box · 6 Flaschen – {price}",
    headlineNote: "Inklusive MwSt. · Gratisversand",
    countdownTitle: "",
    countdownNote: "Voraussichtliche Lieferung in {days} Werktagen nach Versand.",
    closedTitle: "Dieses Angebot ist nicht mehr verfügbar",
    closedText: "Schreiben Sie uns per WhatsApp, wenn Sie wissen möchten, wann es wiederkommt.",
    bundles: {
      bfc1: { title: "1 Box", bottles: "6 Flaschen" },
      bfc2: { title: "2 Boxen", bottles: "12 Flaschen", badge: "Am beliebtesten" },
      bfc3: { title: "3 Boxen", bottles: "18 Flaschen", badge: "Bester Preis" },
    },
    why: [DE.why[0], DE.why[1], { h: "Aus unserem Lager in Belgien", p: "Die Boxen stehen schon in unserem Lager in Belgien: Gratisversand mit Sendungsverfolgung, ohne weitere Kosten." }],
    // One box only on this page (23/11/2026); 2 and 3 boxes are switched off in Admin → Products.
    how: ["Sie bestellen Ihre Box mit 6 Flaschen und bezahlen sicher.", ...DE.how.slice(1)],
    faq: DE.faq.map((f) =>
      f.q === "Wann kommt meine Bestellung an?"
        ? { ...f, a: "Voraussichtlich in {days} Werktagen nach dem Versand aus unserem Lager in Belgien. Die Sendungsnummer erhalten Sie per E-Mail." }
        : f.q === "Wohin liefern Sie?"
          ? { ...f, a: "Diese Box liefern wir innerhalb Deutschlands." }
          : f,
    ),
    productName: "Cheda · 6 Douro-Weine",
    trust: [DE.trust[0], "🚚 Gratisversand mit Sendungsverfolgung · ca. {days} Werktage nach Versand", ...DE.trust.slice(2)],
    recovery: {
      titleFirst: "Ihre 6 Cheda-Weine warten auf Sie",
      subjectFirst: "Ihre Box mit Cheda-Weinen wartet auf Sie",
      subjectFinal: "Letzte Erinnerung: Ihre Cheda-Bestellung ist noch nicht abgeschlossen",
      textFirst: "Uns ist aufgefallen, dass Ihre Bestellung noch nicht abgeschlossen ist. Wir haben Ihre Auswahl gespeichert:",
      textFinal: "Eine letzte Erinnerung: Ihre Bestellung ist noch nicht abgeschlossen.",
      help: "Mit Gratisversand und inklusive MwSt. Fragen? Antworten Sie auf diese E-Mail oder schreiben Sie uns per WhatsApp: {whatsapp}.",
      smsNamed: "Wine Portugal: Hallo {name}, Ihre Cheda-Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Keine Nachrichten mehr: {stop}",
      smsAnon: "Wine Portugal: Ihre Cheda-Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Keine Nachrichten mehr: {stop}",
    },
  },
};

/** Belgium (David, 30/11/2026): the Cheda box from the Belgian warehouse, 45 € / 75 € / 99 € (his three French ads),
 *  "prix précédent" 68,50 € a box. Not a Black Friday page: no countdown, no deadline in the texts. */
const CHEDA_IMG = { hero: "/lp/bf/cheda-hero.webp", heroW: 1200, heroH: 712, cut: "/lp/bf/cheda-cut.webp", who: "/lp/bf/who-warehouse.webp" };
const GF = BF_OFFER_COPY.galhofa.fr!;
const GN = BF_OFFER_COPY.galhofa.nl!;
BF_OFFER_COPY.chedabe = {
  fr: {
    ...GF,
    images: CHEDA_IMG,
    noCountdown: true,
    metaTitle: "Cheda · 6 vins du Portugal pour 45 € · livraison gratuite en Belgique",
    metaDescription: "Cheda, Douro DOC : 3 rouges, 2 blancs et 1 rosé, directement du producteur. 45 € le carton de 6, 75 € les 2, 99 € les 3. Toutes taxes incluses, livraison gratuite en Belgique.",
    topBar: "🍷 CHEDA · VINS DU PORTUGAL · LIVRAISON GRATUITE EN BELGIQUE · TOUTES TAXES INCLUSES 🍷",
    h1a: "CHEDA",
    h1b: "· VINS DU PORTUGAL",
    headline: "1 carton · 6 bouteilles – {price}",
    headlineNote: "Toutes taxes incluses · livraison gratuite en Belgique",
    sub: "6 vins Cheda du Douro, du producteur à votre porte",
    mix: ["3 rouges", "2 blancs", "1 rosé"],
    closedTitle: "Cette offre n'est plus disponible",
    closedText: "Écrivez-nous sur WhatsApp si vous voulez savoir quand elle revient.",
    usual: "Prix précédent",
    bundles: {
      bfb1: { title: "1 carton", bottles: "6 bouteilles" },
      bfb2: { title: "2 cartons", bottles: "12 bouteilles", badge: "Le plus choisi" },
      bfb3: { title: "3 cartons", bottles: "18 bouteilles", badge: "Meilleur prix" },
    },
    cta: "Commander · {price}",
    ctaSticky: "Commander · {price}",
    checks: ["Toutes taxes incluses", "Livraison gratuite en Belgique", "Livraison en {days} jours ouvrables", "Paiement sécurisé : carte, Bancontact, PayPal, virement"],
    freeShip: { big: "Livraison gratuite", small: "En Belgique, en {days} jours ouvrables" },
    wines: [
      { type: "Rouge", count: "× 3", name: "Cheda Tinto · Douro DOC", text: "Touriga Franca, Tinta Roriz et Touriga Nacional, les cépages classiques du Douro. Fruits rouges, rond et équilibré. Avec les rôtis, les pâtes et les fromages affinés. Servir entre 16 et 18 °C.", img: "/lp/bf/cheda-red.webp" },
      { type: "Blanc", count: "× 2", name: "Cheda Branco · Douro DOC", text: "Frais et fruité, avec des notes d'agrumes, de melon et d'ananas. À l'apéritif ou avec poisson, fruits de mer et salades. Servir entre 8 et 10 °C.", img: "/lp/bf/cheda-white.webp" },
      { type: "Rosé", count: "× 1", name: "Cheda Rosé · Douro DOC", text: "Touriga Nacional et Touriga Franca des parcelles les plus hautes et fraîches du Douro. Frais, aux fruits rouges. Avec sushis, pizza et salades. Servir à 10 °C.", img: "/lp/bf/cheda-rose.webp" },
    ],
    story: [GF.story[0], GF.story[1], GF.story[2], { img: "/lp/bf/cheda-cut.webp", h: "Chez vous", p: "Votre carton est préparé dans notre entrepôt en Belgique et arrive en {days} jours ouvrables, avec suivi." }],
    evening: [
      { when: "À l'apéritif", wine: "Rosé", img: "/lp/bf/cheda-rose.webp", p: "Le Cheda Rosé, bien frais, avec olives, fromage et amuse-bouches." },
      { when: "En entrée", wine: "Blanc", img: "/lp/bf/cheda-white.webp", p: "Le Cheda Branco avec fruits de mer, poisson ou salade." },
      { when: "En plat", wine: "Rouge", img: "/lp/bf/cheda-red.webp", p: "Le Cheda Tinto avec rôtis, plats mijotés et fromages affinés." },
    ],
    why: [
      { h: "Du producteur à votre porte", p: "Ni grossiste ni magasin entre les deux. Cheda vient de Lavradores de Feitoria, des vignerons du Douro, et arrive directement chez vous." },
      { h: "Douro DOC", p: "Des vins d'appellation d'origine de la vallée du Douro, la plus ancienne région viticole délimitée au monde." },
      { h: "Depuis notre entrepôt en Belgique", p: "Les cartons sont déjà en Belgique : livraison rapide et gratuite, sans frais de douane ni taxes en plus." },
    ],
    how: ["Vous choisissez 1, 2 ou 3 cartons et payez en toute sécurité.", "Nous préparons votre commande dans notre entrepôt en Belgique.", "Vous la recevez en {days} jours ouvrables, avec numéro de suivi."],
    faq: [
      { q: "La livraison est-elle vraiment gratuite ?", a: "Oui. Le prix comprend la livraison en Belgique et toutes les taxes. Aucun frais ne s'ajoute." },
      { q: "Quand arrive ma commande ?", a: "En {days} jours ouvrables après l'envoi depuis notre entrepôt en Belgique. Vous recevez le numéro de suivi par e-mail." },
      { q: "Où livrez-vous ?", a: "Cette offre est livrée partout en Belgique." },
      { q: "Comment payer ?", a: "Par carte, Bancontact, PayPal, Apple Pay, Google Pay ou virement bancaire, sur la page sécurisée de Stripe. Nous ne conservons pas les données de votre carte." },
      ...GF.faq.slice(4),
    ],
    productName: "Cheda · 6 vins du Douro",
    trust: ["🍷 Cheda : 3 rouges, 2 blancs, 1 rosé · Douro DOC", "🚚 Livraison gratuite en Belgique avec suivi · {days} jours ouvrables", "🔒 Paiement sécurisé avec Stripe · nous ne conservons pas les données de carte", "↩️ Bouteille cassée ? Remplacée gratuitement · 14 jours de rétractation", "💬 Des questions ? WhatsApp +351 910 348 577"],
    recovery: {
      titleFirst: "Vos 6 vins Cheda vous attendent",
      subjectFirst: "Votre carton de vins Cheda vous attend",
      subjectFinal: "Dernier rappel : votre commande Cheda n'est pas terminée",
      textFirst: "Nous avons remarqué que votre commande n'est pas terminée. Nous avons gardé votre choix :",
      textFinal: "Un dernier rappel : votre commande n'est pas encore terminée.",
      help: "Livraison gratuite en Belgique, toutes taxes incluses. Des questions ? Répondez à cet e-mail ou écrivez-nous sur WhatsApp : {whatsapp}.",
      smsNamed: "Wine Portugal : Bonjour {name}, votre commande Cheda ({boxes}) n'est pas terminée. Continuez ici : {link} Ne plus recevoir de messages : {stop}",
      smsAnon: "Wine Portugal : votre commande Cheda ({boxes}) n'est pas terminée. Continuez ici : {link} Ne plus recevoir de messages : {stop}",
    },
  },
  nl: {
    ...GN,
    images: CHEDA_IMG,
    noCountdown: true,
    metaTitle: "Cheda · 6 wijnen uit Portugal voor € 45 · gratis levering in België",
    metaDescription: "Cheda, Douro DOC: 3 rode, 2 witte en 1 rosé, rechtstreeks van de producent. € 45 per doos van 6, € 75 voor 2, € 99 voor 3. Alle taksen inbegrepen, gratis levering in België.",
    topBar: "🍷 CHEDA · WIJNEN UIT PORTUGAL · GRATIS LEVERING IN BELGIË · ALLE TAKSEN INBEGREPEN 🍷",
    h1a: "CHEDA",
    h1b: "· WIJNEN UIT PORTUGAL",
    headline: "1 doos · 6 flessen – {price}",
    headlineNote: "Alle taksen inbegrepen · gratis levering in België",
    sub: "6 Cheda-wijnen uit de Douro, van de producent naar je deur",
    mix: ["3 rode", "2 witte", "1 rosé"],
    closedTitle: "Deze aanbieding is niet meer beschikbaar",
    closedText: "Stuur ons een WhatsApp als je wilt weten wanneer ze terugkomt.",
    bundles: {
      bfb1: { title: "1 doos", bottles: "6 flessen" },
      bfb2: { title: "2 dozen", bottles: "12 flessen", badge: "Meest gekozen" },
      bfb3: { title: "3 dozen", bottles: "18 flessen", badge: "Laagste prijs per fles" },
    },
    cta: "Bestellen · {price}",
    ctaSticky: "Bestellen · {price}",
    checks: ["Alle taksen inbegrepen", "Gratis levering in België", "Levering binnen {days} werkdagen", "Veilig betalen: kaart, Bancontact, PayPal, overschrijving"],
    freeShip: { big: "Gratis levering", small: "In België, binnen {days} werkdagen" },
    wines: [
      { type: "Rood", count: "× 3", name: "Cheda Tinto · Douro DOC", text: "Touriga Franca, Tinta Roriz en Touriga Nacional, de klassieke druiven van de Douro. Rood fruit, rond en evenwichtig. Bij gebraad, pasta en belegen kaas. Schenken op 16 tot 18 °C.", img: "/lp/bf/cheda-red.webp" },
      { type: "Wit", count: "× 2", name: "Cheda Branco · Douro DOC", text: "Fris en fruitig, met tonen van citrus, meloen en ananas. Als aperitief of bij vis, zeevruchten en salades. Schenken op 8 tot 10 °C.", img: "/lp/bf/cheda-white.webp" },
      { type: "Rosé", count: "× 1", name: "Cheda Rosé · Douro DOC", text: "Touriga Nacional en Touriga Franca van de hogere, koelere wijngaarden van de Douro. Fris, met rood fruit. Bij sushi, pizza en salades. Schenken op 10 °C.", img: "/lp/bf/cheda-rose.webp" },
    ],
    story: [GN.story[0], GN.story[1], GN.story[2], { img: "/lp/bf/cheda-cut.webp", h: "Naar jou", p: "Je doos wordt ingepakt in ons magazijn in België en komt binnen {days} werkdagen aan, met track & trace." }],
    evening: [
      { when: "Als aperitief", wine: "Rosé", img: "/lp/bf/cheda-rose.webp", p: "De Cheda Rosé, goed gekoeld, bij olijven, kaas en hapjes." },
      { when: "Als voorgerecht", wine: "Wit", img: "/lp/bf/cheda-white.webp", p: "De Cheda Branco bij zeevruchten, vis of salade." },
      { when: "Als hoofdgerecht", wine: "Rood", img: "/lp/bf/cheda-red.webp", p: "De Cheda Tinto bij gebraad, stoofschotels en belegen kaas." },
    ],
    why: [
      { h: "Rechtstreeks van de producent", p: "Geen groothandel, geen winkel ertussen. Cheda komt van Lavradores de Feitoria, wijnboeren uit de Douro, rechtstreeks bij jou thuis." },
      { h: "Douro DOC", p: "Wijnen met beschermde oorsprong uit de Douro-vallei, het oudste afgebakende wijngebied ter wereld." },
      { h: "Uit ons magazijn in België", p: "De dozen staan al in België: snelle, gratis levering, zonder extra douanekosten of taksen." },
    ],
    how: ["Je kiest 1, 2 of 3 dozen en betaalt veilig.", "Wij pakken je bestelling in ons magazijn in België.", "Je ontvangt ze binnen {days} werkdagen, met track & trace."],
    faq: [
      { q: "Is de verzending echt gratis?", a: "Ja. De prijs is inclusief levering in België en alle taksen. Er komen geen extra kosten bij." },
      { q: "Wanneer komt mijn bestelling aan?", a: "Binnen {days} werkdagen na verzending uit ons magazijn in België. Je ontvangt de track & trace-code per e-mail." },
      { q: "Waar leveren jullie?", a: "Deze aanbieding leveren we overal in België." },
      { q: "Hoe kan ik betalen?", a: "Met kaart, Bancontact, PayPal, Apple Pay, Google Pay of overschrijving, op de beveiligde pagina van Stripe. Wij bewaren je kaartgegevens niet." },
      ...GN.faq.slice(4),
    ],
    productName: "Cheda · 6 Douro-wijnen",
    trust: ["🍷 Cheda: 3 rode, 2 witte, 1 rosé · Douro DOC", "🚚 Gratis levering in België met track & trace · {days} werkdagen", "🔒 Veilig betalen via Stripe · wij bewaren geen kaartgegevens", "↩️ Fles gebroken? Gratis vervangen · 14 dagen herroepingsrecht", "💬 Vragen? WhatsApp +351 910 348 577"],
    recovery: {
      titleFirst: "Je 6 Cheda-wijnen wachten op je",
      subjectFirst: "Je doos Cheda-wijnen wacht op je",
      subjectFinal: "Laatste herinnering: je Cheda-bestelling is nog niet afgerond",
      textFirst: "We zagen dat je bestelling nog niet is afgerond. We hebben je keuze bewaard:",
      textFinal: "Een laatste herinnering: je bestelling is nog niet afgerond.",
      help: "Gratis levering in België, alle taksen inbegrepen. Vragen? Beantwoord deze e-mail of stuur ons een WhatsApp: {whatsapp}.",
      smsNamed: "Wine Portugal: Hallo {name}, je Cheda-bestelling ({boxes}) is nog niet afgerond. Ga hier verder: {link} Geen berichten meer: {stop}",
      smsAnon: "Wine Portugal: je Cheda-bestelling ({boxes}) is nog niet afgerond. Ga hier verder: {link} Geen berichten meer: {stop}",
    },
  },
};

/** Galhofa mix, Netherlands and Belgium (Amir and David, 02/12/2026): the Belgian warehouse stock at the Cheda prices,
 *  45 € / 75 € / 102 € (3 boxes at 102 €, not 99 €: the Dutch Alcohol Act caps discounts, multi-box deals included, at
 *  25 %). Same page as the Belgian Cheda one, not a Black Friday page: no countdown, no deadline, no price comparison
 *  on the Dutch page. Delivered to the Netherlands (and Belgium in French). */
const GALHOFA_IMG = { hero: "/lp/bf/bottles.webp", heroW: 1200, heroH: 712, cut: "/lp/bf/bottles-cut.webp", who: "/lp/bf/who-warehouse.webp" };
const CN = BF_OFFER_COPY.chedabe.nl!;
const CF = BF_OFFER_COPY.chedabe.fr!;
const GALHOFA_WINES_NL = BF_OFFER_COPY.galhofa.nl!.wines;
const GALHOFA_WINES_FR = BF_OFFER_COPY.galhofa.fr!.wines;
BF_OFFER_COPY.galhofa = {
  nl: {
    ...CN,
    images: GALHOFA_IMG,
    metaTitle: "Galhofa · 6 wijnen uit de Douro voor € 45 · gratis verzending",
    metaDescription: "Galhofa, Douro DOC: 3 rode, 2 witte en 1 rosé, rechtstreeks van de producent. € 45 per doos van 6, € 75 voor 2, € 102 voor 3. Inclusief btw en gratis verzending in Nederland.",
    topBar: "🍷 GALHOFA · WIJNEN UIT DE DOURO · GRATIS VERZENDING · INCLUSIEF BTW 🍷",
    h1a: "GALHOFA",
    h1b: "· WIJNEN UIT DE DOURO",
    headline: "1 doos · 6 flessen – {price}",
    headlineNote: "Inclusief btw en gratis verzending",
    sub: "6 Galhofa-wijnen uit de Douro, van de producent naar je deur",
    bundles: {
      bfg1: { title: "1 doos", bottles: "6 flessen" },
      bfg2: { title: "2 dozen", bottles: "12 flessen", badge: "Meest gekozen" },
      bfg3: { title: "3 dozen", bottles: "18 flessen", badge: "Laagste prijs per fles" },
    },
    checks: ["Inclusief btw", "Gratis verzending in Nederland", "Verwachte levering binnen {days} werkdagen na verzending", "Veilig betalen: kaart, PayPal, Klarna, overschrijving"],
    freeShip: { big: "Gratis verzending", small: "Verwacht binnen {days} werkdagen na verzending" },
    wines: GALHOFA_WINES_NL,
    story: [CN.story[0], CN.story[1], CN.story[2], { img: "/lp/bf/bottles-cut.webp", h: "Naar jou", p: "Je doos wordt ingepakt in ons magazijn in België en komt naar verwachting binnen {days} werkdagen na verzending aan, met track & trace." }],
    evening: [
      { when: "Als aperitief", wine: "Rosé", img: "/lp/bf/rose.webp", p: "De Galhofa Rosé, goed gekoeld, bij olijven, kaas en hapjes." },
      { when: "Als voorgerecht", wine: "Wit", img: "/lp/bf/white.webp", p: "De Galhofa Branco bij zeevruchten, vis of salade." },
      { when: "Als hoofdgerecht", wine: "Rood", img: "/lp/bf/red.webp", p: "De Galhofa Tinto bij gebraad, stoofschotels en belegen kaas." },
    ],
    why: [
      { h: "Rechtstreeks van de producent", p: "Geen groothandel, geen winkel ertussen. Galhofa komt van Vinilourenço, een wijnhuis in de Douro Superior, rechtstreeks bij jou thuis." },
      { h: "Douro DOC", p: "Wijnen met beschermde oorsprong uit de Douro-vallei, het oudste afgebakende wijngebied ter wereld." },
      { h: "Uit ons magazijn in België", p: "De dozen staan al in België: snelle, gratis verzending naar Nederland, zonder extra kosten." },
    ],
    how: ["Je kiest 1, 2 of 3 dozen en betaalt veilig.", "Wij pakken je bestelling in ons magazijn in België.", "Je ontvangt ze naar verwachting binnen {days} werkdagen na verzending, met track & trace."],
    faq: [
      { q: "Is de verzending echt gratis?", a: "Ja. De prijs is inclusief verzending in Nederland en btw. Er komen geen extra kosten bij." },
      { q: "Wanneer komt mijn bestelling aan?", a: "Naar verwachting binnen {days} werkdagen na verzending uit ons magazijn in België. Je ontvangt de track & trace-code per e-mail." },
      { q: "Waar leveren jullie?", a: "Deze doos leveren we in Nederland (en in België)." },
      { q: "Hoe kan ik betalen?", a: "Met kaart, PayPal, Klarna, Apple Pay, Google Pay of overschrijving, op de beveiligde pagina van Stripe. Wij bewaren je kaartgegevens niet." },
      ...CN.faq.slice(4),
    ],
    productName: "Galhofa · 6 Douro-wijnen",
    trust: ["🍷 Galhofa: 3 rode, 2 witte, 1 rosé · Douro DOC", "🚚 Gratis verzending met track & trace · verwacht binnen {days} werkdagen na verzending", "🔒 Veilig betalen via Stripe · wij bewaren geen kaartgegevens", "↩️ Fles gebroken? Gratis vervangen · 14 dagen bedenktijd", "💬 Vragen? WhatsApp +351 910 348 577"],
    recovery: {
      ...CN.recovery,
      titleFirst: "Je 6 Galhofa-wijnen wachten op je",
      subjectFirst: "Je doos Galhofa-wijnen wacht op je",
      subjectFinal: "Laatste herinnering: je Galhofa-bestelling is nog niet afgerond",
      help: "Gratis verzending, inclusief btw. Vragen? Beantwoord deze e-mail of stuur ons een WhatsApp: {whatsapp}.",
      smsNamed: "Wine Portugal: Hallo {name}, je Galhofa-bestelling ({boxes}) is nog niet afgerond. Ga hier verder: {link} Geen berichten meer: {stop}",
      smsAnon: "Wine Portugal: je Galhofa-bestelling ({boxes}) is nog niet afgerond. Ga hier verder: {link} Geen berichten meer: {stop}",
    },
  },
  fr: {
    ...CF,
    images: GALHOFA_IMG,
    metaTitle: "Galhofa · 6 vins du Douro pour 45 € · livraison gratuite",
    metaDescription: "Galhofa, Douro DOC : 3 rouges, 2 blancs et 1 rosé, directement du producteur. 45 € le carton de 6, 75 € les 2, 102 € les 3. Toutes taxes incluses, livraison gratuite.",
    topBar: "🍷 GALHOFA · VINS DU DOURO · LIVRAISON GRATUITE · TOUTES TAXES INCLUSES 🍷",
    h1a: "GALHOFA",
    h1b: "· VINS DU DOURO",
    sub: "6 vins Galhofa du Douro, du producteur à votre porte",
    bundles: {
      bfg1: { title: "1 carton", bottles: "6 bouteilles" },
      bfg2: { title: "2 cartons", bottles: "12 bouteilles", badge: "Le plus choisi" },
      bfg3: { title: "3 cartons", bottles: "18 bouteilles", badge: "Meilleur prix" },
    },
    wines: GALHOFA_WINES_FR,
    story: [CF.story[0], CF.story[1], CF.story[2], { img: "/lp/bf/bottles-cut.webp", h: "Chez vous", p: "Votre carton est préparé dans notre entrepôt en Belgique et arrive en {days} jours ouvrables, avec suivi." }],
    evening: [
      { when: "À l'apéritif", wine: "Rosé", img: "/lp/bf/rose.webp", p: "Le Galhofa Rosé, bien frais, avec olives, fromage et amuse-bouches." },
      { when: "En entrée", wine: "Blanc", img: "/lp/bf/white.webp", p: "Le Galhofa Branco avec fruits de mer, poisson ou salade." },
      { when: "En plat", wine: "Rouge", img: "/lp/bf/red.webp", p: "Le Galhofa Tinto avec rôtis, plats mijotés et fromages affinés." },
    ],
    why: [
      { h: "Du producteur à votre porte", p: "Ni grossiste ni magasin entre les deux. Galhofa vient de Vinilourenço, un domaine du Douro Superior, et arrive directement chez vous." },
      CF.why[1],
      CF.why[2],
    ],
    productName: "Galhofa · 6 vins du Douro",
    trust: ["🍷 Galhofa : 3 rouges, 2 blancs, 1 rosé · Douro DOC", ...CF.trust.slice(1)],
    recovery: { ...CF.recovery, titleFirst: "Vos 6 vins Galhofa vous attendent", subjectFirst: "Votre carton de vins Galhofa vous attend", subjectFinal: "Dernier rappel : votre commande Galhofa n'est pas terminée", smsNamed: "Wine Portugal : Bonjour {name}, votre commande Galhofa ({boxes}) n'est pas terminée. Continuez ici : {link} Ne plus recevoir de messages : {stop}", smsAnon: "Wine Portugal : votre commande Galhofa ({boxes}) n'est pas terminée. Continuez ici : {link} Ne plus recevoir de messages : {stop}" },
  },
};

/** Galhofa Christmas gift box, Netherlands and Belgium (owner, 09/12/2026): sold in pairs, 2 / 4 / 6 gift boxes at
 *  59 / 105 / 145 €, VAT and delivery included, from the Belgian warehouse. A Christmas gift page, not a sale: no
 *  countdown, no deadline, no reference price, no saving or discount wording (Dutch Alcohol Act; owner's rule).
 *  The offer is switched off (BF_OFFERS.galhofagift.hidden) until the missing facts are in.
 *  TODO(contents): what is inside one gift box (bottles, wines, years) is not known yet. Until it is, the copy names
 *  no bottle count and no wine, shows no per-bottle price (perBottle "") and has a single neutral card in "wines". */
// TODO(photo): placeholder only. These are the Galhofa mix photos (bottles, not the gift box); replace with real
// photos of the gift box before switching the offer on.
const GALHOFA_GIFT_IMG = { ...GALHOFA_IMG };
const GGN = BF_OFFER_COPY.galhofa.nl!;
const GGF = BF_OFFER_COPY.galhofa.fr!;
BF_OFFER_COPY.galhofagift = {
  nl: {
    ...GGN,
    images: GALHOFA_GIFT_IMG,
    noCountdown: true,
    metaTitle: "Galhofa kerstgeschenkdoos · Douro-wijn als kerstcadeau · gratis verzending",
    metaDescription: "Galhofa-kerstgeschenkdozen, Douro DOC, rechtstreeks van de producent. Per 2 verkocht: 2 dozen € 59, 4 dozen € 105, 6 dozen € 145. Inclusief btw en verzending vanuit België.",
    topBar: "🎁 GALHOFA · KERSTGESCHENK UIT DE DOURO · GRATIS VERZENDING · INCLUSIEF BTW 🎁",
    kicker: "Wine-Portugal.com · Kerst",
    h1a: "GALHOFA",
    h1b: "· KERSTGESCHENKDOOS",
    headline: undefined, // no single box: the page opens with the name, the gift boxes are chosen below
    headlineNote: undefined,
    sub: "Een kerstcadeau met Douro-wijn van Galhofa, rechtstreeks van de producent. Per 2 geschenkdozen verkocht en verzonden vanuit België.",
    mix: ["Kerstgeschenkdoos", "Douro DOC", "Per 2 verkocht"], // TODO(contents): the wines of a box once known
    usual: "",
    perBox: "{per} per geschenkdoos",
    perBottle: "", // TODO(contents): no price per bottle until the bottles per box are known
    youSave: "",
    vsOne: "",
    bundles: {
      // TODO(contents): "bottles" is the line under the title (e.g. "4 flessen"); empty until a box's contents are known.
      bfh2: { title: "2 geschenkdozen", bottles: "" },
      bfh4: { title: "4 geschenkdozen", bottles: "" },
      bfh6: { title: "6 geschenkdozen", bottles: "" },
    },
    cta: "Bestellen · {price}",
    ctaSticky: "Bestellen · {price}",
    checks: ["Inclusief btw", "Gratis verzending in Nederland en België", "Verwachte levering binnen {days} werkdagen na verzending", GGN.checks[3]],
    winesTitle: "Galhofa uit de Douro",
    // TODO(contents): one card per wine of the box (type, name, year, count, photo) once known.
    wines: [
      {
        type: "Douro DOC",
        name: "Galhofa",
        count: "",
        text: "Galhofa komt van Vinilourenço, een wijnhuis in de Douro Superior, in het noordoosten van Portugal: wijn met beschermde oorsprong, rechtstreeks van de producent, in een geschenkdoos voor de feestdagen.",
        img: GALHOFA_GIFT_IMG.hero, // TODO(photo)
        photo: true,
      },
    ],
    eveningTitle: "Een cadeau voor de feestdagen",
    evening: [
      { when: "Onder de kerstboom", wine: "Douro-wijn als cadeau", icon: "🎄", p: "Een geschenkdoos met wijn uit de Douro, om samen van te genieten tijdens de feestdagen." },
      { when: "Voor familie en vrienden", wine: "Per 2 geschenkdozen", icon: "🎁", p: "Je bestelt 2, 4 of 6 geschenkdozen: om weg te geven, of één om te geven en één om zelf te houden." },
      { when: "Voor collega's en klanten", wine: "Tot 6 geschenkdozen", icon: "🤝", p: "Bestel tot 6 geschenkdozen in één keer, geleverd op één adres in Nederland of België." },
    ],
    story: [
      GGN.story[0],
      GGN.story[1],
      { img: "/lp/bf/story-harvest2.webp", h: "In de kelder", p: "Vinilourenço maakt de Galhofa-wijnen in de Douro Superior, met traditionele Douro-druiven." },
      { img: GALHOFA_GIFT_IMG.cut, h: "Naar jou", p: "Je geschenkdozen worden ingepakt in ons magazijn in België en komen naar verwachting binnen {days} werkdagen na verzending aan, met track & trace." },
    ],
    whyTitle: "Waarom dit kerstcadeau",
    why: [
      GGN.why[0],
      GGN.why[1],
      { h: "Uit ons magazijn in België", p: "De geschenkdozen staan al in België: gratis verzending naar Nederland en België, zonder extra kosten." },
    ],
    how: ["Je kiest 2, 4 of 6 geschenkdozen en betaalt veilig.", "Wij pakken je bestelling in ons magazijn in België.", "Je ontvangt ze naar verwachting binnen {days} werkdagen na verzending, met track & trace."],
    faq: [
      // TODO(contents): add "Wat zit er in een geschenkdoos?" once the contents are known.
      { q: "Kan ik één geschenkdoos bestellen?", a: "Nee, de geschenkdozen worden per 2 verkocht: 2 dozen € 59, 4 dozen € 105 of 6 dozen € 145, inclusief btw en verzending." },
      { q: "Is de verzending echt gratis?", a: "Ja. De prijs is inclusief verzending in Nederland en België en btw. Er komen geen extra kosten bij." },
      GGN.faq[1],
      { q: "Waar leveren jullie?", a: "We leveren de geschenkdozen in Nederland en België, vanuit ons magazijn in België." },
      ...GGN.faq.slice(3),
    ],
    productName: "Galhofa · Kerstgeschenkdoos",
    trust: ["🎁 Galhofa-kerstgeschenkdoos · Douro DOC", "🚚 Gratis verzending in Nederland en België met track & trace · verwacht binnen {days} werkdagen na verzending", ...GGN.trust.slice(2)],
    recovery: {
      ...GGN.recovery,
      titleFirst: "Je Galhofa-geschenkdozen wachten op je",
      subjectFirst: "Je Galhofa-kerstgeschenk wacht op je",
      subjectFinal: "Laatste herinnering: je Galhofa-bestelling is nog niet afgerond",
      help: "Gratis verzending, inclusief btw. Vragen? Beantwoord deze e-mail of stuur ons een WhatsApp: {whatsapp}.",
    },
  },
  fr: {
    ...GGF,
    images: GALHOFA_GIFT_IMG,
    noCountdown: true,
    metaTitle: "Coffret cadeau de Noël Galhofa · vin du Douro à offrir · livraison gratuite",
    metaDescription: "Coffrets cadeaux de Noël Galhofa, Douro DOC, directement du producteur. Vendus par 2 : 2 coffrets 59 €, 4 coffrets 105 €, 6 coffrets 145 €. TVA et livraison depuis la Belgique comprises.",
    topBar: "🎁 GALHOFA · CADEAU DE NOËL DU DOURO · LIVRAISON GRATUITE · TVA COMPRISE 🎁",
    kicker: "Wine-Portugal.com · Noël",
    h1a: "GALHOFA",
    h1b: "· COFFRET CADEAU DE NOËL",
    headline: undefined, // no single box: the page opens with the name, the gift boxes are chosen below
    headlineNote: undefined,
    sub: "Un cadeau de Noël avec du vin du Douro de Galhofa, directement du producteur. Vendu par 2 coffrets, expédié depuis la Belgique.",
    mix: ["Coffret cadeau de Noël", "Douro DOC", "Vendu par 2"], // TODO(contents): the wines of a box once known
    usual: "",
    perBox: "{per} le coffret",
    perBottle: "", // TODO(contents): no price per bottle until the bottles per box are known
    youSave: "",
    vsOne: "",
    bundles: {
      // TODO(contents): "bottles" is the line under the title (e.g. "4 bouteilles"); empty until a box's contents are known.
      bfh2: { title: "2 coffrets", bottles: "" },
      bfh4: { title: "4 coffrets", bottles: "" },
      bfh6: { title: "6 coffrets", bottles: "" },
    },
    cta: "Commander · {price}",
    ctaSticky: "Commander · {price}",
    checks: ["Toutes taxes incluses", "Livraison gratuite en Belgique et aux Pays-Bas", "Livraison en {days} jours ouvrables", GGF.checks[3]],
    freeShip: { big: "Livraison gratuite", small: "En Belgique et aux Pays-Bas, en {days} jours ouvrables" },
    winesTitle: "Galhofa, du Douro",
    // TODO(contents): one card per wine of the box (type, name, year, count, photo) once known.
    wines: [
      {
        type: "Douro DOC",
        name: "Galhofa",
        count: "",
        text: "Galhofa vient de Vinilourenço, un domaine du Douro Superior, au nord-est du Portugal : un vin d'appellation d'origine, directement du producteur, en coffret pour les fêtes.",
        img: GALHOFA_GIFT_IMG.hero, // TODO(photo)
        photo: true,
      },
    ],
    eveningTitle: "Un cadeau pour les fêtes",
    evening: [
      { when: "Sous le sapin", wine: "Du vin du Douro à offrir", icon: "🎄", p: "Un coffret de vin du Douro, à partager pendant les fêtes." },
      { when: "Pour la famille et les amis", wine: "Par 2 coffrets", icon: "🎁", p: "Vous commandez 2, 4 ou 6 coffrets : à offrir, ou un à offrir et un à garder." },
      { when: "Pour les collègues et les clients", wine: "Jusqu'à 6 coffrets", icon: "🤝", p: "Commandez jusqu'à 6 coffrets en une fois, livrés à une adresse en Belgique ou aux Pays-Bas." },
    ],
    story: [
      GGF.story[0],
      GGF.story[1],
      { img: "/lp/bf/story-harvest2.webp", h: "Au chai", p: "Vinilourenço élabore les vins Galhofa dans le Douro Superior, avec des cépages traditionnels du Douro." },
      { img: GALHOFA_GIFT_IMG.cut, h: "Chez vous", p: "Vos coffrets sont préparés dans notre entrepôt en Belgique et arrivent en {days} jours ouvrables, avec suivi." },
    ],
    whyTitle: "Pourquoi ce cadeau",
    why: [
      GGF.why[0],
      GGF.why[1],
      { h: "Depuis notre entrepôt en Belgique", p: "Les coffrets sont déjà en Belgique : livraison gratuite en Belgique et aux Pays-Bas, sans frais en plus." },
    ],
    how: ["Vous choisissez 2, 4 ou 6 coffrets et payez en toute sécurité.", "Nous préparons votre commande dans notre entrepôt en Belgique.", "Vous la recevez en {days} jours ouvrables, avec numéro de suivi."],
    faq: [
      // TODO(contents): add "Que contient un coffret ?" once the contents are known.
      { q: "Puis-je commander un seul coffret ?", a: "Non, les coffrets sont vendus par 2 : 2 coffrets 59 €, 4 coffrets 105 € ou 6 coffrets 145 €, TVA et livraison comprises." },
      { q: "La livraison est-elle vraiment gratuite ?", a: "Oui. Le prix comprend la livraison en Belgique et aux Pays-Bas et toutes les taxes. Aucun frais ne s'ajoute." },
      GGF.faq[1],
      { q: "Où livrez-vous ?", a: "Nous livrons les coffrets en Belgique et aux Pays-Bas, depuis notre entrepôt en Belgique." },
      ...GGF.faq.slice(3),
    ],
    productName: "Galhofa · Coffret cadeau de Noël",
    trust: ["🎁 Coffret cadeau de Noël Galhofa · Douro DOC", "🚚 Livraison gratuite en Belgique et aux Pays-Bas avec suivi · {days} jours ouvrables", ...GGF.trust.slice(2)],
    recovery: {
      ...GGF.recovery,
      titleFirst: "Vos coffrets Galhofa vous attendent",
      subjectFirst: "Votre cadeau de Noël Galhofa vous attend",
      subjectFinal: "Dernier rappel : votre commande Galhofa n'est pas terminée",
      help: "Livraison gratuite, toutes taxes incluses. Des questions ? Répondez à cet e-mail ou écrivez-nous sur WhatsApp : {whatsapp}.",
    },
  },
};

/** Poço do Canto in Spain (David, 03/12/2026): the same box and prices (55 / 95 / 125 €, "precio habitual" 90 € a box),
 *  no longer a Black Friday page: no countdown, no deadline, the product and price as the headline, as the Belgian Cheda
 *  and Dutch Galhofa pages. */
const POCO_ES = BF_OFFER_COPY.poco.es!;
BF_OFFER_COPY.poco.es = {
  ...POCO_ES,
  noCountdown: true,
  metaTitle: "Poço do Canto Palhete 2019 · 6 botellas por 55 € con envío gratis",
  metaDescription: "Caja de 6 botellas de Poço do Canto Palhete 2019, vino tinto del Douro, directo del productor. 55 € la caja, 95 € las 2, 125 € las 3. IVA incluido y envío gratis.",
  topBar: "🍷 POÇO DO CANTO · VINO DEL DOURO · ENVÍO GRATIS · IVA INCLUIDO 🍷",
  h1a: "POÇO DO CANTO",
  h1b: "· VINO DEL DOURO",
  headline: "1 caja · 6 botellas – {price}",
  headlineNote: "IVA incluido y envío gratis",
  sub: "6 botellas de Poço do Canto Palhete 2019, del productor a tu puerta",
  mix: ["6 botellas", "Cosecha 2019", "Tinto del Douro"],
  closedTitle: "Esta oferta ya no está disponible",
  closedText: "Escríbenos por WhatsApp si quieres saber cuándo vuelve.",
  cta: "Pedir ahora · {price}",
  ctaSticky: "Pedir · {price}",
  checks: ["IVA incluido", "Envío gratis", "Entrega en {days} días laborables", "Pago seguro: tarjeta, PayPal, Apple Pay, Google Pay, Klarna"],
  why: [
    POCO_ES.why[0],
    POCO_ES.why[1],
    { h: "Directo de nuestro almacén", p: "Sin intermediarios: preparamos tu pedido nosotros mismos y lo enviamos gratis, con seguimiento." },
  ],
  faq: POCO_ES.faq.map((f) =>
    f.q === "¿Cuándo llega?"
      ? { ...f, a: "En {days} días laborables desde la confirmación del pago. Recibirás el número de seguimiento por e-mail." }
      : f.q === "¿Cómo puedo pagar?"
        ? { ...f, a: "Con tarjeta (Visa, Mastercard), PayPal, Apple Pay, Google Pay o Klarna, en la página segura de Stripe. No guardamos los datos de tu tarjeta." }
        : f,
  ),
  productName: "Poço do Canto Palhete 2019 · 6 botellas",
  trust: ["🍷 6 botellas de Poço do Canto Palhete 2019 · Douro", "🚚 Envío gratis con seguimiento · {days} días laborables", ...POCO_ES.trust.slice(2)],
  recovery: {
    ...POCO_ES.recovery,
    subjectFirst: "Tu caja de Poço do Canto te espera",
    subjectFinal: "Último aviso: tu pedido de Poço do Canto no está terminado",
    textFirst: "Hemos visto que tu pedido no se ha completado. Hemos guardado tu selección:",
    textFinal: "Un último aviso: tu pedido todavía no se ha completado.",
    help: "Envío gratis e IVA incluido. ¿Alguna duda? Responde a este correo o escríbenos por WhatsApp: {whatsapp}.",
    smsNamed: "Wine Portugal: Hola, {name}, tu pedido de Poço do Canto ({boxes}) no se ha completado. Continúa aquí: {link} No recibir más mensajes: {stop}",
    smsAnon: "Wine Portugal: tu pedido de Poço do Canto ({boxes}) no se ha completado. Continúa aquí: {link} No recibir más mensajes: {stop}",
  },
};

/** Poço do Canto for Germany, the Netherlands and Belgium (David and Amir, 09/12/2026): the Belgian warehouse stock,
 *  same prices (55 / 95 / 125 € since 10/12/2026, were 60 / 99 / 135 €), no longer a Black Friday page: no countdown, no deadline, no reference price (see the
 *  offer page), the product and price as the headline, as the Belgian Cheda and Spanish Poço do Canto pages. */
const POCO_DE = BF_OFFER_COPY.pocoeu.de!;
const POCO_NL = BF_OFFER_COPY.pocoeu.nl!;
const POCO_FR = BF_OFFER_COPY.pocoeu.fr!;
BF_OFFER_COPY.pocoeu = {
  de: {
    ...POCO_DE,
    noCountdown: true,
    metaTitle: "Poço do Canto Palhete 2019 · 6 Flaschen für 55 € mit Gratisversand",
    metaDescription: "Box mit 6 Flaschen Poço do Canto Palhete 2019, Rotwein aus dem Douro, direkt vom Erzeuger. 55 € pro Box, 95 € für 2, 125 € für 3. Inkl. MwSt. und Versand.",
    topBar: "🍷 POÇO DO CANTO · ROTWEIN AUS DEM DOURO · GRATISVERSAND · INKL. MWST. 🍷",
    h1a: "POÇO DO CANTO",
    h1b: "· ROTWEIN AUS DEM DOURO",
    headline: "1 Box · 6 Flaschen – {price}",
    headlineNote: "Inkl. MwSt. und Gratisversand",
    mix: ["6 Flaschen", "Jahrgang 2019", "Rotwein aus dem Douro"],
    closedTitle: "Dieses Angebot ist nicht mehr verfügbar",
    closedText: "Schreiben Sie uns per WhatsApp, wenn Sie wissen möchten, wann es wiederkommt.",
    why: [
      POCO_DE.why[0],
      POCO_DE.why[1],
      { h: "Aus unserem Lager in Belgien", p: "Die Boxen sind schon in Europa: schneller Gratisversand mit Sendungsverfolgung, ohne Zoll und ohne weitere Kosten." },
    ],
    faq: [
      { q: "Ist der Versand wirklich gratis?", a: "Ja. Der Preis enthält den Versand und die Mehrwertsteuer. Es kommen keine weiteren Kosten hinzu." },
      { q: "Wann kommt meine Bestellung an?", a: "Voraussichtlich in {days} Werktagen nach dem Versand aus unserem Lager in Belgien. Die Sendungsnummer erhalten Sie per E-Mail." },
      { q: "Wohin liefern Sie?", a: "Diese Box liefern wir nach Deutschland, in die Niederlande und nach Belgien." },
      ...POCO_DE.faq.slice(3),
    ],
    productName: "Poço do Canto Palhete 2019 · 6 Flaschen",
    trust: ["🍷 6 Flaschen Poço do Canto Palhete 2019 · Douro", "🚚 Gratisversand mit Sendungsverfolgung · ca. {days} Werktage nach Versand", ...POCO_DE.trust.slice(2)],
    recovery: {
      ...POCO_DE.recovery,
      subjectFirst: "Ihre Box Poço do Canto wartet auf Sie",
      subjectFinal: "Letzte Erinnerung: Ihre Bestellung ist noch nicht abgeschlossen",
      textFirst: "Wir haben gesehen, dass Ihre Bestellung noch nicht abgeschlossen ist. Wir haben Ihre Auswahl gespeichert:",
      textFinal: "Eine letzte Erinnerung: Ihre Bestellung ist noch nicht abgeschlossen.",
      help: "Gratisversand, inkl. MwSt. Fragen? Antworten Sie auf diese E-Mail oder schreiben Sie uns per WhatsApp: {whatsapp}.",
      smsNamed: "Wine Portugal: Hallo {name}, Ihre Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Keine Nachrichten mehr: {stop}",
      smsAnon: "Wine Portugal: Ihre Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Keine Nachrichten mehr: {stop}",
    },
  },
  nl: {
    ...POCO_NL,
    noCountdown: true,
    metaTitle: "Poço do Canto Palhete 2019 · 6 flessen voor € 55 met gratis verzending",
    metaDescription: "Doos met 6 flessen Poço do Canto Palhete 2019, rode wijn uit de Douro, rechtstreeks van de producent. € 55 per doos, € 95 voor 2, € 125 voor 3. Inclusief btw en verzending.",
    topBar: "🍷 POÇO DO CANTO · RODE WIJN UIT DE DOURO · GRATIS VERZENDING · INCLUSIEF BTW 🍷",
    h1a: "POÇO DO CANTO",
    h1b: "· RODE WIJN UIT DE DOURO",
    headline: "1 doos · 6 flessen – {price}",
    headlineNote: "Inclusief btw en gratis verzending",
    mix: ["6 flessen", "Oogst 2019", "Rode wijn uit de Douro"],
    closedTitle: "Deze aanbieding is niet meer beschikbaar",
    closedText: "Stuur ons een WhatsApp als je wilt weten wanneer ze terugkomt.",
    cta: "Bestellen · {price}",
    ctaSticky: "Bestellen · {price}",
    why: [
      POCO_NL.why[0],
      POCO_NL.why[1],
      { h: "Uit ons magazijn in België", p: "De dozen staan al in België: snelle, gratis verzending met track & trace, zonder extra kosten." },
    ],
    faq: [
      POCO_NL.faq[0],
      { q: "Wanneer komt mijn bestelling aan?", a: "Naar verwachting binnen {days} werkdagen na verzending uit ons magazijn in België. Je ontvangt het track & trace-nummer per e-mail." },
      { q: "Waar leveren jullie?", a: "Deze doos leveren we in Nederland, België en Duitsland." },
      ...POCO_NL.faq.slice(3),
    ],
    productName: "Poço do Canto Palhete 2019 · 6 flessen",
    trust: [POCO_NL.trust[0], "🚚 Gratis verzending met track & trace · verwacht binnen {days} werkdagen na verzending", ...POCO_NL.trust.slice(2)],
    recovery: {
      ...POCO_NL.recovery,
      subjectFirst: "Je doos Poço do Canto wacht op je",
      subjectFinal: "Laatste herinnering: je bestelling is nog niet afgerond",
      textFirst: "We zagen dat je bestelling nog niet is afgerond. We hebben je keuze bewaard:",
      textFinal: "Een laatste herinnering: je bestelling is nog niet afgerond.",
      help: "Gratis verzending, inclusief btw. Vragen? Beantwoord deze e-mail of stuur ons een WhatsApp: {whatsapp}.",
      smsNamed: "Wine Portugal: Hallo {name}, je bestelling ({boxes}) is nog niet afgerond. Ga hier verder: {link} Geen berichten meer: {stop}",
      smsAnon: "Wine Portugal: je bestelling ({boxes}) is nog niet afgerond. Ga hier verder: {link} Geen berichten meer: {stop}",
    },
  },
  fr: {
    ...POCO_FR,
    noCountdown: true,
    metaTitle: "Poço do Canto Palhete 2019 · 6 bouteilles pour 55 € livraison offerte",
    metaDescription: "Caisse de 6 bouteilles de Poço do Canto Palhete 2019, vin rouge du Douro, directement du producteur. 55 € la caisse, 95 € les 2, 125 € les 3. TVA et livraison comprises.",
    topBar: "🍷 POÇO DO CANTO · VIN ROUGE DU DOURO · LIVRAISON OFFERTE · TVA COMPRISE 🍷",
    h1a: "POÇO DO CANTO",
    h1b: "· VIN ROUGE DU DOURO",
    headline: "1 caisse · 6 bouteilles – {price}",
    headlineNote: "TVA et livraison comprises",
    mix: ["6 bouteilles", "Millésime 2019", "Vin rouge du Douro"],
    closedTitle: "Cette offre n'est plus disponible",
    closedText: "Écrivez-nous sur WhatsApp si vous voulez savoir quand elle revient.",
    cta: "Commander · {price}",
    ctaSticky: "Commander · {price}",
    why: [
      POCO_FR.why[0],
      POCO_FR.why[1],
      { h: "Depuis notre entrepôt en Belgique", p: "Les caisses sont déjà en Belgique : livraison rapide et offerte, avec suivi, sans frais en plus." },
    ],
    faq: [
      POCO_FR.faq[0],
      { q: "Quand arrive ma commande ?", a: "En {days} jours ouvrables après l'envoi depuis notre entrepôt en Belgique. Vous recevez le numéro de suivi par e-mail." },
      { q: "Où livrez-vous ?", a: "Nous livrons cette caisse en Belgique, aux Pays-Bas et en Allemagne." },
      ...POCO_FR.faq.slice(3),
    ],
    productName: "Poço do Canto Palhete 2019 · 6 bouteilles",
    trust: [POCO_FR.trust[0], "🚚 Livraison offerte avec suivi · {days} jours ouvrables", ...POCO_FR.trust.slice(2)],
    recovery: {
      ...POCO_FR.recovery,
      subjectFirst: "Votre caisse de Poço do Canto vous attend",
      subjectFinal: "Dernier rappel : votre commande n'est pas terminée",
      textFirst: "Nous avons remarqué que votre commande n'est pas terminée. Nous avons gardé votre choix :",
      textFinal: "Un dernier rappel : votre commande n'est pas encore terminée.",
      help: "Livraison offerte et TVA comprise. Des questions ? Répondez à cet e-mail ou écrivez-nous sur WhatsApp : {whatsapp}.",
      smsNamed: "Wine Portugal : Bonjour {name}, votre commande ({boxes}) n'est pas terminée. Continuez ici : {link} Ne plus recevoir de messages : {stop}",
      smsAnon: "Wine Portugal : votre commande ({boxes}) n'est pas terminée. Continuez ici : {link} Ne plus recevoir de messages : {stop}",
    },
  },
};

/** The Spanish Douro box (/es/black-friday and /es/black-friday/galhofa, the Galhofa wines at 45 / 75 / 99 €) is no
 *  longer a Black Friday page (David, 24/12/2026): no countdown, no end date, no exit popup, like the Dutch and French
 *  Galhofa pages. Prices, packs and the addresses stay (live ads point to them). Set here, after every offer above has
 *  copied what it needs from the old Spanish texts (ES), so those other pages keep their own wording. */
BF_COPY.es = {
  ...ES,
  noCountdown: true,
  metaTitle: "Galhofa · 6 vinos del Douro por 45 € · envío gratis",
  metaDescription: "Galhofa, Douro DOC: 3 tintos, 2 blancos y 1 rosado, directos del productor. 45 € la caja de 6, 75 € las 2, 99 € las 3, impuestos incluidos y envío gratis.",
  topBar: "🍷 GALHOFA · VINOS DEL DOURO · ENVÍO GRATIS · IMPUESTOS INCLUIDOS 🍷",
  h1a: "GALHOFA",
  h1b: "· VINOS DEL DOURO",
  headline: "1 caja · 6 botellas – {price}",
  headlineNote: "Impuestos incluidos · envío gratis",
  sub: "6 vinos Galhofa del Douro, del productor a tu puerta",
  countdownTitle: "",
  countdownNote: "Entrega en {days} días laborables.",
  closedTitle: "Esta oferta ya no está disponible",
  closedText: "Escríbenos por WhatsApp si quieres saber cuándo vuelve.",
  why: [ES.why[0], ES.why[1], { h: "Desde nuestro almacén en Bélgica", p: "Las cajas ya están en nuestro almacén de Bélgica: envío gratis con seguimiento, sin costes añadidos." }],
  faq: ES.faq.map((f) => (f.q === "¿Cuándo llega?" ? { ...f, a: "En {days} días laborables desde la confirmación del pago. Recibirás el número de seguimiento por e-mail." } : f)),
  productName: "Galhofa · 6 vinos del Douro",
  trust: ["🍷 Galhofa: 3 tintos, 2 blancos y 1 rosado · Douro DOC", "🚚 Envío gratis con seguimiento · {days} días laborables", ...ES.trust.slice(2)],
  recovery: {
    titleFirst: "Tus 6 vinos Galhofa te esperan",
    subjectFirst: "Tu caja de vinos Galhofa te espera",
    subjectFinal: "Último aviso: tu pedido de Galhofa no se ha completado",
    textFirst: "Hemos visto que tu pedido no se ha completado. Hemos guardado tu selección:",
    textFinal: "Un último aviso: tu pedido todavía no se ha completado.",
    help: "Con envío gratis y todos los impuestos incluidos. ¿Alguna duda? Responde a este correo o escríbenos por WhatsApp: {whatsapp}.",
    smsNamed: "Wine Portugal: Hola, {name}, tu pedido de Galhofa ({boxes}) no se ha completado. Continúa aquí: {link} No recibir más mensajes: {stop}",
    smsAnon: "Wine Portugal: tu pedido de Galhofa ({boxes}) no se ha completado. Continúa aquí: {link} No recibir más mensajes: {stop}",
  },
};

/** The rest of the Black Friday pages (David, 24/12/2026, "כן"): the German Cheda box (/de/black-friday and
 *  /de/black-friday/cheda, 68,50 €), the Russian page, the Spanish and German sparkling boxes and Poço do Canto in
 *  Portugal. No countdown, no end date, no exit popup, no Black Friday in the page, checkout or reminders. Prices,
 *  packs and addresses stay. Set here, after every page above copied what it needs from the old texts. */
const OLD_DE = BF_COPY.de;
BF_COPY.de = {
  ...OLD_DE,
  noCountdown: true,
  metaTitle: "Cheda · 6 Douro-Weine für 68,50 € · Gratisversand",
  metaDescription: "Cheda, Douro DOC: 3 Rotweine, 2 Weißweine und 1 Rosé, direkt vom Erzeuger. 68,50 € für 6 Flaschen, inkl. MwSt. und Versand.",
  topBar: "🍷 CHEDA · WEINE AUS DEM DOURO · GRATISVERSAND · INKL. MWST. 🍷",
  h1a: "CHEDA",
  h1b: "· WEINE AUS PORTUGAL",
  headline: "1 Box · 6 Flaschen – {price}",
  headlineNote: "Inklusive MwSt. · Gratisversand",
  countdownTitle: "",
  countdownNote: "Voraussichtliche Lieferung in {days} Werktagen nach Versand.",
  closedTitle: "Dieses Angebot ist nicht mehr verfügbar",
  closedText: "Schreiben Sie uns per WhatsApp, wenn Sie wissen möchten, wann es wiederkommt.",
  why: [OLD_DE.why[0], OLD_DE.why[1], { h: "Aus unserem Lager in Belgien", p: "Die Boxen stehen schon in unserem Lager in Belgien: Gratisversand mit Sendungsverfolgung, ohne weitere Kosten." }],
  faq: OLD_DE.faq.map((f) =>
    f.q === "Wann kommt meine Bestellung an?"
      ? { ...f, a: "Voraussichtlich in {days} Werktagen nach dem Versand aus unserem Lager in Belgien. Die Sendungsnummer erhalten Sie per E-Mail." }
      : f.q === "Wohin liefern Sie?"
        ? { ...f, a: "Diese Box liefern wir innerhalb Deutschlands." }
        : f,
  ),
  productName: "Cheda · 6 Douro-Weine",
  trust: [OLD_DE.trust[0], "🚚 Gratisversand mit Sendungsverfolgung · ca. {days} Werktage nach Versand", ...OLD_DE.trust.slice(2)],
  recovery: {
    titleFirst: "Ihre 6 Cheda-Weine warten auf Sie",
    subjectFirst: "Ihre Box mit Cheda-Weinen wartet auf Sie",
    subjectFinal: "Letzte Erinnerung: Ihre Cheda-Bestellung ist noch nicht abgeschlossen",
    textFirst: "Uns ist aufgefallen, dass Ihre Bestellung noch nicht abgeschlossen ist. Wir haben Ihre Auswahl gespeichert:",
    textFinal: "Eine letzte Erinnerung: Ihre Bestellung ist noch nicht abgeschlossen.",
    help: "Mit Gratisversand und inklusive MwSt. Fragen? Antworten Sie auf diese E-Mail oder schreiben Sie uns per WhatsApp: {whatsapp}.",
    smsNamed: "Wine Portugal: Hallo {name}, Ihre Cheda-Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Keine Nachrichten mehr: {stop}",
    smsAnon: "Wine Portugal: Ihre Cheda-Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Keine Nachrichten mehr: {stop}",
  },
};

const OLD_RU = BF_COPY.ru;
BF_COPY.ru = {
  ...OLD_RU,
  noCountdown: true,
  metaTitle: "Cheda · 6 вин из Дору за 68,50 € · бесплатная доставка по Германии",
  metaDescription: "Cheda, Douro DOC: 3 красных, 2 белых и 1 розовое вино, напрямую от производителя. 68,50 € за 6 бутылок, НДС и доставка по Германии включены.",
  topBar: "🍷 CHEDA · ВИНА ИЗ ДОРУ · БЕСПЛАТНАЯ ДОСТАВКА ПО ГЕРМАНИИ · НДС ВКЛЮЧЁН 🍷",
  h1a: "CHEDA",
  h1b: "· ВИНА ИЗ ПОРТУГАЛИИ",
  headline: "1 коробка · 6 бутылок · {price}",
  headlineNote: "НДС включён · бесплатная доставка по Германии",
  countdownTitle: "",
  countdownNote: "Доставка за {days} рабочих дня.",
  closedTitle: "Это предложение больше не действует",
  closedText: "Напишите нам в WhatsApp, если хотите узнать, когда оно вернётся.",
  why: [OLD_RU.why[0], OLD_RU.why[1], { h: "С нашего склада в Бельгии", p: "Коробки уже на нашем складе в Бельгии: бесплатная доставка с отслеживанием, без дополнительных расходов." }],
  faq: OLD_RU.faq.map((f) =>
    f.q === "Когда придёт мой заказ?"
      ? { ...f, a: "За {days} рабочих дня после оплаты. Номер для отслеживания придёт по электронной почте." }
      : f.q === "Куда вы доставляете?"
        ? { ...f, a: "Эту коробку мы доставляем по всей Германии." }
        : f,
  ),
  productName: "Cheda · 6 вин из Дору",
  trust: [OLD_RU.trust[0], "🚚 Бесплатная доставка по Германии с отслеживанием · {days} рабочих дня", ...OLD_RU.trust.slice(2)],
  recovery: {
    titleFirst: "Ваши 6 вин Cheda ждут вас",
    subjectFirst: "Ваша коробка вин Cheda ждёт вас",
    subjectFinal: "Последнее напоминание: ваш заказ Cheda ещё не завершён",
    textFirst: "Мы заметили, что ваш заказ ещё не завершён. Мы сохранили ваш выбор:",
    textFinal: "Последнее напоминание: ваш заказ ещё не завершён.",
    help: "Доставка бесплатная, НДС включён. Вопросы? Ответьте на это письмо или напишите нам в WhatsApp: {whatsapp}.",
    smsNamed: "Wine Portugal: Здравствуйте, {name}, ваш заказ Cheda ({boxes}) ещё не завершён. Продолжить: {link} Отписаться: {stop}",
    smsAnon: "Wine Portugal: ваш заказ Cheda ({boxes}) ещё не завершён. Продолжить: {link} Отписаться: {stop}",
  },
};

const OLD_BURBUJAS = BF_OFFER_COPY.burbujas.es!;
BF_OFFER_COPY.burbujas.es = {
  ...BF_COPY.es,
  images: OLD_BURBUJAS.images,
  who: OLD_BURBUJAS.who,
  metaTitle: "D. Graça · 3 espumosos del Douro por 90 € · envío gratis",
  metaDescription: "3 botellas de espumoso D. Graça Bruto del Douro, directas del productor. 90 € la caja de 3, impuestos incluidos y envío gratis.",
  topBar: "🥂 D. GRAÇA · ESPUMOSO DEL DOURO · ENVÍO GRATIS · IMPUESTOS INCLUIDOS 🥂",
  h1a: "D. GRAÇA",
  h1b: "· ESPUMOSO DEL DOURO",
  headline: "1 caja · 3 botellas – {price}",
  sub: OLD_BURBUJAS.sub,
  mix: OLD_BURBUJAS.mix,
  bundles: OLD_BURBUJAS.bundles,
  winesTitle: OLD_BURBUJAS.winesTitle,
  wines: OLD_BURBUJAS.wines,
  producer: null,
  story: OLD_BURBUJAS.story,
  eveningTitle: OLD_BURBUJAS.eveningTitle,
  evening: [{ when: "Al abrir la caja", wine: "La primera botella", icon: "🥂", p: "Para estrenar la caja con algo para picar." }, ...OLD_BURBUJAS.evening.slice(1)],
  why: [OLD_BURBUJAS.why[0], OLD_BURBUJAS.why[1], { h: "Envío incluido", p: "La mitad del precio habitual, con envío gratis y seguimiento." }],
  how: OLD_BURBUJAS.how,
  productName: "D. Graça · 3 espumosos Bruto del Douro",
  trust: ["🍾 3 botellas de espumoso brut · Douro", "🚚 Envío gratis con seguimiento · {days} días laborables", ...OLD_BURBUJAS.trust.slice(2)],
  recovery: {
    titleFirst: "Tus 3 espumosos del Douro te esperan",
    subjectFirst: "Tu caja de espumosos te espera",
    subjectFinal: "Último aviso: tu pedido de espumosos no se ha completado",
    textFirst: "Hemos visto que tu pedido no se ha completado. Hemos guardado tu selección:",
    textFinal: "Un último aviso: tu pedido todavía no se ha completado.",
    help: "Con envío gratis y todos los impuestos incluidos. ¿Alguna duda? Responde a este correo o escríbenos por WhatsApp: {whatsapp}.",
    smsNamed: "Wine Portugal: Hola, {name}, tu pedido de espumosos ({boxes}) no se ha completado. Continúa aquí: {link} No recibir más mensajes: {stop}",
    smsAnon: "Wine Portugal: tu pedido de espumosos ({boxes}) no se ha completado. Continúa aquí: {link} No recibir más mensajes: {stop}",
  },
};

const OLD_SEKT = BF_OFFER_COPY.sekt.de!;
BF_OFFER_COPY.sekt.de = {
  ...BF_COPY.de,
  images: OLD_SEKT.images,
  who: OLD_SEKT.who,
  metaTitle: "D. Graça · 3 Flaschen Douro-Schaumwein für 90 € · Gratisversand",
  metaDescription: "3 Flaschen D. Graça Espumante Bruto aus dem Douro, direkt vom Erzeuger. 90 € pro Box mit 3 Flaschen, inkl. MwSt. und Versand.",
  topBar: "🥂 D. GRAÇA · SCHAUMWEIN AUS DEM DOURO · GRATISVERSAND · INKL. MWST. 🥂",
  h1a: "D. GRAÇA",
  h1b: "· SCHAUMWEIN AUS DEM DOURO",
  headline: "1 Box · 3 Flaschen – {price}",
  sub: OLD_SEKT.sub,
  mix: OLD_SEKT.mix,
  bundles: OLD_SEKT.bundles,
  winesTitle: OLD_SEKT.winesTitle,
  wines: OLD_SEKT.wines,
  producer: null,
  story: OLD_SEKT.story,
  eveningTitle: OLD_SEKT.eveningTitle,
  evening: [{ when: "Beim Auspacken", wine: "Die erste Flasche", icon: "🥂", p: "Zum Auspacken, mit einer Kleinigkeit zum Knabbern." }, ...OLD_SEKT.evening.slice(1)],
  why: [OLD_SEKT.why[0], OLD_SEKT.why[1], { h: "Versand inklusive", p: "Die Hälfte des regulären Preises, mit Gratisversand und Sendungsverfolgung aus unserem Lager in Belgien." }],
  how: OLD_SEKT.how,
  productName: "D. Graça · 3 Flaschen Douro-Schaumwein",
  trust: ["🍾 3 Flaschen Brut-Schaumwein · Douro", "🚚 Gratisversand mit Sendungsverfolgung · ca. {days} Werktage nach Versand", ...OLD_SEKT.trust.slice(2)],
  recovery: {
    ...BF_COPY.de.recovery,
    titleFirst: "Ihre 3 Flaschen Douro-Schaumwein warten auf Sie",
    subjectFirst: "Ihre Box mit Douro-Schaumwein wartet auf Sie",
    subjectFinal: "Letzte Erinnerung: Ihre Schaumwein-Bestellung ist noch nicht abgeschlossen",
    smsNamed: "Wine Portugal: Hallo {name}, Ihre Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Keine Nachrichten mehr: {stop}",
    smsAnon: "Wine Portugal: Ihre Bestellung ({boxes}) ist noch nicht abgeschlossen. Hier geht es weiter: {link} Keine Nachrichten mehr: {stop}",
  },
};

const OLD_POCO_PT = BF_OFFER_COPY.poco.pt!;
BF_OFFER_COPY.poco.pt = {
  ...OLD_POCO_PT,
  noCountdown: true,
  metaTitle: "Poço do Canto Palhete 2019 · 6 garrafas por 55 € com envio grátis",
  metaDescription: "Caixa de 6 garrafas de Poço do Canto Palhete 2019, vinho tinto do Douro, direto do produtor. 55 € a caixa, IVA incluído e envio grátis.",
  topBar: "🍷 POÇO DO CANTO · VINHO DO DOURO · ENVIO GRÁTIS · IVA INCLUÍDO 🍷",
  h1a: "POÇO DO CANTO",
  h1b: "· VINHO DO DOURO",
  headline: "1 caixa · 6 garrafas – {price}",
  headlineNote: "IVA incluído e envio grátis",
  sub: "6 garrafas de Poço do Canto Palhete 2019, do produtor até sua casa",
  mix: ["6 garrafas", "Colheita 2019", "Tinto do Douro"],
  countdownTitle: "",
  countdownNote: "Entrega em {days} dias úteis.",
  closedTitle: "Esta oferta já não está disponível",
  closedText: "Escreva-nos por WhatsApp se quiser saber quando volta.",
  why: [OLD_POCO_PT.why[0], OLD_POCO_PT.why[1], { h: "Do nosso armazém", p: "Sem intermediários: preparamos a sua encomenda nós mesmos e enviamo-la grátis, com seguimento." }],
  faq: OLD_POCO_PT.faq.map((f) => (f.q === "Quando chega?" ? { ...f, a: "Em {days} dias úteis a partir da confirmação do pagamento. Recebe o número de seguimento por email." } : f)),
  productName: "Poço do Canto Palhete 2019 · 6 garrafas",
  trust: [OLD_POCO_PT.trust[0], "🚚 Envio grátis com seguimento · {days} dias úteis", ...OLD_POCO_PT.trust.slice(2)],
  recovery: {
    ...OLD_POCO_PT.recovery,
    subjectFirst: "A sua caixa de Poço do Canto espera por si",
    subjectFinal: "Último aviso: a sua encomenda de Poço do Canto não está concluída",
    textFirst: "Vimos que a sua encomenda não ficou concluída. Guardámos a sua escolha:",
    textFinal: "Um último aviso: a sua encomenda ainda não está concluída.",
    help: "Envio grátis e IVA incluído. Alguma dúvida? Responda a este email ou escreva-nos por WhatsApp: {whatsapp}.",
    smsNamed: "Wine Portugal: Olá, {name}, a sua encomenda de Poço do Canto ({boxes}) não ficou concluída. Continue aqui: {link} Não receber mais mensagens: {stop}",
    smsAnon: "Wine Portugal: a sua encomenda de Poço do Canto ({boxes}) não ficou concluída. Continue aqui: {link} Não receber mais mensagens: {stop}",
  },
};

/** The copy of an offer in a language (null: the offer is not sold in that language). */
export function bfCopyFor(offer: BfOfferId, locale: BfLocale): BfCopy | null {
  return offer === "douro6" ? ((BF_COPY as Partial<Record<BfLocale, BfCopy>>)[locale] ?? null) : (BF_OFFER_COPY[offer][locale] ?? null);
}

/** The copy of an order's offer (emails, reminders, checkout). */
export const bfCopyForBundle = (bundleKey: string | null | undefined, locale: BfLocale) => {
  const o = bfOfferFor(bundleKey);
  return o ? bfCopyFor(o.id, locale) : null;
};
