export type CharacterId =
  | 'bart'
  | 'blackjack'
  | 'calamidade'
  | 'gringo'
  | 'jesse'
  | 'jourdonnais'
  | 'kit'
  | 'duke'
  | 'paul'
  | 'pedro'
  | 'rose'
  | 'sid'
  | 'slab'
  | 'suzy'
  | 'sam'
  | 'willy';

export interface CharacterDef {
  id: CharacterId;
  name: string;
  title: string;
  baseHp: 7 | 8 | 9;
  ability: string;
}

/**
 * Os 16 personagens com pontos de vida (7, 8 ou 9) e habilidades fiéis ao manual de dados.
 */
export const CHARACTERS: CharacterDef[] = [
  {
    id: 'bart',
    name: 'Bartolomeu Casca',
    title: 'O Durão da Fronteira',
    baseHp: 8,
    ability:
      'Pode pegar 1 flecha em vez de perder 1 ponto de vida para Alvo (1), Alvo (2) ou Gatling (exceto a última flecha).',
  },
  {
    id: 'blackjack',
    name: 'João Carvão',
    title: 'O Apostador Audaz',
    baseHp: 8,
    ability:
      'Pode rerrolar dados de Dinamite (a menos que tenha rolado 3 ou mais Dinamites!).',
  },
  {
    id: 'calamidade',
    name: 'Joana Calamidade',
    title: 'A Mira Cruzada',
    baseHp: 8,
    ability: 'Pode usar o dado Alvo (1) como Alvo (2) e vice-versa.',
  },
  {
    id: 'gringo',
    name: 'El Forasteiro',
    title: 'A Vingança Silenciosa',
    baseHp: 7,
    ability:
      'Quando um jogador fizer você perder 1 ou mais pontos de vida, ele deve pegar 1 flecha.',
  },
  {
    id: 'jesse',
    name: 'Jessé Trovão',
    title: 'O Veterano Sedento',
    baseHp: 9,
    ability:
      'Se tiver 4 pontos de vida ou menos, ganha +2 pontos de vida ao usar uma Cerveja em si mesmo.',
  },
  {
    id: 'jourdonnais',
    name: 'Jordão Couraça',
    title: 'O Escudo da Caravana',
    baseHp: 7,
    ability: 'Você nunca perde mais que 1 ponto de vida no ataque das Flechas Indígenas.',
  },
  {
    id: 'kit',
    name: 'Caçador Carlson',
    title: 'O Batedor das Planícies',
    baseHp: 7,
    ability:
      'Para cada dado de Gatling no resultado final, pode descartar 1 flecha de qualquer jogador.',
  },
  {
    id: 'duke',
    name: 'Duque Sortudo',
    title: 'O Rei dos Dados',
    baseHp: 8,
    ability:
      'Você pode fazer 1 rerrolagem extra (até 4 rolagens no seu turno).',
  },
  {
    id: 'paul',
    name: 'Paulo Trincheira',
    title: 'O Intocável',
    baseHp: 9,
    ability: 'Você nunca perde pontos de vida para a Metralhadora Gatling.',
  },
  {
    id: 'pedro',
    name: 'Pedro Ramiro',
    title: 'O Sobrevivente',
    baseHp: 8,
    ability:
      'Para cada ponto de vida que perder, você descarta automaticamente 1 de suas flechas.',
  },
  {
    id: 'rose',
    name: 'Rosa da Serra',
    title: 'A Olhos de Falcão',
    baseHp: 9,
    ability:
      'Seus alvos alcançam até 1 lugar a mais: (1) atinge distância 1 ou 2; (2) atinge distância 2 ou 3.',
  },
  {
    id: 'sid',
    name: 'Dr. Sid',
    title: 'O Curandeiro do Saloon',
    baseHp: 8,
    ability:
      'No início do seu turno, escolha qualquer jogador (ou você mesmo) para ganhar +1 ponto de vida.',
  },
  {
    id: 'slab',
    name: 'Ceifador Slab',
    title: 'O Pistoleiro Letal',
    baseHp: 8,
    ability:
      'Uma vez por turno, pode gastar 1 Cerveja junto com um (1) ou (2) para causar 2 de dano ao mesmo alvo.',
  },
  {
    id: 'suzy',
    name: 'Suzana Lafayette',
    title: 'A Dama da Paz',
    baseHp: 8,
    ability:
      'Se no final do seu turno você não tiver nenhum dado (1) nem (2), ganha +2 pontos de vida.',
  },
  {
    id: 'sam',
    name: 'Abutre Sam',
    title: 'O Coveiro Sorridente',
    baseHp: 9,
    ability:
      'Cada vez que outro jogador for eliminado, você ganha +2 pontos de vida.',
  },
  {
    id: 'willy',
    name: 'Bento the Kid',
    title: 'O Gatilho Rápido',
    baseHp: 8,
    ability:
      'Você só precisa de 2 dados de Gatling (em vez de 3) para ativar a Metralhadora Gatling (1x por turno).',
  },
];
