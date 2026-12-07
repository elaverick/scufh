// src/engine/Actor.ts
import { Entity } from './Entity';

export class Actor extends Entity {
  color: number;
  direction: string;

  constructor(
    id: string,
    name: string,
    x: number,
    y: number,
    width: number,
    height: number,
    color: number,
    direction: string = 'down',
    visible: boolean = true
  ) {
    super(id, name, x, y, width, height, visible);
    this.color = color;
    this.direction = direction;
  }
}