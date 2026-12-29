import React from 'react';

interface GunslingerPortraitProps {
  characterId?: string;
  isDead?: boolean;
  variant?: 'bust' | 'halfbody';
}

interface CharScene {
  skyTop: string;
  skyMid: string;
  skyBot: string;
  sunColor: string;
  sunX: number;
  sunY: number;
  sunR: number;
  scenery: 'mesa' | 'saloon' | 'pines' | 'town' | 'graveyard' | 'adobe';
  skinBase: string;
  skinShadow: string;
  feminine?: boolean;
  eyeStyle: 'fierce' | 'squint' | 'shadowed' | 'glasses' | 'hollow' | 'calm';
  scar?: boolean;
}

const SCENES: Record<string, CharScene> = {
  bart: {
    skyTop: '#4a2512',
    skyMid: '#c77232',
    skyBot: '#291308',
    sunColor: '#ffd485',
    sunX: 90,
    sunY: 46,
    sunR: 20,
    scenery: 'mesa',
    skinBase: '#d69e72',
    skinShadow: '#9c643c',
    eyeStyle: 'squint',
    scar: true,
  },
  blackjack: {
    skyTop: '#162921',
    skyMid: '#2e5946',
    skyBot: '#101c16',
    sunColor: '#f2cc78',
    sunX: 28,
    sunY: 44,
    sunR: 17,
    scenery: 'saloon',
    skinBase: '#dfab82',
    skinShadow: '#a36d46',
    eyeStyle: 'fierce',
  },
  calamidade: {
    skyTop: '#1e4a54',
    skyMid: '#d47c46',
    skyBot: '#2b150c',
    sunColor: '#ffe49e',
    sunX: 92,
    sunY: 52,
    sunR: 21,
    scenery: 'mesa',
    skinBase: '#eab996',
    skinShadow: '#b57b57',
    feminine: true,
    eyeStyle: 'fierce',
  },
  gringo: {
    skyTop: '#1e1b38',
    skyMid: '#8c3b2b',
    skyBot: '#1c0e0c',
    sunColor: '#ff9e66',
    sunX: 26,
    sunY: 50,
    sunR: 19,
    scenery: 'adobe',
    skinBase: '#c4885c',
    skinShadow: '#87522e',
    eyeStyle: 'fierce',
    scar: true,
  },
  jesse: {
    skyTop: '#4f2b0d',
    skyMid: '#de9635',
    skyBot: '#261406',
    sunColor: '#fff0a6',
    sunX: 88,
    sunY: 44,
    sunR: 22,
    scenery: 'mesa',
    skinBase: '#d4986a',
    skinShadow: '#965d36',
    eyeStyle: 'squint',
  },
  jourdonnais: {
    skyTop: '#1b2c3b',
    skyMid: '#587891',
    skyBot: '#121c24',
    sunColor: '#d9ecfa',
    sunX: 90,
    sunY: 40,
    sunR: 16,
    scenery: 'town',
    skinBase: '#deaa82',
    skinShadow: '#9e6944',
    eyeStyle: 'fierce',
  },
  kit: {
    skyTop: '#17332b',
    skyMid: '#5b8c79',
    skyBot: '#10211c',
    sunColor: '#e8f7e4',
    sunX: 28,
    sunY: 40,
    sunR: 18,
    scenery: 'pines',
    skinBase: '#d9a379',
    skinShadow: '#9c6742',
    eyeStyle: 'squint',
  },
  duke: {
    skyTop: '#3b1219',
    skyMid: '#872936',
    skyBot: '#1f090d',
    sunColor: '#ffd98a',
    sunX: 90,
    sunY: 46,
    sunR: 18,
    scenery: 'saloon',
    skinBase: '#e6b58e',
    skinShadow: '#ab7650',
    eyeStyle: 'calm',
  },
  paul: {
    skyTop: '#132033',
    skyMid: '#3d5e82',
    skyBot: '#0d1521',
    sunColor: '#dcebff',
    sunX: 90,
    sunY: 36,
    sunR: 16,
    scenery: 'town',
    skinBase: '#e8ba96',
    skinShadow: '#a87654',
    eyeStyle: 'calm',
  },
  pedro: {
    skyTop: '#59280e',
    skyMid: '#e39638',
    skyBot: '#2b1306',
    sunColor: '#fff2a8',
    sunX: 60,
    sunY: 38,
    sunR: 26,
    scenery: 'adobe',
    skinBase: '#c78a5e',
    skinShadow: '#8c5530',
    eyeStyle: 'fierce',
  },
  rose: {
    skyTop: '#3d1830',
    skyMid: '#c4627b',
    skyBot: '#210c19',
    sunColor: '#ffe0e8',
    sunX: 26,
    sunY: 44,
    sunR: 19,
    scenery: 'pines',
    skinBase: '#f0c3a5',
    skinShadow: '#bd8565',
    feminine: true,
    eyeStyle: 'calm',
  },
  sid: {
    skyTop: '#142e24',
    skyMid: '#3e7a63',
    skyBot: '#0c1c16',
    sunColor: '#c8f7dc',
    sunX: 92,
    sunY: 42,
    sunR: 17,
    scenery: 'saloon',
    skinBase: '#e3b28c',
    skinShadow: '#a3704c',
    eyeStyle: 'glasses',
  },
  slab: {
    skyTop: '#240b0b',
    skyMid: '#7d1e1e',
    skyBot: '#120505',
    sunColor: '#ff6b57',
    sunX: 88,
    sunY: 42,
    sunR: 21,
    scenery: 'graveyard',
    skinBase: '#cfa07a',
    skinShadow: '#784c2c',
    eyeStyle: 'shadowed',
  },
  suzy: {
    skyTop: '#361426',
    skyMid: '#b55068',
    skyBot: '#1c0a13',
    sunColor: '#ffd6c2',
    sunX: 90,
    sunY: 48,
    sunR: 20,
    scenery: 'saloon',
    skinBase: '#f2c7ab',
    skinShadow: '#bf8768',
    feminine: true,
    eyeStyle: 'calm',
  },
  sam: {
    skyTop: '#231730',
    skyMid: '#6e567d',
    skyBot: '#130c1a',
    sunColor: '#e6d8f2',
    sunX: 26,
    sunY: 38,
    sunR: 17,
    scenery: 'graveyard',
    skinBase: '#d8ccb8',
    skinShadow: '#91826e',
    eyeStyle: 'hollow',
  },
  willy: {
    skyTop: '#521b0c',
    skyMid: '#e06d2d',
    skyBot: '#260d05',
    sunColor: '#ffe082',
    sunX: 60,
    sunY: 46,
    sunR: 25,
    scenery: 'mesa',
    skinBase: '#e6b48e',
    skinShadow: '#a8714c',
    eyeStyle: 'fierce',
  },
};

/**
 * 16 Retratos Ilustrados Exclusivos em estilo Graphic Novel do Velho Oeste:
 * Cada personagem possui cenário, fisionomia, sombreamento noir, cabelo/barba/chapéu,
 * vestimenta e arma/acessório icônico próprios.
 */
export const GunslingerPortrait: React.FC<GunslingerPortraitProps> = ({
  characterId = 'willy',
  isDead = false,
  variant = 'bust',
}) => {
  const id = SCENES[characterId] ? characterId : 'willy';
  const sc = SCENES[id];
  const uid = `${id}-${variant}`;

  return (
    <svg
      viewBox="0 0 120 148"
      preserveAspectRatio="xMidYMid slice"
      className={`gn-portrait gn-portrait--${variant} ${isDead ? 'is-dead' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={sc.skyTop} />
          <stop offset="62%" stopColor={sc.skyMid} />
          <stop offset="100%" stopColor={sc.skyBot} />
        </linearGradient>
        <linearGradient id={`steel-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8eef2" />
          <stop offset="48%" stopColor="#7d8b96" />
          <stop offset="100%" stopColor="#232a30" />
        </linearGradient>
        <linearGradient id={`brass-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff0ad" />
          <stop offset="52%" stopColor="#cfa042" />
          <stop offset="100%" stopColor="#6e4b0e" />
        </linearGradient>
      </defs>

      {/* 1. CÉU E SOL / LUA */}
      <rect width="120" height="148" fill={`url(#bg-${uid})`} />
      <circle cx={sc.sunX} cy={sc.sunY} r={sc.sunR + 7} fill={sc.sunColor} opacity="0.22" />
      <circle cx={sc.sunX} cy={sc.sunY} r={sc.sunR} fill={sc.sunColor} opacity="0.58" />

      {/* 2. CENÁRIO DE FUNDO ESPECÍFICO */}
      {sc.scenery === 'mesa' && (
        <path
          d="M0 104 L14 98 L22 80 H38 L45 98 L78 100 L88 83 H105 L112 99 L120 102 V148 H0 Z"
          fill={sc.skyBot}
          opacity="0.72"
        />
      )}
      {sc.scenery === 'pines' && (
        <path
          d="M0 106 L18 76 L34 102 L54 70 L74 102 L96 74 L120 104 V148 H0 Z"
          fill={sc.skyBot}
          opacity="0.66"
        />
      )}
      {sc.scenery === 'town' && (
        <path
          d="M0 106 H14 V84 L24 76 L34 84 V106 H84 V80 H106 V106 H120 V148 H0 Z"
          fill={sc.skyBot}
          opacity="0.66"
        />
      )}
      {sc.scenery === 'saloon' && (
        <g opacity="0.42" fill={sc.skyBot}>
          <path d="M0 0 H24 C18 38, 14 68, 6 105 L0 120 Z" />
          <path d="M120 0 H96 C102 38, 106 68, 114 105 L120 120 Z" />
          <rect x="0" y="104" width="120" height="44" />
        </g>
      )}
      {sc.scenery === 'adobe' && (
        <path
          d="M0 96 H26 V82 Q60 66 94 82 V96 H120 V148 H0 Z"
          fill={sc.skyBot}
          opacity="0.58"
        />
      )}
      {sc.scenery === 'graveyard' && (
        <g fill={sc.skyBot} opacity="0.76">
          <path d="M0 106 Q36 96 72 104 Q98 110 120 102 V148 H0 Z" />
          <path
            d="M16 105 V68 L8 56 M16 78 L27 68 M98 104 V82 Q103 76 108 82 V104"
            stroke={sc.skyBot}
            strokeWidth="3"
            fill="none"
          />
        </g>
      )}

      {/* 3. CABELOS LONGOS TRASEIROS (antes do pescoço/roupa) */}
      {id === 'calamidade' && (
        <path
          d="M35 48 C24 66, 23 92, 28 112 H92 C97 92, 96 66, 85 48 Z"
          fill="#3b1b0e"
          stroke="#140904"
          strokeWidth="1.8"
        />
      )}
      {id === 'gringo' && (
        <path
          d="M37 42 C27 62, 27 86, 31 102 H89 C93 86, 93 62, 83 42 Z"
          fill="#171414"
          stroke="#0a0808"
          strokeWidth="1.8"
        />
      )}
      {id === 'kit' && (
        <path
          d="M36 46 C26 66, 27 90, 32 108 H88 C93 90, 94 66, 84 46 Z"
          fill="#e6e1d6"
          stroke="#3b352d"
          strokeWidth="1.6"
        />
      )}
      {id === 'sid' && (
        <path
          d="M38 48 C31 66, 31 86, 35 100 H85 C89 86, 89 66, 82 48 Z"
          fill="#261b14"
          stroke="#120b07"
          strokeWidth="1.6"
        />
      )}
      {id === 'suzy' && (
        <path
          d="M36 36 C24 54, 24 88, 30 116 H88 C95 88, 92 54, 80 36 Z"
          fill="#4f1c24"
          stroke="#1a080b"
          strokeWidth="1.8"
        />
      )}

      {/* 4. VESTIMENTA / TORSO EXCLUSIVO DE CADA PERSONAGEM */}
      {id === 'gringo' ? (
        /* Poncho Mexicano Listrado (Serape) */
        <g stroke="#170c06" strokeWidth="1.8">
          <path d="M8 148 L22 94 L60 84 L98 94 L112 148 Z" fill="#9e281b" />
          <path d="M15 124 L60 110 L105 124 L108 134 L60 120 L12 134 Z" fill="#e09f3e" />
          <path d="M22 104 L60 93 L98 104 L101 112 L60 100 L19 112 Z" fill="#f2e2c4" />
          <path d="M44 86 L60 116 L76 86 Z" fill="#2b170e" />
        </g>
      ) : id === 'paul' ? (
        /* Casaca Azul-Marinho Aristocrática + Jabô Vitoriano Branco */
        <g stroke="#120b07" strokeWidth="1.8">
          <path d="M10 148 C14 112, 26 94, 44 88 H76 C94 94, 106 112, 110 148 Z" fill="#1c2d42" />
          <path d="M42 88 L60 132 L78 88 L70 84 H50 Z" fill="#132030" />
          <path d="M49 84 H71 L66 122 L60 130 L54 122 Z" fill="#f5efe6" />
          <path d="M53 92 L60 99 L67 92" fill="none" stroke="#b59b7c" strokeWidth="1.3" />
        </g>
      ) : id === 'duke' ? (
        /* Terno Bordô de Apostador + Gravata e Alfinete de Ouro */
        <g stroke="#14090a" strokeWidth="1.8">
          <path d="M10 148 C15 112, 27 94, 45 88 H75 C93 94, 105 112, 110 148 Z" fill="#2b1f24" />
          <path d="M45 88 L60 134 L75 88 Z" fill="#f7f0e4" />
          <path d="M56 90 H64 L62 126 L60 132 L58 126 Z" fill="#8c1d28" />
          <circle cx="60" cy="103" r="2.8" fill={`url(#brass-${uid})`} />
        </g>
      ) : id === 'rose' || id === 'suzy' ? (
        /* Traje de Gala do Saloon / Casaco Vitoriano Feminino */
        <g stroke="#1a0a10" strokeWidth="1.8">
          <path
            d="M14 148 C18 114, 30 96, 46 90 H74 C90 96, 102 114, 106 148 Z"
            fill={id === 'rose' ? '#592242' : '#7a1f34'}
          />
          <path
            d="M44 92 Q60 108 76 92 L70 148 H50 Z"
            fill={id === 'rose' ? '#f5e6d8' : '#3d0d19'}
          />
          <ellipse cx="60" cy="94" rx="5" ry="6" fill={`url(#brass-${uid})`} />
        </g>
      ) : id === 'jourdonnais' ? (
        /* Peitoral de Aço Rebitado + Sobretudo Militar */
        <g stroke="#120d09" strokeWidth="1.8">
          <path d="M8 148 C13 110, 26 93, 44 87 H76 C94 93, 107 110, 112 148 Z" fill="#3a4537" />
          <path d="M34 96 Q60 106 86 96 L80 148 H40 Z" fill={`url(#steel-${uid})`} />
          <circle cx="44" cy="108" r="2" fill="#1b2226" />
          <circle cx="76" cy="108" r="2" fill="#1b2226" />
          <circle cx="46" cy="126" r="2" fill="#1b2226" />
          <circle cx="74" cy="126" r="2" fill="#1b2226" />
        </g>
      ) : (
        /* Sobretudo / Duster de Pistoleiro com Variação de Cor, Gola, Colete e Bandoleira */
        <g stroke="#140b06" strokeWidth="1.8">
          <path
            d="M8 148 C12 111, 25 93, 43 87 H77 C95 93, 108 111, 112 148 Z"
            fill={
              id === 'willy'
                ? '#4a4e54'
                : id === 'kit'
                  ? '#8c6239'
                  : id === 'slab' || id === 'sam' || id === 'sid'
                    ? '#1f1b1a'
                    : id === 'blackjack'
                      ? '#242021'
                      : '#54351e'
            }
          />
          {/* Colete interno */}
          <path
            d="M42 88 L60 142 L78 88 Z"
            fill={
              id === 'blackjack' || id === 'pedro'
                ? '#8f2018'
                : id === 'sid'
                  ? '#e8dfd1'
                  : '#2e1d12'
            }
          />
          {/* Franjas de camurça para Kit Carlson / Gola de pele para Bartolomeu */}
          {id === 'bart' && (
            <path
              d="M34 88 Q46 106 60 104 Q74 106 86 88 Q76 82 60 85 Q44 82 34 88 Z"
              fill="#d9cbb8"
            />
          )}
          {id === 'kit' && (
            <path
              d="M22 108 L30 116 L36 108 L42 118 M100 108 L92 116 L86 108 L80 118"
              fill="none"
              stroke="#d9b382"
              strokeWidth="2"
            />
          )}
          {/* Bandoleiras de balas de latão para Jessé, Slab e Sam */}
          {(id === 'jesse' || id === 'slab' || id === 'sam') && (
            <g>
              <path d="M28 95 L88 146" stroke="#3b2312" strokeWidth="8" />
              <path
                d="M30 97 L86 144"
                stroke={`url(#brass-${uid})`}
                strokeWidth="4.5"
                strokeDasharray="3 4"
              />
              {id !== 'sam' && (
                <>
                  <path d="M92 95 L32 146" stroke="#3b2312" strokeWidth="8" />
                  <path
                    d="M90 97 L34 144"
                    stroke={`url(#brass-${uid})`}
                    strokeWidth="4.5"
                    strokeDasharray="3 4"
                  />
                </>
              )}
            </g>
          )}
          {/* Lenço Vermelho Esvoaçante (Bento the Kid, Calamidade, Pedro) */}
          {(id === 'willy' || id === 'calamidade' || id === 'pedro') && (
            <path
              d={
                id === 'willy'
                  ? 'M42 85 Q60 97 78 85 L94 102 L74 101 L82 116 L60 99 L48 110 Z'
                  : 'M43 86 Q60 98 77 86 L68 108 L60 99 L52 108 Z'
              }
              fill="#c92a20"
              stroke="#1a0906"
              strokeWidth="1.5"
            />
          )}
        </g>
      )}

      {/* 5. PESCOÇO E ROSTO ESCULPIDO COM SOMBRA NOIR */}
      <g>
        {/* Pescoço integrado */}
        <path
          d="M50 72 H70 L73 90 Q60 96 47 90 Z"
          fill={sc.skinShadow}
          stroke="#170d07"
          strokeWidth="1.6"
        />
        {/* Rosto principal */}
        <path
          d={
            sc.feminine
              ? 'M44 42 C43 28, 77 28, 76 42 L75 60 C74 71, 65 79, 60 80 C55 79, 46 71, 45 60 Z'
              : 'M42 40 C42 25, 78 25, 78 40 L77 61 C76 72, 67 80, 60 81 C53 80, 44 72, 43 61 Z'
          }
          fill={sc.skinBase}
          stroke="#170d07"
          strokeWidth="1.8"
        />
        {/* Orelhas */}
        <path
          d="M42 50 C39 50, 39 60, 43 61 M78 50 C81 50, 81 60, 77 61"
          fill={sc.skinShadow}
          stroke="#170d07"
          strokeWidth="1.4"
        />
        {/* Sombreamento dramático lateral (Chiaroscuro de HQ) */}
        <path
          d="M60 30 L77 40 L76 61 C75 72, 66 79, 60 80 Z"
          fill={sc.skinShadow}
          opacity="0.46"
        />
        {/* Nariz definido */}
        <path
          d="M60 49 L63 61 L58 63"
          fill="none"
          stroke="#3b2010"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Cicatriz (Bartolomeu / El Forasteiro) */}
        {sc.scar && (
          <path
            d="M48 45 L55 59 M49 49 L53 47 M51 54 L55 52"
            stroke="#7d2319"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        )}

        {/* OLHOS E EXPRESSÃO */}
        {sc.eyeStyle === 'shadowed' ? (
          /* Ceifador Slab: Sombra negra do chapéu cobrindo os olhos com brilho letal */
          <g>
            <path d="M43 40 H77 L76 55 Q60 59 44 55 Z" fill="#140c08" opacity="0.88" />
            <ellipse cx="52" cy="50" rx="2.6" ry="1.2" fill="#ffd89c" />
            <ellipse cx="68" cy="50" rx="2.6" ry="1.2" fill="#ffd89c" />
          </g>
        ) : sc.eyeStyle === 'glasses' ? (
          /* Dr. Sid: Óculos Redondos de Aro Dourado com reflexo */
          <g>
            <circle
              cx="52"
              cy="51"
              r="6"
              fill="rgba(215, 245, 238, 0.45)"
              stroke={`url(#brass-${uid})`}
              strokeWidth="1.8"
            />
            <circle
              cx="68"
              cy="51"
              r="6"
              fill="rgba(215, 245, 238, 0.45)"
              stroke={`url(#brass-${uid})`}
              strokeWidth="1.8"
            />
            <line x1="58" y1="51" x2="62" y2="51" stroke={`url(#brass-${uid})`} strokeWidth="1.8" />
            <circle cx="52" cy="51" r="1.7" fill="#1a110a" />
            <circle cx="68" cy="51" r="1.7" fill="#1a110a" />
            <line x1="49" y1="48" x2="53" y2="47" stroke="#ffffff" strokeWidth="1.2" />
            <line x1="65" y1="48" x2="69" y2="47" stroke="#ffffff" strokeWidth="1.2" />
          </g>
        ) : (
          <g>
            {sc.eyeStyle === 'hollow' && (
              <>
                <ellipse cx="52" cy="51" rx="5" ry="3.8" fill="#3a2d3d" opacity="0.55" />
                <ellipse cx="68" cy="51" rx="5" ry="3.8" fill="#3a2d3d" opacity="0.55" />
              </>
            )}
            {/* Sobrancelhas expressivas */}
            <path
              d={
                sc.eyeStyle === 'calm'
                  ? 'M47 46 Q52 44 56 46 M64 46 Q68 44 73 46'
                  : 'M46 45 L56 48 M74 45 L64 48'
              }
              stroke="#1c1008"
              strokeWidth={sc.feminine ? '1.7' : '2.3'}
              strokeLinecap="round"
              fill="none"
            />
            {/* Olhos */}
            <ellipse
              cx="52"
              cy="50.5"
              rx="3.3"
              ry={sc.eyeStyle === 'squint' ? 1.5 : 2.2}
              fill="#fff9f0"
              stroke="#170d07"
              strokeWidth="1.1"
            />
            <ellipse
              cx="68"
              cy="50.5"
              rx="3.3"
              ry={sc.eyeStyle === 'squint' ? 1.5 : 2.2}
              fill="#fff9f0"
              stroke="#170d07"
              strokeWidth="1.1"
            />
            <circle cx="52.3" cy="50.5" r="1.5" fill="#1c1109" />
            <circle cx="67.7" cy="50.5" r="1.5" fill="#1c1109" />
          </g>
        )}

        {/* BOCA, BARBAS, BIGODES OU MÁSCARA */}
        {id === 'jourdonnais' ? (
          /* Máscara / Bandana cobrindo nariz e boca */
          <path
            d="M42 56 Q60 51 78 56 L75 83 Q60 91 45 83 Z"
            fill="#7a1b16"
            stroke="#140806"
            strokeWidth="1.8"
          />
        ) : id === 'bart' ? (
          /* Barba Cheia Grisalha */
          <path
            d="M43 58 Q51 63 60 61 Q69 63 77 58 L75 79 Q60 91 45 79 Z"
            fill="#bdb7ad"
            stroke="#2b2621"
            strokeWidth="1.6"
          />
        ) : id === 'sid' ? (
          /* Barba Escura Aparada do Dr. Sid */
          <path
            d="M44 60 Q52 65 60 63 Q68 65 76 60 L73 79 Q60 88 47 79 Z"
            fill="#241912"
            stroke="#120b07"
            strokeWidth="1.5"
          />
        ) : id === 'kit' ? (
          /* Grande Bigode Branco de Batedor */
          <path
            d="M60 64 C53 62, 46 66, 44 73 C50 72, 56 70, 60 68 C64 70, 70 72, 76 73 C74 66, 67 62, 60 64 Z"
            fill="#ede8df"
            stroke="#3b342c"
            strokeWidth="1.4"
          />
        ) : id === 'blackjack' || id === 'jesse' || id === 'pedro' || id === 'duke' ? (
          /* Bigode Marcante (+ Cavanhaque no João Carvão) */
          <g>
            <path
              d="M60 65 C54 63, 49 66, 47 70 C52 69, 56 68, 60 67 C64 68, 68 69, 73 70 C71 66, 66 63, 60 65 Z"
              fill="#1f140e"
            />
            {id === 'blackjack' && <polygon points="58,72 62,72 60,78" fill="#1f140e" />}
            {id === 'pedro' && (
              <path d="M54 71 Q60 75 66 71" fill="none" stroke="#fff7eb" strokeWidth="2" />
            )}
          </g>
        ) : sc.feminine ? (
          /* Lábios definidos */
          <path
            d="M55 69 Q60 67 65 69 Q60 73 55 69 Z"
            fill="#b53838"
            stroke="#591515"
            strokeWidth="0.8"
          />
        ) : (
          /* Expressão firme / sorriso torto (Sam, Willy, Gringo, Paul, Slab) */
          <path
            d={id === 'sam' ? 'M53 70 Q61 74 68 67' : 'M54 70 Q60 68 67 70'}
            fill="none"
            stroke="#2b160b"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )}
      </g>

      {/* 6. CABELO FRONTAL OU CHAPÉU EXCLUSIVO */}
      {id === 'sam' && (
        /* Abutre Sam: Cabeça Careca Pálida com Brilho */
        <ellipse cx="55" cy="34" rx="7" ry="3.5" fill="#f2eadc" opacity="0.55" />
      )}

      {id === 'paul' && (
        /* Paulo Trincheira: Cabelo Aristocrático Penteado para Trás com Têmporas Grisalhas (SEM CHAPÉU) */
        <g>
          <path
            d="M41 48 C40 28, 50 21, 61 21 C73 21, 80 29, 79 48 L76 41 C72 32, 48 32, 44 41 Z"
            fill="#1b2028"
            stroke="#0b0e12"
            strokeWidth="1.6"
          />
          <path d="M41 44 L44 54 M79 44 L76 54" stroke="#bfc8d4" strokeWidth="2.4" />
        </g>
      )}

      {id === 'rose' && (
        /* Rosa da Serra: Cabelo Ruivo-Acobreado Ondulado Volumoso (SEM CHAPÉU) */
        <path
          d="M39 56 C32 42, 37 22, 53 20 C60 17, 73 20, 80 30 C86 40, 84 52, 78 58 C77 45, 73 35, 62 34 C50 34, 43 42, 39 56 Z"
          fill="#9e3d22"
          stroke="#2b0e06"
          strokeWidth="1.7"
        />
      )}

      {id === 'suzy' && (
        /* Suzana Lafayette: Cabelo Castanho-Vinho Ondulado + Rosa Vermelha (SEM CHAPÉU) */
        <g>
          <path
            d="M40 52 C37 30, 48 20, 63 21 C76 22, 84 34, 81 52 C77 38, 69 33, 56 34 C47 35, 43 42, 40 52 Z"
            fill="#5e2029"
            stroke="#1f080c"
            strokeWidth="1.7"
          />
          <circle cx="77" cy="39" r="5.5" fill="#d92b2b" stroke="#290606" strokeWidth="1.3" />
          <circle cx="77" cy="39" r="2.2" fill="#ff8787" />
        </g>
      )}

      {id === 'gringo' && (
        /* El Forasteiro: Cabelo Longo Negro + Faixa Indígena Vermelha na Testa (SEM CHAPÉU) */
        <g>
          <path
            d="M39 52 C38 29, 48 22, 60 22 C72 22, 82 29, 81 52 L76 39 H44 Z"
            fill="#141212"
            stroke="#080707"
            strokeWidth="1.6"
          />
          <path d="M42 36 Q60 39 78 36 L78 42 Q60 45 42 42 Z" fill="#b8251a" stroke="#1a0705" strokeWidth="1.3" />
        </g>
      )}

      {id === 'willy' && (
        /* Bento the Kid: Franja Negra Espetada + Chapéu de Aba Virada para Cima */
        <g>
          <path
            d="M23 43 C32 27, 88 27, 97 43 C84 49, 36 49, 23 43 Z"
            fill="#32363b"
            stroke="#121417"
            strokeWidth="1.8"
          />
          <path
            d="M42 38 L47 18 Q60 14 73 18 L78 38 Z"
            fill="#3f444a"
            stroke="#121417"
            strokeWidth="1.8"
          />
          <path
            d="M42 40 L46 49 L51 41 L57 49 L62 41 L69 48 L74 41 L78 47 L77 38 H43 Z"
            fill="#14161a"
          />
        </g>
      )}

      {id === 'pedro' && (
        /* Pedro Ramiro: Grande Sombrero Mexicano Bordado */
        <g>
          <path
            d="M7 44 Q60 25 113 44 Q96 55 60 52 Q24 55 7 44 Z"
            fill="#d9a14a"
            stroke="#291706"
            strokeWidth="1.8"
          />
          <path
            d="M16 44 Q60 32 104 44"
            fill="none"
            stroke="#b02519"
            strokeWidth="2.4"
            strokeDasharray="4 3"
          />
          <path
            d="M44 37 L51 15 Q60 11 69 15 L76 37 Z"
            fill="#c78e38"
            stroke="#291706"
            strokeWidth="1.8"
          />
        </g>
      )}

      {id === 'duke' && (
        /* Duque Sortudo: Chapéu-Coco (Bowler) Clássico com Fita Dourada */
        <g>
          <path
            d="M42 38 C42 16, 78 16, 78 38 Z"
            fill="#211c1d"
            stroke="#0d0a0b"
            strokeWidth="1.8"
          />
          <rect x="42" y="33" width="36" height="4" fill={`url(#brass-${uid})`} />
          <ellipse cx="60" cy="39" rx="31" ry="5.2" fill="#2b2426" stroke="#0d0a0b" strokeWidth="1.8" />
        </g>
      )}

      {(id === 'sid' || id === 'slab') && (
        /* Dr. Sid / Ceifador Slab: Chapéu Preto de Aba Reta Larga */
        <g>
          <path
            d={
              id === 'slab'
                ? 'M41 39 L44 13 H76 L79 39 Z'
                : 'M41 39 C42 20, 78 20, 79 39 Z'
            }
            fill="#1a1717"
            stroke="#080707"
            strokeWidth="1.8"
          />
          <rect x="42" y="34" width="36" height="3.5" fill={id === 'slab' ? '#7a1712' : '#4a3b28'} />
          <ellipse cx="60" cy="40" rx="37" ry="5.2" fill="#141212" stroke="#080707" strokeWidth="1.8" />
        </g>
      )}

      {(id === 'bart' ||
        id === 'blackjack' ||
        id === 'calamidade' ||
        id === 'jesse' ||
        id === 'jourdonnais' ||
        id === 'kit') && (
        /* Chapéus de Caubói com Cores, Fitas, Penas ou Carta de Baralho Distintas */
        <g>
          <path
            d="M41 39 L46 18 Q55 14 60 19 Q65 14 74 18 L79 39 Z"
            fill={
              id === 'blackjack'
                ? '#1c1d21'
                : id === 'jesse'
                  ? '#b88b52'
                  : id === 'calamidade'
                    ? '#7a3e20'
                    : id === 'jourdonnais'
                      ? '#2c362a'
                      : '#5c3b20'
            }
            stroke="#140b06"
            strokeWidth="1.8"
          />
          {/* Carta Ás de Espadas presa na fita do chapéu de João Carvão */}
          {id === 'blackjack' && (
            <g transform="translate(70, 25) rotate(14)">
              <rect x="-4" y="-6" width="8" height="11" rx="1" fill="#fffdf7" stroke="#111" strokeWidth="1" />
              <circle cx="0" cy="-1" r="1.8" fill="#111" />
            </g>
          )}
          {/* Pena de águia no chapéu de Caçador Carlson */}
          {id === 'kit' && (
            <path
              d="M75 34 Q86 16 92 14 Q88 27 77 36 Z"
              fill="#f2eadc"
              stroke="#241911"
              strokeWidth="1.2"
            />
          )}
          <path
            d="M16 40 C30 32, 90 32, 104 40 C88 47, 32 47, 16 40 Z"
            fill={
              id === 'blackjack'
                ? '#15161a'
                : id === 'jesse'
                  ? '#a37843'
                  : id === 'calamidade'
                    ? '#693318'
                    : id === 'jourdonnais'
                      ? '#232b22'
                      : '#4a2e18'
            }
            stroke="#140b06"
            strokeWidth="1.8"
          />
        </g>
      )}

      {/* 7. ARMAS E ACESSÓRIOS ICÔNICOS EM PRIMEIRO PLANO */}
      {id === 'bart' && (
        /* Rifle Winchester cruzado no peito */
        <g transform="rotate(-22 60 122)">
          <rect x="14" y="118" width="92" height="5.5" rx="1.5" fill={`url(#steel-${uid})`} stroke="#120c08" strokeWidth="1.4" />
          <rect x="10" y="117" width="28" height="9" rx="2" fill="#6e3b18" stroke="#120c08" strokeWidth="1.4" />
        </g>
      )}

      {id === 'blackjack' && (
        /* Banana de Dinamite Acesa */
        <g transform="translate(92, 112) rotate(-18)">
          <rect x="-6" y="-14" width="12" height="32" rx="2.5" fill="#cc241b" stroke="#1a0705" strokeWidth="1.5" />
          <path d="M0 -14 Q4 -23 10 -22" fill="none" stroke="#e8dcc8" strokeWidth="1.8" />
          <circle cx="10" cy="-22" r="4.5" fill="#ffbe3b" />
          <circle cx="10" cy="-22" r="2" fill="#fff9db" />
        </g>
      )}

      {(id === 'calamidade' || id === 'rose' || id === 'suzy') && (
        /* Revólver Colt erguido ao lado do rosto + fio de fumaça */
        <g transform={id === 'rose' ? 'translate(96, 86)' : 'translate(22, 86) scale(-1, 1)'}>
          <rect x="-3" y="-30" width="6" height="28" rx="1.2" fill={`url(#steel-${uid})`} stroke="#120d0a" strokeWidth="1.4" />
          <rect x="-5" y="-6" width="11" height="12" rx="2" fill={`url(#steel-${uid})`} stroke="#120d0a" strokeWidth="1.4" />
          <path d="M-3 6 L-8 22 H2 L4 6 Z" fill="#6b3818" stroke="#120d0a" strokeWidth="1.4" />
          <path
            d="M0 -33 Q-6 -43 2 -50 Q8 -56 1 -64"
            fill="none"
            stroke="rgba(255, 246, 230, 0.65)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}

      {id === 'willy' && (
        /* Bento the Kid: DOIS Revólveres erguidos (esquerda e direita) */
        <g>
          <g transform="translate(19, 96)">
            <rect x="-3" y="-26" width="5.5" height="24" rx="1" fill={`url(#steel-${uid})`} stroke="#111" strokeWidth="1.3" />
            <path d="M-3 -2 L-7 14 H2 L3 -2 Z" fill="#5e3216" stroke="#111" strokeWidth="1.3" />
          </g>
          <g transform="translate(101, 96) scale(-1, 1)">
            <rect x="-3" y="-26" width="5.5" height="24" rx="1" fill={`url(#steel-${uid})`} stroke="#111" strokeWidth="1.3" />
            <path d="M-3 -2 L-7 14 H2 L3 -2 Z" fill="#5e3216" stroke="#111" strokeWidth="1.3" />
          </g>
        </g>
      )}

      {id === 'sid' && (
        /* Frasco de Tônico Esmeralda Brilhante */
        <g transform="translate(94, 114)">
          <rect x="-3.5" y="-15" width="7" height="5" fill="#a67c52" stroke="#1a1108" strokeWidth="1.2" />
          <path d="M-5 -10 H5 L9 -2 V14 H-9 V-2 Z" fill="#2fb36d" stroke="#12261b" strokeWidth="1.5" />
          <path d="M-3 1 H3 M0 -2 V4" stroke="#e6ffef" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {id === 'duke' && (
        /* Charuto aceso + Par de Dados de Marfim */
        <g>
          <path d="M64 70 L79 73" stroke="#5c3519" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="79.5" cy="73" r="1.8" fill="#ff6b35" />
          <g transform="translate(93, 116) rotate(14)">
            <rect x="-9" y="-9" width="16" height="16" rx="3" fill="#faf0dc" stroke="#2b1b0e" strokeWidth="1.4" />
            <circle cx="-4" cy="-4" r="1.5" fill="#1f130a" />
            <circle cx="2" cy="2" r="1.5" fill="#1f130a" />
          </g>
        </g>
      )}

      {(id === 'slab' || id === 'sam') && (
        /* Charuto com Espiral de Fumaça Sinistra */
        <g>
          <path d="M63 70 L77 73" stroke="#472813" strokeWidth="3" strokeLinecap="round" />
          <circle cx="77.5" cy="73" r="1.8" fill="#ff5426" />
          <path
            d="M80 70 C88 62, 80 50, 90 40 C97 32, 90 22, 96 14"
            fill="none"
            stroke={id === 'sam' ? 'rgba(202, 160, 235, 0.65)' : 'rgba(235, 220, 205, 0.55)'}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {id === 'jesse' && (
        /* Caneca Espumante de Cerveja do Saloon */
        <g transform="translate(94, 118)">
          <rect x="-8" y="-8" width="15" height="20" rx="2" fill="#e0871b" stroke="#291404" strokeWidth="1.5" />
          <path d="M-9 -8 C-9 -14, -2 -15, 0 -12 C4 -15, 9 -13, 8 -8 Z" fill="#fff9eb" stroke="#291404" strokeWidth="1.3" />
        </g>
      )}

      {/* 8. MOLDURA ORNAMENTADA DE CARTA DO VELHO OESTE */}
      <rect
        x="3.5"
        y="3.5"
        width="113"
        height="141"
        rx="5"
        fill="none"
        stroke="rgba(255, 226, 164, 0.42)"
        strokeWidth="1.3"
      />
      <path
        d="M4 14 L14 4 M106 4 L116 14 M4 134 L14 144 M106 144 L116 134"
        stroke="rgba(255, 226, 164, 0.48)"
        strokeWidth="1.2"
      />
    </svg>
  );
};
