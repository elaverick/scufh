// src/engine/Entity.ts

export abstract class Entity {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;

  constructor(
    id: string,
    name: string,
    x: number,
    y: number,
    width: number,
    height: number,
    visible: boolean = true
  ) {
    this.id = id;
    this.name = name;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.visible = visible;
  }
}