import { Block, BlockCategory, BlockType } from './types';
import { v4 as uuidv4 } from 'uuid';

interface BlockParamConfig {
  type: 'dropdown' | 'input';
  options?: string[];
}

interface BlockDefinition {
  label: string;
  color: string;
  params?: { [key: string]: any };
  paramConfig?: { [key: string]: BlockParamConfig };
  category: BlockCategory;
  hasChildren?: boolean;
  isReporter?: boolean;
  isBoolean?: boolean;
}

export const BLOCK_DEFINITIONS: Record<string, BlockDefinition> = {
  // Events
  [BlockType.START]: {
    label: 'quando executar',
    color: 'var(--block-events)',
    category: BlockCategory.Events,
  },
  [BlockType.WHEN_OBSTACLE_DETECTED]: {
    label: 'quando obstáculo detectado',
    color: 'var(--block-events)',
    category: BlockCategory.Events,
  },
  // Movement
  [BlockType.MOVE_FORWARD]: {
    label: 'mover para frente {} passos',
    color: 'var(--block-movement)',
    params: { steps: 10 },
    category: BlockCategory.Movement,
  },
  [BlockType.MOVE_BACKWARD]: {
    label: 'mover para trás {} passos',
    color: 'var(--block-movement)',
    params: { steps: 10 },
    category: BlockCategory.Movement,
  },
  [BlockType.TURN_LEFT]: {
    label: 'gire ↺ {} graus',
    color: 'var(--block-movement)',
    params: { degrees: 90 },
    category: BlockCategory.Movement,
  },
  [BlockType.TURN_RIGHT]: {
    label: 'gire ↻ {} graus',
    color: 'var(--block-movement)',
    params: { degrees: 90 },
    category: BlockCategory.Movement,
  },
  [BlockType.MOVE_FOR_SECONDS]: {
    label: 'mover para frente por {} seg',
    color: 'var(--block-movement)',
    params: { seconds: 2 },
    category: BlockCategory.Movement,
  },
  [BlockType.SET_MOTOR_POWER]: {
    label: 'definir potência do motor {} %',
    color: 'var(--block-movement)',
    params: { power: 75 },
    category: BlockCategory.Movement,
  },
  [BlockType.STOP_MOVING]: {
    label: 'parar de mover',
    color: 'var(--block-movement)',
    category: BlockCategory.Movement,
  },
  [BlockType.TOGGLE_TRAIL]: {
    label: 'ativar/desativar rastro',
    color: 'var(--block-movement)',
    category: BlockCategory.Movement,
  },
  // Control
  [BlockType.WAIT]: {
    label: 'espere {} segundos',
    color: 'var(--block-control)',
    params: { seconds: 1 },
    category: BlockCategory.Control,
  },
  [BlockType.REPEAT]: {
    label: 'repita {} vezes',
    color: 'var(--block-control)',
    params: { times: 4 },
    category: BlockCategory.Control,
    hasChildren: true,
  },
  [BlockType.FOREVER]: {
    label: 'para sempre',
    color: 'var(--block-control)',
    category: BlockCategory.Control,
    hasChildren: true,
  },
  [BlockType.REPEAT_UNTIL]: {
    label: 'repita até que {}',
    color: 'var(--block-control)',
    params: { condition: null },
    category: BlockCategory.Control,
    hasChildren: true,
  },
  // Logging
  [BlockType.PRINT]: {
    label: 'imprimir {}',
    color: 'var(--block-logging)',
    params: { message: 'Hello' },
    category: BlockCategory.Logging,
  },
  // Variables
  [BlockType.SET_VARIABLE]: {
      label: 'definir {} para {}',
      color: 'var(--block-variables)',
      params: { varName: 'minhaVariavel', value: 10 },
      paramConfig: { varName: { type: 'dropdown' } },
      category: BlockCategory.Variables,
  },
  [BlockType.CHANGE_VARIABLE]: {
    label: 'alterar {} por {}',
    color: 'var(--block-variables)',
    params: { varName: 'minhaVariavel', value: 1 },
    paramConfig: { varName: { type: 'dropdown' } },
    category: BlockCategory.Variables,
  },
  [BlockType.GET_VARIABLE]: {
      label: 'obter {}',
      color: 'var(--block-variables)',
      params: { varName: 'minhaVariavel' },
      paramConfig: { varName: { type: 'dropdown' } },
      category: BlockCategory.Variables,
      isReporter: true,
  },
  // Maths
  [BlockType.ADD]: {
      label: '{} + {}',
      color: 'var(--block-maths)',
      params: { a: 1, b: 2 },
      category: BlockCategory.Maths,
      isReporter: true,
  },
  [BlockType.SUBTRACT]: {
      label: '{} - {}',
      color: 'var(--block-maths)',
      params: { a: 5, b: 3 },
      category: BlockCategory.Maths,
      isReporter: true,
  },
  [BlockType.MULTIPLY]: {
      label: '{} * {}',
      color: 'var(--block-maths)',
      params: { a: 2, b: 4 },
      category: BlockCategory.Maths,
      isReporter: true,
  },
  [BlockType.DIVIDE]: {
      label: '{} / {}',
      color: 'var(--block-maths)',
      params: { a: 10, b: 2 },
      category: BlockCategory.Maths,
      isReporter: true,
  },
  [BlockType.RANDOM_NUMBER]: {
      label: 'número aleatório de {} a {}',
      color: 'var(--block-maths)',
      params: { from: 1, to: 10 },
      category: BlockCategory.Maths,
      isReporter: true,
  },
  [BlockType.COMPARISON]: {
      label: '{} {} {}',
      color: 'var(--block-maths)',
      params: { a: 1, operator: '=', b: 10 },
      paramConfig: { operator: { type: 'dropdown', options: ['=', '≠', '>', '<', '≥', '≤'] } },
      category: BlockCategory.Maths,
      isReporter: true,
      isBoolean: true,
  },
};

export const PALETTE_BLOCKS: Block[] = Object.entries(BLOCK_DEFINITIONS).map(
  ([type, def]) => ({
    id: `palette-${type}`,
    type: type as BlockType,
    category: def.category,
    params: def.params ? { ...def.params } : {},
    children: def.hasChildren ? [] : undefined,
  })
);

// Utility to create a new block instance from palette data
export const createNewBlock = (paletteBlock: Block): Block => {
    const definition = BLOCK_DEFINITIONS[paletteBlock.type];
    const newBlock: Block = {
        ...paletteBlock,
        id: `script-${uuidv4()}`,
        children: definition.hasChildren ? [] : undefined,
        params: {},
    };

    // Deep copy default params, creating new block instances for reporter defaults
    if (definition.params) {
        Object.entries(definition.params).forEach(([key, value]) => {
            if (typeof value === 'object' && value !== null && value.id) {
                newBlock.params[key] = createNewBlock(value as Block);
            } else {
                newBlock.params[key] = value;
            }
        });
    }

    return newBlock;
};


export const ROBOT_DEFAULTS = {
  SPEED: 10, // units per second
  ROTATION_SPEED: Math.PI * 2, // 360 degrees per second
};

export const GRID_SIZE = 40;