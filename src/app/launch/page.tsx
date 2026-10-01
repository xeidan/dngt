"use client";

import { useEffect, useState } from "react";
import { Schoolbell } from "next/font/google";


const schoolbell = Schoolbell({
  weight: "400",
  subsets: ["latin"],
});

const CONTRACT_ADDRESS =
  "0x888109e603F87a6AC75a0115d54316b3eAe9125d";

const BASE_CHAIN_ID = "0x2105";

const UNISWAP_URL =
  `https://app.uniswap.org/swap?chain=base&outputCurrency=${CONTRACT_ADDRESS}`;

type Language = "en" | "zh";

interface EthereumProvider {
  request: (args: {
    method: string;
    params?: unknown[];
  }) => Promise<any>;

  on?: (event: string, handler: (...args: any[]) => void) => void;

  removeListener?: (
    event: string,
    handler: (...args: any[]) => void,
  ) => void;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

const text = {
  en: {
    about: "ABOUT",
    roadmap: "ROADMAP",
    tokenomics: "TOKENOMICS",
    whitepaper: "WHITEPAPER",

    buy: "BUY NOW",
    connect: "CONNECT",

    heroSmall: "THE UNOFFICIAL",
    heroMain: "$DNGT",
    heroSub: "MEME ECONOMY",

    description:
      "A meme inspired by OIL MONEY. Built for the internet.",

    contract: "CONTRACT",
    copy: "COPY",
    copied: "COPIED",
    base: "BASE",

    storyTitle: "THE STORY",
    storyText:
      "What started as an idea about markets, industry and the internet became something much simpler: a token people can actually have fun with.",

    refinery: "REAL WORLD DATA",
    refineryTitle: "THE WORLD IS STILL RUNNING.",
    refineryText:
      "DNGT will also track selected public real-world data connected to the story behind the meme — including refinery and industrial data where reliable sources are available.",

    status: "STATUS",
    liveSoon: "LIVE DATA SOON",

    capacity: "CAPACITY",
    capacityValue: "650K BPD",

    tokenomics: "TOKENOMICS",
    supply: "TOTAL SUPPLY",
    supplyValue: "4.1B",

    liquidity: "LIQUIDITY",
    liquidityValue: "100% DEX",

    presale: "PRESALE",
    presaleValue: "NONE",

    meme: "MEME",
    memeValue: "100%",
    token: "TOKEN",
    chain: "CHAIN",
    chainValue: "SOLANA",
    launch: "LAUNCH",
    launchValue: "DVDAAD",
    allocation: "LIQUIDITY",
    allocationValue: "DEX",

    machine: "DNGT MACHINE",
    machineTitle: "THE INTERNET MADE THIS.",
    machineButton: "GENERATE",

    roadmap: "ROADMAP",

    phase1: "01",
    phase1Title: "LAUNCH",
    phase1Text:
      "Put DNGT on-chain and let the internet decide what happens next.",

    phase2: "02",
    phase2Title: "MEMES",
    phase2Text:
      "Build the visual language, characters and culture around DNGT.",

    phase3: "03",
    phase3Title: "COMMUNITY",
    phase3Text:
      "Turn a meme into a global community with reasons to keep coming back.",

    phase4: "04",
    phase4Title: "DATA",
    phase4Text:
      "Bring live public-world information into the DNGT experience.",

    finalTitle: "WELCOME TO DNGT.",
    finalText:
      "The unofficial meme. The very official website.",

    footer:
      "DNGT is a crypto token and meme project. It is not stock, equity, ownership or a claim on any company or real-world asset.",
  },

  zh: {
    about: "关于",
    roadmap: "路线图",
    tokenomics: "代币经济",
    whitepaper: "白皮书",

    buy: "立即购买",
    connect: "连接",

    heroSmall: "非官方",
    heroMain: "DNGT",
    heroSub: "MEME ECONOMY",

    description:
      "一个受全球大型工业故事启发的 meme 项目。为互联网而生。",

    contract: "合约",
    copy: "复制",
    copied: "已复制",
    base: "BASE",

    storyTitle: "故事",
    storyText:
      "一个关于市场、工业和互联网的想法，最终变得简单得多：一个人们真正可以享受的 token。",

    refinery: "真实世界数据",
    refineryTitle: "世界仍在运行。",
    refineryText:
      "DNGT 也将追踪与 meme 故事相关的部分公开真实世界数据，包括可靠来源提供的炼油和工业数据。",

    status: "状态",
    liveSoon: "实时数据即将上线",

    capacity: "产能",
    capacityValue: "65 万桶/日",

    tokenomics: "代币经济",
    supply: "总供应量",
    supplyValue: "41 亿",

    liquidity: "流动性",
    liquidityValue: "100% DEX",

    presale: "预售",
    presaleValue: "无",

    meme: "MEME",
    memeValue: "100%",

    machine: "DNGT MACHINE",
    machineTitle: "互联网创造了这个。",
    machineButton: "生成",

    roadmap: "路线图",

    phase1: "01",
    phase1Title: "上线",
    phase1Text:
      "让 DNGT 上链，然后让互联网决定接下来会发生什么。",

    phase2: "02",
    phase2Title: "MEMES",
    phase2Text:
      "建立属于 DNGT 的视觉语言、角色和文化。",

    phase3: "03",
    phase3Title: "社区",
    phase3Text:
      "把一个 meme 变成一个全球社区。",

    phase4: "04",
    phase4Title: "数据",
    phase4Text:
      "把真实世界公开信息带入 DNGT 体验。",

    finalTitle: "欢迎来到 DNGT。",
    finalText: "非官方 meme。非常官方的网站。",

    footer:
      "DNGT 是一个加密货币和 meme 项目。它不是任何公司或现实世界资产的股票、股权、所有权或权益。",
  },
};

const jokes = {
  en: [
    "Very sophisticated technology.",
    "The internet has approved this.",
    "Someone definitely thought this through.",
    "This is probably important.",
    "Markets are complicated. Memes are not.",
    "DNGT has entered the chat.",
    "Extremely serious infrastructure.",
  ],

  zh: [
    "非常先进的技术。",
    "互联网已经批准了。",
    "绝对有人认真考虑过这个。",
    "这可能非常重要。",
    "市场很复杂。meme 不复杂。",
    "DNGT 已加入聊天。",
    "非常严肃的基础设施。",
  ],
};

export default function LaunchPage() {
  const [language, setLanguage] = useState<Language>("en");

  const [wallet, setWallet] = useState<string | null>(null);

  const [chainId, setChainId] = useState<string | null>(null);

  const [connecting, setConnecting] = useState(false);

  const [copied, setCopied] = useState(false);

  const [joke, setJoke] = useState(jokes.en[0]);

  const t = text[language];

  const isBase = chainId === BASE_CHAIN_ID;

  useEffect(() => {
    const ethereum = window.ethereum;

    if (!ethereum) return;

    const load = async () => {
      try {
        const accounts = await ethereum.request({
          method: "eth_accounts",
        });

        const chain = await ethereum.request({
          method: "eth_chainId",
        });

        setChainId(chain);

        if (accounts?.length) {
          setWallet(accounts[0]);
        }
      } catch {}
    };

    load();

    const accountsChanged = (accounts: string[]) => {
      setWallet(accounts?.[0] ?? null);
    };

    const chainChanged = (chain: string) => {
      setChainId(chain);
    };

    ethereum.on?.("accountsChanged", accountsChanged);
    ethereum.on?.("chainChanged", chainChanged);

    return () => {
      ethereum.removeListener?.(
        "accountsChanged",
        accountsChanged,
      );

      ethereum.removeListener?.(
        "chainChanged",
        chainChanged,
      );
    };
  }, []);

  useEffect(() => {
    setJoke(jokes[language][0]);
  }, [language]);

  async function connectWallet() {
    const ethereum = window.ethereum;

    if (!ethereum) {
      window.alert(
        language === "en"
          ? "Please install MetaMask, Coinbase Wallet, Rabby or another compatible wallet."
          : "请安装 MetaMask、Coinbase Wallet、Rabby 或其他兼容钱包。",
      );

      return;
    }

    try {
      setConnecting(true);

      const accounts = await ethereum.request({
        method: "eth_requestAccounts",
      });

      const chain = await ethereum.request({
        method: "eth_chainId",
      });

      setWallet(accounts?.[0] ?? null);

      setChainId(chain);
    } catch {
    } finally {
      setConnecting(false);
    }
  }

  async function switchToBase() {
    const ethereum = window.ethereum;

    if (!ethereum) return;

    try {
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: BASE_CHAIN_ID }],
      });

      setChainId(BASE_CHAIN_ID);
    } catch (error: any) {
      if (error?.code === 4902) {
        try {
          await ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: BASE_CHAIN_ID,
                chainName: "Base",
                nativeCurrency: {
                  name: "Ether",
                  symbol: "ETH",
                  decimals: 18,
                },
                rpcUrls: ["https://mainnet.base.org"],
                blockExplorerUrls: ["https://basescan.org"],
              },
            ],
          });

          setChainId(BASE_CHAIN_ID);
        } catch {}
      }
    }
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(CONTRACT_ADDRESS);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {}
  }

  function walletLabel() {
    if (connecting) return "...";

    if (!wallet) return t.connect;

    if (!isBase) return "BASE";

    return `${wallet.slice(0, 5)}...${wallet.slice(-4)}`;
  }

  function handleWallet() {
    if (!wallet) {
      connectWallet();
      return;
    }

    if (!isBase) {
      switchToBase();
    }
  }

  return (
    <main className={`${schoolbell.className} min-h-screen overflow-hidden bg-[#A18ED9] text-white`}>

      {/* ======================================================
          GLOBAL STYLES
      ====================================================== */}

      <style jsx global>{`
        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          background: #a18ed9;
        }

        * {
          box-sizing: border-box;
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0) rotate(-2deg);
          }

          50% {
            transform: translateY(-12px) rotate(2deg);
          }
        }

        @keyframes marquee {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }

        .dngt-float {
          animation: float 5s ease-in-out infinite;
        }

        .dngt-marquee {
          animation: marquee 25s linear infinite;
        }

        .dngt-display {
          font-family: var(--font-titan);
          letter-spacing: -0.055em;
        }
      `}</style>

      {/* ======================================================
          BACKGROUND DECORATION
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">

        <div className="absolute -left-32 top-20 h-[500px] w-[500px] rounded-full bg-[#C5BBF6] opacity-60 blur-3xl" />

        <div className="absolute right-[-200px] top-[35%] h-[600px] w-[600px] rounded-full bg-[#7754B2] opacity-30 blur-3xl" />

        <div className="absolute bottom-[-300px] left-[20%] h-[600px] w-[600px] rounded-full bg-[#C5BBF6] opacity-50 blur-3xl" />

      </div>

      {/* ======================================================
          NAV
      ====================================================== */}

      <nav className="relative z-50 mx-auto mt-6 w-[calc(100%-32px)] max-w-6xl rounded-2xl border border-white/20 bg-[#8B78C5]/75 px-5 py-3 shadow-[0_20px_50px_rgba(63,39,117,.18)] backdrop-blur-xl md:px-7">

        <div className="flex items-center justify-between">

          {/* LOGO */}

          <a
            href="#top"
            className="text-lg font-black tracking-[-0.08em]"
          >
            $DNGT
          </a>

          {/* LINKS */}

          <div className="hidden items-center gap-7 text-[8px] font-black uppercase tracking-[0.18em] text-white/75 lg:flex">

            <a
              href="#story"
              className="transition hover:text-white"
            >
              {t.about}
            </a>

            <a
              href="#roadmap"
              className="transition hover:text-white"
            >
              {t.roadmap}
            </a>

            <a
              href="#tokenomics"
              className="transition hover:text-white"
            >
              {t.tokenomics}
            </a>

            <a
              href="#data"
              className="transition hover:text-white"
            >
              {t.refinery}
            </a>

          </div>

          {/* RIGHT */}

          <div className="flex items-center gap-2">

            {/* LANGUAGE */}

            <div className="hidden rounded-lg border border-white/20 bg-white/10 p-0.5 sm:flex">

              <button
                onClick={() => setLanguage("en")}
                className={`flex h-8 min-w-[34px] items-center justify-center rounded-md px-3 text-[9px] font-black ${
                  language === "en"
                    ? "bg-white text-[#7754B2]"
                    : "text-white/60"
                }`}
              >
                EN
              </button>

              <button
                onClick={() => setLanguage("zh")}
                className={`flex h-8 min-w-[34px] items-center justify-center rounded-md px-3 text-[9px] font-black ${
                  language === "zh"
                    ? "bg-white text-[#7754B2]"
                    : "text-white/60"
                }`}
              >
                中
              </button>

            </div>

            {/* WALLET */}

            <button
              onClick={handleWallet}
              disabled={connecting}
              className="rounded-lg border border-[#3F246C] bg-[#7754B2] px-4 py-2 text-[9px] font-black uppercase tracking-wide shadow-[2px_2px_0_#3F246C] transition hover:-translate-y-0.5"
            >
              {walletLabel()}
            </button>

            {/* BUY */}

            <a
              href={UNISWAP_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-white px-4 py-2 text-[9px] font-black text-[#5E449A] shadow-[2px_2px_0_#3F246C] transition hover:-translate-y-0.5"
            >
              {t.buy}
            </a>

          </div>
        </div>

        {/* MOBILE LANGUAGE */}

        <div className="mt-2 flex w-full justify-start sm:hidden">
        <div className="inline-flex shrink-0 rounded-lg border border-white/15 bg-white/10 p-0.5">

            <button
            onClick={() => setLanguage("en")}
            className={`rounded-md px-2 py-1 text-[8px] font-black ${
                language === "en"
                ? "bg-white text-[#7754B2]"
                : "text-white/60"
            }`}
            >
            EN
            </button>

            <button
            onClick={() => setLanguage("zh")}
            className={`rounded-md px-2 py-1 text-[8px] font-black ${
                language === "zh"
                ? "bg-white text-[#7754B2]"
                : "text-white/60"
            }`}
            >
            中
            </button>

        </div>
        </div>

      </nav>

      {/* ======================================================
          HERO
      ====================================================== */}

      <section
        id="top"
        className="relative z-10 mx-auto max-w-7xl px-5 pb-32 pt-20 md:px-10 md:pt-28"
      >

        {/* tilted background panel */}

        <div className="absolute left-[7%] top-[12%] hidden h-[580px] w-[72%] rotate-[-8deg] rounded-[3rem] border border-white/15 bg-[#8D79C6]/60 lg:block" />

        <div className="absolute right-[-4%] top-[18%] hidden h-[500px] w-[40%] rotate-[9deg] rounded-[3rem] border border-white/10 bg-[#B4A4E5]/50 lg:block" />

        {/* MAIN WINDOW */}

        <div className="relative mx-auto max-w-5xl">

          <div className="overflow-hidden rounded-[2rem] border border-white/30 bg-[#9180CD]/85 shadow-[0_35px_100px_rgba(57,33,104,.3)] backdrop-blur-xl">

            {/* fake browser header */}

            <div className="flex items-center justify-between border-b border-white/15 px-5 py-3 md:px-7">

              <div className="text-[10px] font-black tracking-[-0.04em]">
                $DNGT
              </div>

              <div className="hidden items-center gap-5 text-[7px] font-black uppercase tracking-[0.18em] text-white/60 md:flex">

                <span>{t.about}</span>

                <span>{t.roadmap}</span>

                <span>{t.tokenomics}</span>

                <span>{t.whitepaper}</span>

              </div>

              <a
                href={UNISWAP_URL}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-[#3F246C] bg-[#7754B2] px-4 py-1.5 text-[8px] font-black shadow-[2px_2px_0_#3F246C]"
              >
                {t.buy}
              </a>

            </div>

            {/* hero content */}

            <div className="relative min-h-[570px] overflow-hidden px-6 pb-12 pt-12 md:px-12">

              {/* decorative building silhouette */}

              <div className="absolute bottom-0 left-0 right-0 h-[34%] bg-[#806AB9]/45 [clip-path:polygon(0_45%,5%_45%,5%_30%,10%_30%,10%_50%,15%_50%,15%_20%,21%_20%,21%_40%,27%_40%,27%_10%,33%_10%,33%_43%,39%_43%,39%_26%,45%_26%,45%_48%,52%_48%,52%_18%,58%_18%,58%_42%,64%_42%,64%_25%,71%_25%,71%_50%,77%_50%,77%_16%,83%_16%,83%_40%,90%_40%,90%_25%,96%_25%,96%_47%,100%_47%,100%_100%,0_100%)]" />

              {/* giant title */}

              <div className="relative z-10 text-center">

                <div className="text-[9px] font-black uppercase tracking-[0.35em] text-white/55">
                  {t.heroSmall}
                </div>

                <h1 className="mt-3 text-[clamp(6rem,17vw,13rem)] font-black leading-[.72] tracking-[-0.1em] text-white">
                  {t.heroMain}
                </h1>

                <div className="mt-4 text-[10px] font-black uppercase tracking-[0.35em] text-white/60">
                  {t.heroSub}
                </div>

                <p className="mx-auto mt-7 max-w-md text-sm font-medium leading-relaxed text-white/70 md:text-base">
                  {t.description}
                </p>

              </div>

              {/* mascot area */}

              <div className="relative z-20 mx-auto mt-8 flex h-[250px] max-w-md items-end justify-center">

                <div className="dngt-float relative flex h-[220px] w-[260px] items-center justify-center">
                  <img
                    src="/images/dngtcharacter.png"
                    alt="DNGT character"
                    className="h-auto w-[260px] object-contain drop-shadow-[10px_10px_0_rgba(45,28,77,.18)]"
                  />
                </div>

                {/* speech */}

                <div className="absolute left-[2%] top-3 rotate-[-8deg] text-[3.8rem] font-black leading-none text-white md:text-[5rem]">
                  $DNGT
                </div>

              </div>

              {/* contract */}

              <div className="relative z-30 mx-auto mt-2 flex max-w-md items-center justify-between gap-2 rounded-lg border border-white/40 bg-[#7754B2]/80 px-3 py-2 backdrop-blur">

                <div className="min-w-0">

                  <div className="truncate font-mono text-[7px] text-white/70 md:text-[8px]">
                    {CONTRACT_ADDRESS}
                  </div>

                </div>

                <button
                  onClick={copyAddress}
                  className="shrink-0 rounded-md bg-white px-3 py-1.5 text-[8px] font-black text-[#7754B2]"
                >
                  {copied ? t.copied : t.copy}
                </button>

              </div>

              {/* social circles */}

              <div className="relative z-30 mt-3 flex justify-center gap-2">

                {["𝕏", "◎", "✦", "◈"].map((icon) => (
                  <a
                    key={icon}
                    href="#"
                    className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-sm font-black text-[#7754B2] shadow-[2px_2px_0_#624397] transition hover:-translate-y-1"
                  >
                    {icon}
                  </a>
                ))}

              </div>

            </div>
          </div>
        </div>

      </section>

      {/* ======================================================
          FLOATING MARQUEE
      ====================================================== */}

      <section className="relative z-20 rotate-[-2deg] border-y-2 border-[#67489A] bg-[#7754B2] py-4 shadow-[0_10px_30px_rgba(63,39,117,.15)]">

        <div className="overflow-hidden whitespace-nowrap">

          <div className="dngt-marquee flex w-max">

            {[...Array(2)].map((_, i) => (
              <div
                key={i}
                className="flex items-center"
              >
                {[
                  "DNGT",
                  "MEME",
                  "BASE",
                  "OIP",
                  "DNGT",
                  "MEME",
                  "BASE",
                  "OIP",
                ].map((item, index) => (
                  <span
                    key={index}
                    className="mx-5 text-xl font-black tracking-[-0.05em] text-white md:text-3xl"
                  >
                    {item}
                    <span className="ml-5 text-[#C5BBF6]">✦</span>
                  </span>
                ))}
              </div>
            ))}

          </div>

        </div>

      </section>

      {/* ======================================================
          STORY
      ====================================================== */}

      <section
        id="story"
        className="relative z-10 px-5 py-28 md:px-8"
      >

        <div className="mx-auto max-w-6xl">

          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">

            <div>

              <div className="mb-5 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em] backdrop-blur">
                {t.storyTitle}
              </div>

              <h2 className="font-[var(--font-titan)] text-6xl leading-[.82] tracking-[-0.055em] md:text-8xl [-webkit-text-stroke:1px_rgba(56,33,88,.22)] [paint-order:stroke_fill]">
                {language === "en" ? (
                  <>
                    THE
                    <br />
                    STORY
                    <br />
                    IS{" "}
                    <span className="text-[#7754B2]">
                      DUMB.
                    </span>
                  </>
                ) : (
                  <>
                    这个
                    <br />
                    故事
                    <br />
                    很{" "}
                    <span className="text-[#7754B2]">
                      疯。
                    </span>
                  </>
                )}
              </h2>

              <p className="mt-9 max-w-lg text-lg font-medium leading-relaxed text-white/65">
                {t.storyText}
              </p>

            </div>

            {/* tilted card */}

            <div className="relative min-h-[390px]">

              <div className="absolute left-[10%] top-[8%] h-[310px] w-[75%] rotate-[8deg] rounded-[2rem] border border-white/20 bg-[#B1A0E3]/70" />

              <div className="absolute left-[5%] top-[12%] h-[310px] w-[75%] rotate-[-5deg] rounded-[2rem] border border-white/30 bg-[#806AB9] p-7 shadow-[20px_20px_0_rgba(61,39,104,.2)]">

                <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/45">
                  DNGT / 001
                </div>

                <div className="mt-16 text-7xl font-black tracking-[-0.1em]">
                  OIP
                </div>

                <div className="mt-2 text-xs font-black uppercase tracking-[0.25em] text-white/50">
                  VERY OFFICIAL
                </div>

                <div className="absolute bottom-6 right-6 rotate-[-8deg] rounded-lg bg-white px-4 py-2 text-[9px] font-black text-[#7754B2] shadow-[4px_4px_0_#3F246C]">
                  NOT A NORMAL TOKEN
                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ======================================================
          TOKENOMICS
      ====================================================== */}

      <section
        id="tokenomics"
        className="relative z-10 overflow-hidden bg-[#7754B2] px-5 py-28 md:px-8"
      >
        <div className="pointer-events-none absolute -right-20 top-16 h-64 w-64 rotate-12 rounded-[3rem] border-2 border-white/10 bg-[#8F7AC9]" />
        <div className="pointer-events-none absolute -left-24 bottom-10 h-72 w-72 -rotate-12 rounded-full border-2 border-white/10 bg-[#604594]/30" />

        <div className="relative mx-auto max-w-6xl">
          <div className="mb-14 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-5 text-[9px] font-black uppercase tracking-[0.3em] text-white/50">
                {t.tokenomics}
              </div>

              <h2 className="font-[var(--font-titan)] text-6xl leading-[.82] tracking-[-0.055em] md:text-8xl">
                {language === "en" ? (
                  <>
                    NUMBERS
                    <br />
                    THAT
                    <br />
                    LOOK
                    <br />
                    GOOD.
                  </>
                ) : (
                  <>
                    看起来
                    <br />
                    很好的
                    <br />
                    数字。
                  </>
                )}
              </h2>
            </div>

            <div className="w-fit rotate-[-3deg] rounded-[1.5rem] border-2 border-[#3F246C] bg-[#C5BBF6] px-6 py-5 text-[#604594] shadow-[7px_7px_0_#3F246C]">
              <div className="text-[8px] font-black uppercase tracking-[0.25em] opacity-55">
                {t.token}
              </div>
              <div className="mt-2 font-[var(--font-titan)] text-3xl tracking-[-0.04em]">
                $DNGT
              </div>
              <div className="mt-1 text-[8px] font-black uppercase tracking-[0.2em] opacity-45">
                {t.chainValue} · MEME
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[.75fr_1.25fr]">
            <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-white/20 bg-[#8F7AC9] p-7 shadow-[9px_9px_0_rgba(55,31,96,.28)] md:p-9">
              <div className="absolute right-5 top-5 rotate-6 rounded-full bg-white px-3 py-2 text-[8px] font-black uppercase tracking-[0.18em] text-[#7754B2] shadow-[3px_3px_0_#4B3279]">
                100% DEX
              </div>

              <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/45">
                {t.supply}
              </div>

              <div className="mt-8 flex items-center justify-center">
                <div
                  className="relative flex h-56 w-56 items-center justify-center rounded-full border-[18px] border-[#C5BBF6] shadow-[inset_0_0_0_10px_rgba(96,69,148,.16)]"
                  style={{
                    background:
                      "conic-gradient(#FFFFFF 0deg 270deg, #604594 270deg 360deg)",
                  }}
                >
                  <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-[#8F7AC9] text-center shadow-[inset_0_0_0_2px_rgba(255,255,255,.15)]">
                    <div className="font-[var(--font-titan)] text-4xl tracking-[-0.05em]">
                      4.1B
                    </div>
                    <div className="mt-1 text-[8px] font-black uppercase tracking-[0.2em] text-white/45">
                      DNGT
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 text-center">
                <div className="text-[8px] font-black uppercase tracking-[0.22em] text-white/45">
                  FIXED SUPPLY
                </div>
                <div className="mt-2 text-sm font-bold text-white/70">
                  No complicated spreadsheet energy.
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { value: t.supplyValue, label: t.supply, note: "TOTAL", className: "bg-[#C5BBF6] text-[#604594]", rotate: "-rotate-1" },
                { value: t.liquidityValue, label: t.liquidity, note: "DEX", className: "bg-[#8C76C7]", rotate: "rotate-1" },
                { value: t.presaleValue, label: t.presale, note: "NONE", className: "bg-[#8F7AC9]", rotate: "-rotate-1" },
                { value: t.memeValue, label: t.meme, note: "SERIOUSLY", className: "bg-[#604594]", rotate: "rotate-1" },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`relative min-h-[190px] overflow-hidden rounded-[2rem] border-2 border-white/15 p-7 shadow-[7px_7px_0_rgba(55,31,96,.24)] ${item.className} ${item.rotate}`}
                >
                  <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full border-2 border-current opacity-10" />
                  <div className="absolute bottom-4 right-5 text-3xl opacity-10">✦</div>

                  <div className="text-[8px] font-black uppercase tracking-[0.22em] opacity-50">
                    {item.label}
                  </div>

                  <div className="mt-10 font-[var(--font-titan)] text-5xl tracking-[-0.05em] md:text-6xl">
                    {item.value}
                  </div>

                  <div className="mt-3 text-[8px] font-black uppercase tracking-[0.2em] opacity-45">
                    {item.note}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-[1.5rem] border-2 border-white/15 bg-[#604594]/45 p-5 shadow-[5px_5px_0_rgba(55,31,96,.2)]">
              <div className="text-[8px] font-black uppercase tracking-[0.2em] text-white/40">{t.chain}</div>
              <div className="mt-3 font-[var(--font-titan)] text-2xl">{t.chainValue}</div>
            </div>

            <div className="rounded-[1.5rem] border-2 border-white/15 bg-[#604594]/45 p-5 shadow-[5px_5px_0_rgba(55,31,96,.2)]">
              <div className="text-[8px] font-black uppercase tracking-[0.2em] text-white/40">{t.launch}</div>
              <div className="mt-3 font-[var(--font-titan)] text-2xl">{t.launchValue}</div>
            </div>

            <div className="rounded-[1.5rem] border-2 border-white/15 bg-[#604594]/45 p-5 shadow-[5px_5px_0_rgba(55,31,96,.2)]">
              <div className="text-[8px] font-black uppercase tracking-[0.2em] text-white/40">{t.allocation}</div>
              <div className="mt-3 font-[var(--font-titan)] text-2xl">{t.allocationValue}</div>
            </div>
          </div>
        </div>
      </section>


      {/* ======================================================
          MACHINE
      ====================================================== */}

      <section className="relative z-10 px-5 py-28 md:px-8">

        <div className="mx-auto max-w-4xl text-center">

          <div className="mb-5 text-[9px] font-black uppercase tracking-[0.3em] text-white/45">
            {t.machine}
          </div>

          <h2 className="font-[var(--font-titan)] text-6xl leading-[.82] tracking-[-0.055em] md:text-8xl [-webkit-text-stroke:1px_rgba(56,33,88,.22)] [paint-order:stroke_fill]">
            {t.machineTitle}
          </h2>

          <div className="mx-auto mt-12 max-w-2xl rounded-[2rem] border-2 border-white/20 bg-[#7754B2] p-10 shadow-[10px_10px_0_rgba(55,31,96,.2)]">

            <div className="min-h-[80px] font-[var(--font-titan)] text-2xl md:text-4xl">
              “{joke}”
            </div>

            <button
              onClick={() => {
                const list = jokes[language];

                setJoke(
                  list[Math.floor(Math.random() * list.length)],
                );
              }}
              className="mt-8 rounded-lg bg-white px-7 py-3 text-[10px] font-black uppercase tracking-widest text-[#7754B2] shadow-[4px_4px_0_#3F246C] transition hover:-translate-y-1"
            >
              {t.machineButton}
            </button>

          </div>

        </div>

      </section>

      {/* ======================================================
          ROADMAP
      ====================================================== */}

      <section
        id="roadmap"
        className="relative z-10 bg-[#C5BBF6] px-5 py-28 text-[#604594] md:px-8"
      >

        <div className="mx-auto max-w-6xl">

          <div className="mb-16">

            <div className="mb-5 text-[9px] font-black uppercase tracking-[0.3em] opacity-50">
              {t.roadmap}
            </div>

            <h2 className="font-[var(--font-titan)] text-6xl leading-[.82] tracking-[-0.055em] md:text-8xl [-webkit-text-stroke:1px_rgba(56,33,88,.22)] [paint-order:stroke_fill]">
              {language === "en" ? (
                <>
                  THE
                  <br />
                  PLAN.
                </>
              ) : (
                <>
                  我们的
                  <br />
                  计划。
                </>
              )}
            </h2>

          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">

            {[
              [
                t.phase1,
                t.phase1Title,
                t.phase1Text,
              ],
              [
                t.phase2,
                t.phase2Title,
                t.phase2Text,
              ],
              [
                t.phase3,
                t.phase3Title,
                t.phase3Text,
              ],
              [
                t.phase4,
                t.phase4Title,
                t.phase4Text,
              ],
            ].map(([number, title, description], index) => (
              <div
                key={number}
                className={`rounded-[2rem] border-2 border-[#7655AD]/30 bg-white/40 p-7 shadow-[7px_7px_0_rgba(75,47,119,.15)] ${
                  index % 2 === 0
                    ? "rotate-[-1.5deg]"
                    : "rotate-[1.5deg]"
                }`}
              >

                <div className="text-sm font-black opacity-35">
                  {number}
                </div>

                <div className="mt-14 font-[var(--font-titan)] text-2xl tracking-[-0.03em]">
                  {title}
                </div>

                <p className="mt-4 text-sm font-bold leading-relaxed opacity-55">
                  {description}
                </p>

              </div>
            ))}

          </div>

        </div>

      </section>

      {/* ======================================================
          FINAL
      ====================================================== */}

      <section className="relative z-10 overflow-hidden px-5 py-36 text-center md:px-8">

        <div className="absolute left-[-150px] top-20 h-[400px] w-[400px] rounded-full bg-[#C5BBF6] opacity-40 blur-3xl" />

        <div className="absolute bottom-[-200px] right-[-150px] h-[500px] w-[500px] rounded-full bg-[#7754B2] opacity-25 blur-3xl" />

        <div className="relative mx-auto max-w-5xl">

          <div className="mb-7 text-6xl">
            ✦
          </div>

          <h2 className="font-[var(--font-titan)] text-[17vw] leading-[.7] tracking-[-0.07em] md:text-[10rem]">
            DNGT.
          </h2>

          <p className="mx-auto mt-10 max-w-lg text-lg font-medium leading-relaxed text-white/55 md:text-xl">
            {t.finalText}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">

            <a
              href={UNISWAP_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-white px-8 py-4 text-[10px] font-black uppercase tracking-widest text-[#7754B2] shadow-[6px_6px_0_#4B3279] transition hover:-translate-y-1"
            >
              {t.buy}
            </a>

            <button
              onClick={handleWallet}
              className="rounded-xl border border-white/30 bg-white/10 px-8 py-4 text-[10px] font-black uppercase tracking-widest backdrop-blur transition hover:bg-white hover:text-[#7754B2]"
            >
              {walletLabel()}
            </button>

          </div>

        </div>

      </section>

      {/* ======================================================
          FOOTER
      ====================================================== */}

      <footer className="relative z-10 border-t border-white/10 bg-[#7754B2] px-5 py-10 md:px-8">

        <div className="mx-auto flex max-w-6xl flex-col gap-7 md:flex-row md:items-end md:justify-between">

          <div>

            <div className="text-2xl font-black tracking-[-0.08em]">
              $DNGT
            </div>

            <div className="mt-2 text-[8px] font-black uppercase tracking-[0.2em] text-white/35">
              © 2026 DNGT
            </div>

          </div>

          <div className="flex gap-3">

            <a
              href="#"
              className="rounded-lg bg-white/10 px-4 py-2 text-[9px] font-black transition hover:bg-white hover:text-[#7754B2]"
            >
              X
            </a>

            <a
              href="#"
              className="rounded-lg bg-white/10 px-4 py-2 text-[9px] font-black transition hover:bg-white hover:text-[#7754B2]"
            >
              TELEGRAM
            </a>

            <a
              href={UNISWAP_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-white/10 px-4 py-2 text-[9px] font-black transition hover:bg-white hover:text-[#7754B2]"
            >
              DEX
            </a>

          </div>

          <div className="max-w-md text-[8px] font-bold uppercase leading-relaxed tracking-[0.08em] text-white/30">
            {t.footer}
          </div>

        </div>

      </footer>

    </main>
  );
}