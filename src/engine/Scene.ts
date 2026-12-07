// src/engine/Scene.ts
import type { Object } from './Object';

export interface SceneDefinition {
  id: string;
  name: string;
  backgroundUrl: string;
  width: number;  // The actual pixel width of the background image
  height: number; // The actual pixel height of the background image
  objects: Object[]; // List of interactive objects in the scene
  actors: Actor[];
}