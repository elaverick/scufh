// src/engine/Renderer.ts
import * as PIXI from 'pixi.js';
import { EventBus } from './EventBus';
import type { SceneDefinition } from './Scene';

// 1. Tell TypeScript about our global debug flag
declare global {
  interface Window {
    __SCUFH_DEBUG__: boolean;
  }
}

// Default to true while we are building!
window.__SCUFH_DEBUG__ = true;

// --- ENVIRONMENT DETECTION ---
if (import.meta.env.DEV) {
  // We are in 'npm run dev' mode. Default to true, allow toggling.
  window.__SCUFH_DEBUG__ = true;
  console.log("%c[SCUFH] Debug Mode Enabled. Toggle with window.__SCUFH_DEBUG__", "color: #55ff55");
} else {
  // We are in production mode. Lock the variable permanently to false.
  Object.defineProperty(window, '__SCUFH_DEBUG__', {
    value: false,
    writable: false,      // Cannot be reassigned
    configurable: false   // Cannot be deleted or re-defined
  });
}

export class EngineRenderer {
  private app: PIXI.Application;
  private container: HTMLElement;
  private worldContainer: PIXI.Container; 
  private currentScene?: SceneDefinition;

  // Debug Drag State
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private cameraStartX = 0;
  private cameraStartY = 0;

  constructor(containerElement: HTMLElement) {
    this.container = containerElement;
    this.app = new PIXI.Application();
    this.worldContainer = new PIXI.Container();
  }

  public async init() {
    await this.app.init({ 
      background: '#000000', 
      resizeTo: this.container 
    });

    this.container.appendChild(this.app.canvas);
    this.app.stage.addChild(this.worldContainer);

    // Initialize our drag-to-pan listener
    this.setupDebugTools();
  }

  public async loadScene(scene: SceneDefinition) {
    this.currentScene = scene;
    this.worldContainer.removeChildren();

    const bgTexture = await PIXI.Assets.load(scene.backgroundUrl);
    const bgSprite = new PIXI.Sprite(bgTexture);
    this.worldContainer.addChild(bgSprite);

    // Swap the old renderSceneObjects for the new universal entity renderer
    this.renderEntities();

    this.setCameraPosition(0, 0);
  }

  public setCameraPosition(targetX: number, targetY: number) {
    if (!this.currentScene) return;

    const screenWidth = this.app.canvas.width;
    const screenHeight = this.app.canvas.height;

    const maxScrollX = Math.max(0, this.currentScene.width - screenWidth);
    const maxScrollY = Math.max(0, this.currentScene.height - screenHeight);

    const clampedX = Math.max(0, Math.min(targetX, maxScrollX));
    const clampedY = Math.max(0, Math.min(targetY, maxScrollY));

    this.worldContainer.x = -clampedX;
    this.worldContainer.y = -clampedY;
  }

  private setupDebugTools() {
    this.app.stage.eventMode = 'static';
    this.app.stage.hitArea = new PIXI.Rectangle(0, 0, window.innerWidth, window.innerHeight);

    this.app.stage.on('pointerdown', (e) => {
      if (!window.__SCUFH_DEBUG__) return;
      
      this.isDragging = true;
      this.dragStartX = e.global.x;
      this.dragStartY = e.global.y;
      
      this.cameraStartX = -this.worldContainer.x;
      this.cameraStartY = -this.worldContainer.y;
    });

    this.app.stage.on('pointermove', (e) => {
      if (!this.isDragging || !window.__SCUFH_DEBUG__) return;
      
      const deltaX = e.global.x - this.dragStartX;
      const deltaY = e.global.y - this.dragStartY;
      
      this.setCameraPosition(this.cameraStartX - deltaX, this.cameraStartY - deltaY);
    });

    const onDragEnd = () => { this.isDragging = false; };
    this.app.stage.on('pointerup', onDragEnd);
    this.app.stage.on('pointerupoutside', onDragEnd);
  }

  // --- NEW UNIVERSAL ENTITY RENDERING ---

  private renderEntities() {
    if (!this.currentScene) return;

    // Safely loop through objects if they exist
    if (this.currentScene.objects) {
      this.currentScene.objects.forEach(obj => this.createInteractiveSprite(obj));
    }

    // Safely loop through actors if they exist
    if (this.currentScene.actors) {
      this.currentScene.actors.forEach(actor => this.createInteractiveSprite(actor));
    }
  }

  // We use a structural type here so it accepts anything derived from Entity that has a color
  private createInteractiveSprite(entity: { id: string, name: string, x: number, y: number, width: number, height: number, visible: boolean, color?: number }) {
    // Replaces the old sceneGraphic check. If it's an inventory item, visible is false.
    if (entity.visible === false) return;

    const sprite = new PIXI.Graphics();
    sprite.rect(0, 0, entity.width, entity.height);
    
    // Provide a fallback color just in case an entity is missing one
    sprite.fill(entity.color !== undefined ? entity.color : 0xff00ff);
    
    sprite.x = entity.x;
    sprite.y = entity.y;

    sprite.eventMode = 'static';
    sprite.cursor = 'pointer';

    sprite.on('pointerenter', () => EventBus.emit('SCENE_HOVER_ENTER', entity.name));
    sprite.on('pointerleave', () => EventBus.emit('SCENE_HOVER_LEAVE'));
    sprite.on('pointerdown', (e) => {
      e.stopPropagation(); 
      EventBus.emit('SCENE_OBJECT_CLICKED', entity.name);
    });

    this.worldContainer.addChild(sprite);
  }
}