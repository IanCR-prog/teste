import * as THREE from 'three';

export enum GameMode {
  Basico = 'Basico',
  Avancado = 'Avancado',
  Sandbox = 'Sandbox',
}

export enum BlockCategory {
  Events = 'Events',
  Movement = 'Movement',
  Control = 'Control',
  Sensors = 'Sensors',
  Logging = 'Logging',
  Variables = 'Variables',
  Maths = 'Maths',
}

export enum BlockType {
  // Events
  START = 'START',
  WHEN_OBSTACLE_DETECTED = 'WHEN_OBSTACLE_DETECTED',
  // Movement
  MOVE_FORWARD = 'MOVE_FORWARD',
  MOVE_BACKWARD = 'MOVE_BACKWARD',
  TURN_LEFT = 'TURN_LEFT',
  TURN_RIGHT = 'TURN_RIGHT',
  MOVE_FOR_SECONDS = 'MOVE_FOR_SECONDS',
  SET_MOTOR_POWER = 'SET_MOTOR_POWER',
  STOP_MOVING = 'STOP_MOVING',
  TOGGLE_TRAIL = 'TOGGLE_TRAIL',
  // Control
  WAIT = 'WAIT',
  REPEAT = 'REPEAT',
  FOREVER = 'FOREVER',
  REPEAT_UNTIL = 'REPEAT_UNTIL',
  // Logging
  PRINT = 'PRINT',
  // Variables
  SET_VARIABLE = 'SET_VARIABLE',
  CHANGE_VARIABLE = 'CHANGE_VARIABLE',
  GET_VARIABLE = 'GET_VARIABLE',
  // Maths
  ADD = 'ADD',
  SUBTRACT = 'SUBTRACT',
  MULTIPLY = 'MULTIPLY',
  DIVIDE = 'DIVIDE',
  RANDOM_NUMBER = 'RANDOM_NUMBER',
  COMPARISON = 'COMPARISON',
}

export interface Block {
  id: string;
  type: BlockType;
  category: BlockCategory;
  params: { [key: string]: any };
  children?: Block[];
  position?: { x: number; y: number };
}

export interface RobotState {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  trail: THREE.Vector3[];
}

export type Script = Block[];

export interface Lesson {
  id:string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  color: string;
}