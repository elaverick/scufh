// src/App.ts
import { defineComponent, ref, onMounted, computed, onUnmounted } from 'vue';
import { EngineRenderer } from './engine/Renderer';
import { EventBus } from './engine/EventBus';
import { Object } from './engine/Object';
import { Actor } from './engine/Actor';

export default defineComponent({
  name: 'App',
  setup() {
    const pixiContainer = ref<HTMLElement | null>(null);
    let engine: EngineRenderer | null = null;

    const verbs = ref([
      { id: 'give', label: 'Give' }, { id: 'pickup', label: 'Pick up' }, { id: 'use', label: 'Use' },
      { id: 'open', label: 'Open' }, { id: 'look', label: 'Look at' }, { id: 'push', label: 'Push' },
      { id: 'close', label: 'Close' }, { id: 'talk', label: 'Talk to' }, { id: 'pull', label: 'Pull' }
    ]);

    // Our inventory now strictly uses the Object interface
    const inventory = ref<Object[]>([
      new Object('rubber_chicken', 'Rubber Chicken', 0, 0, 0, 0, 0, false),
      new Object('map', 'Map', 0, 0, 0, 0, 0, false)
    ]);

    const activeVerb = ref<{ id: string, label: string } | null>(null);
    const activeTarget = ref<string | null>(null);

    const currentSentence = computed(() => {
      let sentence = activeVerb.value ? activeVerb.value.label : '';
      if (activeTarget.value) sentence += sentence ? ` ${activeTarget.value}` : activeTarget.value;
      return sentence;
    });

    const selectVerb = (verb: any) => { activeVerb.value = verb; };
    const selectObject = (object: Object) => { // Strictly typed as Object
      if (!activeVerb.value) activeVerb.value = verbs.value.find(v => v.id === 'look') || null;
      activeTarget.value = object.name;
    };

    const handleHoverEnter = (objectName: string) => { activeTarget.value = objectName; };
    const handleHoverLeave = () => { activeTarget.value = null; };
    const handleObjectClick = (objectName: string) => {
      if (activeVerb.value) {
        console.log(`EXECUTING ACTION: ${activeVerb.value.label} ${objectName}`);
        activeVerb.value = null; 
        activeTarget.value = null;
      } else {
        console.log(`EXECUTING ACTION: Walk to ${objectName}`);
      }
    };

    onMounted(async () => {
      EventBus.on('SCENE_HOVER_ENTER', handleHoverEnter);
      EventBus.on('SCENE_HOVER_LEAVE', handleHoverLeave);
      EventBus.on('SCENE_OBJECT_CLICKED', handleObjectClick);

      if (pixiContainer.value) {
        engine = new EngineRenderer(pixiContainer.value);
        await engine.init();

        // Pass the Monolith dynamically into the scene!
        await engine.loadScene({
          id: 'scumm_bar',
          name: 'The SCUMM Bar',
          backgroundUrl: '/test-bg.png', 
          width: 3608, 
          height: 985,
          objects: [
            // id, name, x, y, width, height, color
            new Object('monolith', 'Mysterious Monolith', 800, 300, 100, 150, 0x8800ff),
            new Object('red_barrel', 'Red Barrel', 200, 500, 80, 120, 0xff0000)
          ],
          // We also have an actors array for characters
          actors: [
            // id, name, x, y, width, height, color, direction
            new Actor('guybrush', 'Guybrush Threepwood', 400, 450, 60, 180, 0x00ff00, 'right')
          ]
        });
      }
    });

    onUnmounted(() => {
      EventBus.off('SCENE_HOVER_ENTER', handleHoverEnter);
      EventBus.off('SCENE_HOVER_LEAVE', handleHoverLeave);
      EventBus.off('SCENE_OBJECT_CLICKED', handleObjectClick);
    });

    return { pixiContainer, verbs, inventory, currentSentence, activeVerb, selectVerb, selectObject };
  }
});