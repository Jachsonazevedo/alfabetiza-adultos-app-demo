// Bloco 1 — "Eu" (corpo). O cartão personalizado de nome foi retirado do MVP:
// ensinar a grafia certa do nome exige saber a grafia, e não podemos pedir pra
// ela (nem pra ninguém alfabetizado por perto) digitar nada — quebra a autonomia total.
// Nome entra em fase futura via gravação de voz ou foto do documento (OCR), nunca via teclado.
// Ordem por dificuldade silábica (ver metodologia/conteudo-bloco-eu-v1.md).
// Cartões com som difícil (ç/ão) têm campo "reforco": ancora o som no jeito da própria
// pessoa falar, em vez de impor pronúncia padrão (ver insights-material-alimentos-ingles.md).
const CARTOES = [
  { id: "mao", palavra: "MÃO", emoji: "✋", historia: "A mão que faz o café de manhã." },
  { id: "pe", palavra: "PÉ", emoji: "🦶", historia: "O pé que te leva pro trabalho." },
  { id: "boca", palavra: "BOCA", emoji: "👄", historia: "A boca que canta quando você está feliz." },
  { id: "dedo", palavra: "DEDO", emoji: "👆", historia: "O dedo que vai tocar essa tela agora." },
  { id: "perna", palavra: "PERNA", emoji: "🦵", historia: "A perna que caminha até onde você precisa ir." },
  { id: "olho", palavra: "OLHO", emoji: "👁️", historia: "O olho que reconhece quem você ama." },
  { id: "nariz", palavra: "NARIZ", emoji: "👃", historia: "O nariz que sente o cheiro da comida." },
  { id: "braco", palavra: "BRAÇO", emoji: "💪", historia: "O braço que abraça a família.", reforco: "Do jeito que você fala, já está certo." },
  { id: "cabeca", palavra: "CABEÇA", emoji: "🙂", historia: "A cabeça onde moram suas ideias." },
  { id: "cabelo", palavra: "CABELO", emoji: "💇", historia: "O cabelo que você penteia todo dia." },
  { id: "ouvido", palavra: "OUVIDO", emoji: "👂", historia: "O ouvido que escuta a voz de quem você gosta." },
  { id: "coracao", palavra: "CORAÇÃO", emoji: "❤️", historia: "O coração que ama sua família.", reforco: "Do jeito que você fala, já está certo." },
];
