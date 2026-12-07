// src/engine/Object.ts
import { Entity } from './Entity';

export class Object extends Entity {
  color: number;

  constructor(
    id: string,
    name: string,
    x: number,
    y: number,
    width: number,
    height: number,
    color: number,
    visible: boolean = true
  ) {
    super(id, name, x, y, width, height, visible);
    this.color = color;
  }
}