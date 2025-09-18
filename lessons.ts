import { Lesson } from './types';

export const LESSONS_BASICO: Lesson[] = [
  { 
    id: 'b1', 
    title: 'Primeiros Passos', 
    subtitle: 'Movimento para Frente', 
    description: 'Aprenda o conceito mais fundamental: mover o robô para frente. Use o bloco "mover para frente" para alcançar a linha de chegada.', 
    image: 'https://placehold.co/600x300/4c97ff/ffffff?text=Básico+1', 
    color: '#4c97ff' 
  },
  { 
    id: 'b2', 
    title: 'Marcha à Ré', 
    subtitle: 'Movimento para Trás', 
    description: 'Agora vamos aprender a andar para trás. Use o bloco "mover para trás" para estacionar o robô em sua vaga.', 
    image: 'https://placehold.co/600x300/4c97ff/ffffff?text=Básico+2', 
    color: '#4c97ff' 
  },
  { 
    id: 'b3', 
    title: 'Curva de 90 Graus', 
    subtitle: 'Virando à Direita', 
    description: 'Navegar não é só ir reto. Aprenda a usar o bloco "gire ↻" para fazer uma curva perfeita e seguir o caminho.', 
    image: 'https://placehold.co/600x300/38c172/ffffff?text=Básico+3', 
    color: '#38c172' 
  },
  { 
    id: 'b4', 
    title: 'Caminho Alternativo', 
    subtitle: 'Virando à Esquerda', 
    description: 'Complete sua habilidade de rotação aprendendo a virar para a esquerda com o bloco "gire ↺".', 
    image: 'https://placehold.co/600x300/38c172/ffffff?text=Básico+4', 
    color: '#38c172' 
  },
  { 
    id: 'b5', 
    title: 'Quadrado Perfeito', 
    subtitle: 'Combinando Movimentos', 
    description: 'Combine movimentos de avanço e rotação para desenhar um quadrado com o robô.', 
    image: 'https://placehold.co/600x300/ffbf00/333333?text=Básico+5', 
    color: '#ffbf00' 
  },
  { 
    id: 'b6', 
    title: 'Sinal Vermelho', 
    subtitle: 'Usando a Espera', 
    description: 'Aprenda a usar o bloco "espere" para pausar as ações do robô. A precisão no tempo é a chave!', 
    image: 'https://placehold.co/600x300/e3342f/ffffff?text=Básico+6', 
    color: '#e3342f' 
  },
  { 
    id: 'b7', 
    title: 'Dança dos Blocos', 
    subtitle: 'Introdução ao Loop "Repita"', 
    description: 'Descubra o poder dos loops! Use o bloco "repita" para criar uma sequência de dança sem precisar adicionar os mesmos blocos várias vezes.', 
    image: 'https://placehold.co/600x300/9561e2/ffffff?text=Básico+7', 
    color: '#9561e2' 
  },
  { 
    id: 'b8', 
    title: 'Patrulha Infinita', 
    subtitle: 'Loop "Para Sempre"', 
    description: 'Faça o robô patrulhar uma área continuamente usando o loop "para sempre".', 
    image: 'https://placehold.co/600x300/9561e2/ffffff?text=Básico+8', 
    color: '#9561e2'
  },
  {
    id: 'b9',
    title: 'Olá, Mundo!',
    subtitle: 'Usando o Console',
    description: 'Aprenda a enviar mensagens do seu robô para o console usando o bloco "imprimir".',
    image: 'https://placehold.co/600x300/9966ff/ffffff?text=Básico+9',
    color: '#9966ff'
  },
  {
    id: 'b10',
    title: 'Desenhando no Chão',
    subtitle: 'Deixando um Rastro',
    description: 'Use o novo bloco de rastro para desenhar o caminho que o robô faz. Tente desenhar uma forma simples!',
    image: 'https://placehold.co/600x300/ff7f24/ffffff?text=Básico+10',
    color: '#ff7f24'
  }
];


export const LESSONS_AVANCADO: Lesson[] = [
  { 
    id: 'a1', 
    title: 'Labirinto Simples', 
    subtitle: 'Sequenciamento Avançado', 
    description: 'Planeje uma sequência mais longa de movimentos e curvas para guiar o robô através de um labirinto simples.', 
    image: 'https://placehold.co/600x300/4c97ff/ffffff?text=Avançado+1', 
    color: '#4c97ff' 
  },
  { 
    id: 'a2', 
    title: 'O Desafio da Escada', 
    subtitle: 'Loops Aninhados', 
    description: 'Aprenda a colocar um loop "repita" dentro de outro para criar padrões complexos, como subir uma escada.', 
    image: 'https://placehold.co/600x300/38c172/ffffff?text=Avançado+2', 
    color: '#38c172' 
  },
  { 
    id: 'a3', 
    title: 'Controle de Velocidade', 
    subtitle: 'Potência do Motor', 
    description: 'Use o bloco "definir potência do motor" para controlar a velocidade do robô. Tente passar por uma seção rápida e uma lenta.', 
    image: 'https://placehold.co/600x300/e3342f/ffffff?text=Avançado+3', 
    color: '#e3342f' 
  },
  { 
    id: 'a4', 
    title: 'Fuga do Labirinto', 
    subtitle: 'Lógica e Sensores', 
    description: 'Use o bloco "quando obstáculo detectado" para criar um robô que reage ao ambiente e encontra a saída de um labirinto.', 
    image: 'https://placehold.co/600x300/5cb712/ffffff?text=Avançado+4', 
    color: '#5cb712' 
  },
  { 
    id: 'a5', 
    title: 'Arte Robótica', 
    subtitle: 'Criando Padrões com Rastro', 
    description: 'Combine loops, curvas e o bloco de rastro para criar desenhos geométricos complexos no chão do simulador.', 
    image: 'https://placehold.co/600x300/ff7f24/ffffff?text=Avançado+5', 
    color: '#ff7f24' 
  },
  { 
    id: 'a6', 
    title: 'Missão de Entrega', 
    subtitle: 'Precisão e Tempo', 
    description: 'Navegue até um ponto, use o bloco "espere" para simular uma entrega e retorne à base. O tempo é crucial!', 
    image: 'https://placehold.co/600x300/ffbf00/333333?text=Avançado+6', 
    color: '#ffbf00' 
  },
  { 
    id: 'a7', 
    title: 'Dança Sincronizada', 
    subtitle: 'Ritmo com Loops e Espera', 
    description: 'Crie uma coreografia complexa usando loops "repita" e pausas estratégicas com o bloco "espere".', 
    image: 'https://placehold.co/600x300/9561e2/ffffff?text=Avançado+7', 
    color: '#9561e2' 
  },
  {
    id: 'a8',
    title: 'Seguidor de Parede',
    subtitle: 'Lógica Condicional',
    description: 'Programe o robô para seguir uma parede usando o sensor de obstáculo, virando sempre que encontrar uma.',
    image: 'https://placehold.co/600x300/5cb712/ffffff?text=Avançado+8',
    color: '#5cb712'
  },
  {
    id: 'a9',
    title: 'Otimização de Código',
    subtitle: 'Refatorando com Loops',
    description: 'Receba um código longo e repetitivo e o otimize usando o mínimo de blocos possível, aplicando o conceito de loops.',
    image: 'https://placehold.co/600x300/9966ff/ffffff?text=Avançado+9',
    color: '#9966ff'
  },
  {
    id: 'a10',
    title: 'Desafio Final',
    subtitle: 'Juntando Tudo',
    description: 'Um desafio complexo que exigirá o uso de loops, condicionais, controle de motor e movimentos precisos para ser concluído.',
    image: 'https://placehold.co/600x300/111827/ffffff?text=Avançado+10',
    color: '#111827'
  }
];
