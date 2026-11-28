import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/data/products";
import { storageGet, storageSet } from "@/lib/storage";

export type Lang = "pt" | "en";

type ProductText = Pick<Product, "name" | "lines" | "category" | "lead" | "serve">;

const products: Record<Lang, Record<string, ProductText>> = {
  pt: {
    pistacio: {
      name: "Pistáchio",
      lines: ["Pistáchio"],
      category: "Salame",
      lead: "Salame de pistáchio, com o verde à vista em cada fatia.",
      serve: "Cortar na hora e servir à temperatura ambiente, com café ou um copo de vinho doce.",
    },
    amendoim: {
      name: "Manteiga de Amendoim",
      lines: ["Manteiga de", "Amendoim"],
      category: "Salame",
      lead: "Salame de chocolate com manteiga de amendoim, doce e salgado ao mesmo tempo.",
      serve: "Uma fatia grossa chega. Bom ao lado de um café curto.",
    },
    chocolate: {
      name: "Chocolate Preto e Avelã",
      lines: ["Chocolate", "e Avelã"],
      category: "Salame",
      lead: "Chocolate preto e avelã, denso, para partir e partilhar.",
      serve: "Deixar uns minutos fora do frio antes de cortar, para a fatia não esfarelar.",
    },
    branco: {
      name: "Chocolate Branco",
      lines: ["Chocolate", "Branco"],
      category: "Salame",
      lead: "Salame de chocolate branco, coberto com um véu de açúcar.",
      serve: "Cortar fino. O açúcar por cima estala na primeira dentada.",
    },
    tarte: {
      name: "Tarte Basca",
      lines: ["Tarte", "Basca"],
      category: "Tarte",
      lead: "Tarte basca queimada, cremosa no centro e escura na crosta.",
      serve: "Servir fresca, em fatia larga. A pequena chega para dois.",
    },
    brownie: {
      name: "Brownie",
      lines: ["Brownie"],
      category: "Brownie",
      lead: "Brownie denso, húmido no meio, para cortar em quadrados.",
      serve: "Ligeiramente frio. Um quadrado de cada vez.",
    },
  },
  en: {
    pistacio: {
      name: "Pistachio",
      lines: ["Pistachio"],
      category: "Salame",
      lead: "Pistachio salame, with the green showing in every slice.",
      serve: "Slice to order and serve at room temperature, with coffee or a glass of sweet wine.",
    },
    amendoim: {
      name: "Peanut Butter",
      lines: ["Peanut", "Butter"],
      category: "Salame",
      lead: "Chocolate salame with peanut butter, sweet and salty at once.",
      serve: "One thick slice is enough. Best beside a short coffee.",
    },
    chocolate: {
      name: "Dark Chocolate and Hazelnut",
      lines: ["Chocolate", "and Hazelnut"],
      category: "Salame",
      lead: "Dark chocolate and hazelnut, dense, made to break and share.",
      serve: "Leave it out of the cold for a few minutes before slicing, so it does not crumble.",
    },
    branco: {
      name: "White Chocolate",
      lines: ["White", "Chocolate"],
      category: "Salame",
      lead: "White chocolate salame, covered with a veil of sugar.",
      serve: "Slice it thin. The sugar on top crackles at the first bite.",
    },
    tarte: {
      name: "Basque Tart",
      lines: ["Basque", "Tart"],
      category: "Tart",
      lead: "Burnt Basque tart, creamy in the centre and dark on the crust.",
      serve: "Serve it fresh, in a wide slice. The small one is enough for two.",
    },
    brownie: {
      name: "Brownie",
      lines: ["Brownie"],
      category: "Brownie",
      lead: "A dense brownie, fudgy in the middle, to cut into squares.",
      serve: "Slightly cool. One square at a time.",
    },
  },
};

const ui = {
  pt: {
    title: "Lasca — Salame Artesanal",
    menu: "Menu",
    close: "Fechar",
    openMenu: "Abrir menu",
    closeMenu: "Fechar menu",
    home: "Lasca — início",
    nav: [
      { href: "#historia", label: "História" },
      { href: "#sabores", label: "Sabores" },
      { href: "#contacto", label: "Contacto" },
    ],
    storyKicker: "A nossa história",
    storyTitle: "Uma receita de família, cortada à fatia.",
    storyP1:
      "A Lasca nasceu de um gesto simples: partir o salame e partilhá-lo. Cada rolo é feito à mão, com bolacha estaladiça, manteiga e chocolate.",
    storyP2: "Cortamos na hora. O resultado é uma lasca irregular, com o recheio à vista.",
    storyMark: "À mão",
    storyAlt: "Salame Lasca cortado à mão",
    stats: [
      { k: "100%", v: "feito à mão" },
      { k: "6", v: "receitas" },
      { k: "0", v: "conservantes" },
    ],
    flavors: "Sabores",
    care: "Feito à mão  ·  Bolacha  ·  Manteiga  ·  Pistácio  ·  Sem pressa  ·  ",
    careLabel: "Como fazemos",
    orderMark: "Pede",
    orderKicker: "Encomendar",
    orderTitle: "Peça a sua lasca.",
    orderBody:
      "Encomendas por mensagem, para levantar ou entregar. Diga-nos o sabor e a quantidade — tratamos do resto.",
    name: "Nome",
    namePh: "O seu nome",
    phone: "Telemóvel",
    phonePh: "9xx xxx xxx",
    email: "Email",
    emailPh: "o seu email",
    request: "Pedido",
    requestPh: "2 rolos de pistácio e 1 de chocolate…",
    send: "Enviar pedido",
    mailOpened: "Abrimos a aplicação de email com o pedido. Se nada acontecer, escreve para hi@lasca.pt.",
    description:
      "Lasca — salame de chocolate artesanal cortado à fatia, tarte basca e brownie feitos à mão. Pistáchio, manteiga de amendoim, chocolate preto com avelã e chocolate branco.",
    mailSubject: "Encomenda Lasca",
    footer: "Salame artesanal, cortado à fatia.",
    builtBy: "Feito por",
    privacy: {
      bar: "Sem cookies de rastreio. Neste aparelho fica só o idioma e, durante a visita, o rascunho do pedido.",
      ok: "Percebi",
      more: "Proteção de dados",
      title: "Proteção de dados",
      lead: "Um sítio pequeno, sem rastreio. Aqui está o que fazemos com o que nos diz.",
      blocks: [
        {
          h: "Quem",
          p: "A Lasca trata os dados dos pedidos. Para aceder, corrigir ou apagar os seus dados, escreva para hi@lasca.pt.",
        },
        {
          h: "Encomendas",
          p: "O nome, o telemóvel, o email e o pedido são enviados pelo seu programa de email para hi@lasca.pt. O site não guarda essa mensagem. Servem só para responder e tratar da encomenda, ao abrigo do artigo 6.º, n.º 1, alínea b) do RGPD. Ficam no email o tempo necessário para a encomenda e para obrigações legais.",
        },
        {
          h: "Neste aparelho",
          p: "Não há cookies de publicidade nem de medição de audiência, por isso não pedimos autorização para rastrear. Guardamos o idioma que escolheu, a nota de que esta informação já foi lida, e — só enquanto a página está aberta — que a introdução já passou e o rascunho do pedido (nome, telemóvel, email e mensagem). Pode apagar isto nas definições do browser.",
        },
        {
          h: "Letras e direitos",
          p: "As letras vêm com o próprio site. Pode pedir acesso, retificação, apagamento, limitação ou oposição, e apresentar reclamação à CNPD, em cnpd.pt.",
        },
      ],
    },
    missing: "Este produto não está no menu.",
    back: "Voltar ao início",
    serve: "Como servir",
    sizes: "Tamanhos",
    price: "Preço",
    orderThis: "Encomendar este",
    others: "Os outros",
    from: "desde",
    hand: ["Feito", "à mão"] as [string, string],
    skip: "Entrar",
  },
  en: {
    title: "Lasca — Artisan Salame",
    menu: "Menu",
    close: "Close",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    home: "Lasca — home",
    nav: [
      { href: "#historia", label: "Story" },
      { href: "#sabores", label: "Flavours" },
      { href: "#contacto", label: "Contact" },
    ],
    storyKicker: "Our story",
    storyTitle: "A family recipe, cut into a slice.",
    storyP1:
      "Lasca began with a simple gesture: breaking the salame and sharing it. Each roll is made by hand, with crisp biscuit, butter and chocolate.",
    storyP2: "We slice it to order. The result is an irregular piece, with the filling in plain sight.",
    storyMark: "By hand",
    storyAlt: "Lasca salame sliced by hand",
    stats: [
      { k: "100%", v: "made by hand" },
      { k: "6", v: "recipes" },
      { k: "0", v: "preservatives" },
    ],
    flavors: "Flavours",
    care: "Made by hand  ·  Biscuit  ·  Butter  ·  Pistachio  ·  Unhurried  ·  ",
    careLabel: "How we make it",
    orderMark: "Order",
    orderKicker: "Order",
    orderTitle: "Ask for your slice.",
    orderBody: "Orders by message, for pickup or delivery. Tell us the flavour and the quantity — we take care of the rest.",
    name: "Name",
    namePh: "Your name",
    phone: "Phone",
    phonePh: "9xx xxx xxx",
    email: "Email",
    emailPh: "your email",
    request: "Order",
    requestPh: "2 pistachio rolls and 1 chocolate…",
    send: "Send order",
    mailOpened: "We opened your email app with the order. If nothing happens, write to hi@lasca.pt.",
    description:
      "Lasca — handmade chocolate salame cut into slices, Basque tart and brownie. Pistachio, peanut butter, dark chocolate with hazelnut and white chocolate.",
    mailSubject: "Lasca order",
    footer: "Artisan salame, cut into a slice.",
    builtBy: "Built by",
    privacy: {
      bar: "No tracking cookies. This device only keeps the language and, during the visit, the order draft.",
      ok: "Got it",
      more: "Your data",
      title: "Your data",
      lead: "A small site, with no tracking. This is what we do with what you tell us.",
      blocks: [
        {
          h: "Who",
          p: "Lasca handles order details. To access, correct or delete your data, write to hi@lasca.pt.",
        },
        {
          h: "Orders",
          p: "Your name, phone number, email and order are sent by your own email app to hi@lasca.pt. The site does not store that message. We use them only to reply and fulfil the order, under article 6(1)(b) of the GDPR. They stay in the inbox for as long as the order and any legal duties require.",
        },
        {
          h: "On this device",
          p: "There are no advertising or analytics cookies, so we do not ask permission to track you. We keep the language you chose, the note that you have read this, and — only while the tab is open — that the intro has played and the order draft (name, phone, email and message). You can clear this in your browser settings.",
        },
        {
          h: "Type and your rights",
          p: "The typefaces ship with the site. You can ask for access, correction, deletion, restriction or to object, and you can complain to the Portuguese data authority, CNPD, at cnpd.pt.",
        },
      ],
    },
    missing: "This product is not on the menu.",
    back: "Back to the start",
    serve: "How to serve",
    sizes: "Sizes",
    price: "Price",
    orderThis: "Order this",
    others: "The others",
    from: "from",
    hand: ["Made", "by hand"] as [string, string],
    skip: "Enter",
  },
};

type Copy = (typeof ui)["pt"];

type I18nValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Copy;
  localize: (product: Product) => Product;
};

const I18nContext = createContext<I18nValue | null>(null);

function readLang(): Lang {
  if (typeof window === "undefined") return "pt";
  return storageGet(localStorage, "lasca-lang") === "en" ? "en" : "pt";
}

function productIdFromHash() {
  return window.location.hash.match(/^#produto\/([\w-]+)$/)?.[1];
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang);

  const setLang = (next: Lang) => {
    storageSet(localStorage, "lasca-lang", next);
    setLangState(next);
  };

  useEffect(() => {
    const apply = () => {
      document.documentElement.lang = lang === "en" ? "en" : "pt";
      const copy = ui[lang];
      const id = productIdFromHash();
      const product = id ? products[lang][id] : undefined;
      document.title = product ? `${product.name} — Lasca` : copy.title;
      document.querySelector('meta[name="description"]')?.setAttribute(
        "content",
        product ? `${product.name} — ${product.lead}` : copy.description,
      );
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [lang]);

  const value = useMemo<I18nValue>(() => {
    const t = ui[lang];
    return {
      lang,
      setLang,
      t,
      localize: (product) => ({ ...product, ...products[lang][product.id] }),
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n outside provider");
  return value;
}
