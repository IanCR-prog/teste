import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import BlockPalette from './components/BlockPalette';
import ScriptingArea, { BlockRenderer } from './components/ScriptingArea';
import Simulator from './components/Simulator';
import { Block, GameMode, Lesson, Script, BlockType } from './types';
import { createNewBlock, PALETTE_BLOCKS, BLOCK_DEFINITIONS } from './constants';
import LessonSelection from './components/LessonSelection';
import ModeSelection from './components/ModeSelection';
import { produce } from 'immer';
import { LESSONS_BASICO, LESSONS_AVANCADO } from './lessons';
import { ArrowLeftIcon, SlidersHorizontalIcon } from './components/Icons';
import { useBlockInterpreter } from './hooks/useBlockInterpreter';

type AppView = 'MODE_SELECTION' | 'LESSON_SELECTION_BASICO' | 'LESSON_SELECTION_AVANCADO' | 'SIMULATOR';
export type ViewState = { scale: number; offsetX: number; offsetY: number };

const EMPTY_SCRIPT: Script = [];

// --- Custom Hook for State History and LocalStorage ---

const getInitialState = (lessonId: string, defaultScript: Script): Script => {
  try {
    const savedScript = localStorage.getItem(`gep-script-${lessonId}`);
    if (savedScript && savedScript !== 'undefined') {
      return JSON.parse(savedScript);
    }
  } catch (error) {
    console.error("Failed to load script from localStorage", error);
    localStorage.removeItem(`gep-script-${lessonId}`);
  }
  return defaultScript;
};

const saveState = (lessonId: string, script: Script) => {
  try {
    localStorage.setItem(`gep-script-${lessonId}`, JSON.stringify(script));
  } catch (error) {
    console.error("Failed to save script to localStorage", error);
  }
};

export const useScriptHistory = (lessonId: string, initialScript: Script) => {
  const [history, setHistory] = useState(() => ({
    past: [] as Script[],
    present: getInitialState(lessonId, initialScript),
    future: [] as Script[],
  }));

  // This effect re-initializes state when the lesson ID changes
  useEffect(() => {
    setHistory({
      past: [],
      present: getInitialState(lessonId, initialScript),
      future: [],
    });
  }, [lessonId, initialScript]);


  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const set = useCallback((newPresent: (draft: Script) => void) => {
    setHistory(currentHistory => {
      const newPresentState = produce(currentHistory.present, newPresent);
        
      if (JSON.stringify(newPresentState) === JSON.stringify(currentHistory.present)) {
        return currentHistory;
      }

      const newPast = [...currentHistory.past, currentHistory.present];
      saveState(lessonId, newPresentState);
      
      return {
        past: newPast,
        present: newPresentState,
        future: [],
      };
    });
  }, [lessonId]);
  
  const reset = useCallback((newPresent: Script) => {
    saveState(lessonId, newPresent);
     setHistory({
        past: [],
        present: newPresent,
        future: [],
      });
  }, [lessonId]);

  const undo = useCallback(() => {
    setHistory(currentHistory => {
      if (currentHistory.past.length === 0) return currentHistory;

      const previous = currentHistory.past[currentHistory.past.length - 1];
      const newPast = currentHistory.past.slice(0, currentHistory.past.length - 1);
      const newFuture = [currentHistory.present, ...currentHistory.future];
      
      saveState(lessonId, previous);

      return {
        past: newPast,
        present: previous,
        future: newFuture,
      };
    });
  }, [lessonId]);

  const redo = useCallback(() => {
    setHistory(currentHistory => {
      if (currentHistory.future.length === 0) return currentHistory;

      const next = currentHistory.future[0];
      const newFuture = currentHistory.future.slice(1);
      const newPast = [...currentHistory.past, currentHistory.present];
      
      saveState(lessonId, next);

      return {
        past: newPast,
        present: next,
        future: newFuture,
      };
    });
  }, [lessonId]);

  return { script: history.present, setScript: set, resetScript: reset, undo, redo, canUndo, canRedo };
};

// --- Helper Functions ---

// Recursive helper to find a block anywhere in the script tree
const findBlock = (blocks: Block[], id: string): Block | null => {
    for (const block of blocks) {
        if (block.id === id) return block;
        if (block.children) {
            const found = findBlock(block.children, id);
            if (found) return found;
        }
        if (block.params) {
            for (const key in block.params) {
                const paramValue = block.params[key];
                if (typeof paramValue === 'object' && paramValue !== null && 'id' in paramValue) {
                     const found = findBlock([paramValue as Block], id);
                     if (found) return found;
                }
            }
        }
    }
    return null;
};

// Recursive helper to check if childId is a descendant of parent block
const isDescendant = (parent: Block, childId: string): boolean => {
    if (parent.id === childId) return true;
    if (parent.children) {
        for (const child of parent.children) {
            if (isDescendant(child, childId)) return true;
        }
    }
    if (parent.params) {
        for (const key in parent.params) {
            const paramValue = parent.params[key];
            if (typeof paramValue === 'object' && paramValue !== null && 'id' in paramValue) {
                if (isDescendant(paramValue as Block, childId)) return true;
            }
        }
    }
    return false;
};

// Recursive helper to find the last block in a vertical chain.
const findLastInChain = (block: Block): Block => {
    const definition = BLOCK_DEFINITIONS[block.type];
    // A loop block is the end of its own vertical chain. The next block goes *after* it, not in its children.
    if (!block.children || block.children.length === 0 || definition.hasChildren) {
        return block;
    }
    // For standard blocks, the chain continues in the first child.
    return findLastInChain(block.children[0]);
};


const App: React.FC = () => {
    const [activeBlock, setActiveBlock] = useState<Block | null>(null);
    const [currentView, setCurrentView] = useState<AppView>('MODE_SELECTION');
    const [previousView, setPreviousView] = useState<AppView>('MODE_SELECTION');
    const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
    const [isHintVisible, setIsHintVisible] = useState(false);
    const [viewState, setViewState] = useState<ViewState>({ scale: 1, offsetX: 0, offsetY: 0 });
    const [variables, setVariables] = useState<string[]>(['minhaVariavel']);
    
    const { robotState, runScript, stopScript, reset, isRunning, logs, highlightedBlockId } = useBlockInterpreter();
    const { script, setScript, resetScript, undo, redo, canUndo, canRedo } = useScriptHistory(currentLesson?.id || 'sandbox', EMPTY_SCRIPT);

    const pointerRef = useRef({ x: 0, y: 0 });
    const pointerMoveHandlerRef = useRef<((e: PointerEvent) => void) | undefined>(undefined);

    const sensors = useSensors(
      useSensor(PointerSensor, {
        activationConstraint: {
          distance: 8,
        },
      }),
      useSensor(TouchSensor, {
        activationConstraint: {
          delay: 250,
          tolerance: 5,
        },
      })
    );
    
    const handleCreateVariable = (name: string) => {
        if (name && !variables.includes(name)) {
            setVariables(prev => [...prev, name]);
        }
    };

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const blockData = active.data.current?.block;
        if (blockData) {
            if (active.id.toString().startsWith('palette-')) {
                const newBlock = createNewBlock(blockData);
                // Assign first variable if block has a variable dropdown and no value is set
                const definition = BLOCK_DEFINITIONS[newBlock.type];
                if (definition.paramConfig?.varName?.type === 'dropdown' && variables.length > 0) {
                    if (!newBlock.params.varName) {
                        newBlock.params.varName = variables[0];
                    }
                }
                setActiveBlock(newBlock);
            } else {
                const foundBlock = findBlock(script, active.id as string);
                if (foundBlock) {
                    setActiveBlock(JSON.parse(JSON.stringify(foundBlock)));
                }
            }
        }
        
        pointerMoveHandlerRef.current = (e: PointerEvent) => {
            pointerRef.current = { x: e.clientX, y: e.clientY };
        };
        window.addEventListener('pointermove', pointerMoveHandlerRef.current);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveBlock(null);
        if (pointerMoveHandlerRef.current) {
            window.removeEventListener('pointermove', pointerMoveHandlerRef.current);
            pointerMoveHandlerRef.current = undefined;
        }

        const { active, over, delta } = event;
        if (!active || !over) return;

        const activeId = active.id as string;
        const isFromPalette = activeId.startsWith('palette-');
        const overData = over.data.current || {};
        const targetBlockId = overData.blockId;

        // Prevent dropping a block onto itself or its children.
        if (targetBlockId && !isFromPalette) {
            const originalBlock = findBlock(script, activeId);
            if (originalBlock && isDescendant(originalBlock, targetBlockId)) {
                return; // Invalid drop, so we do nothing to the state.
            }
        }

        setScript(draft => {
            let blockToMove: Block | null = null;
    
            // 1. Find and detach the block to move
            if (isFromPalette) {
                const newBlock = createNewBlock(active.data.current?.block);
                 // Assign first variable if block has a variable dropdown and no value is set
                const definition = BLOCK_DEFINITIONS[newBlock.type];
                if (definition.paramConfig?.varName?.type === 'dropdown' && variables.length > 0) {
                    if (!newBlock.params.varName) {
                        newBlock.params.varName = variables[0];
                    }
                }
                blockToMove = newBlock;
            } else {
                const findAndDetach = (container: Block[], id: string): Block | null => {
                    // Check direct children
                    const index = container.findIndex(b => b.id === id);
                    if (index > -1) {
                        return container.splice(index, 1)[0];
                    }
                    // Recurse
                    for (const block of container) {
                        if (block.children) {
                            const detached = findAndDetach(block.children, id);
                            if (detached) return detached;
                        }
                        if (block.params) {
                            for (const key in block.params) {
                                const paramValue = block.params[key];
                                if (typeof paramValue === 'object' && paramValue !== null && 'id' in paramValue && paramValue.id === id) {
                                    const detached = { ...paramValue } as Block;
                                    delete block.params[key];
                                    return detached;
                                }
                            }
                        }
                    }
                    return null;
                };
                // IMPORTANT: Deep clone the detached block to sever any Immer proxies and avoid bugs.
                const detached = findAndDetach(draft, activeId);
                if (detached) {
                    blockToMove = JSON.parse(JSON.stringify(detached));
                }
            }
    
            if (!blockToMove) return;
    
            // 2. Handle dropping in the trash
            if (over.id === 'trash-can') {
                return; // Block is already removed, so we're done.
            }
    
            // 3. Handle dropping on the canvas to create/move a stack
            if (over.id === 'scripting-area-dropzone') {
                 if (isFromPalette) {
                    const canvasRect = over.rect;
                    const pointer = pointerRef.current;
                    const relativeX = pointer.x - canvasRect.left;
                    const relativeY = pointer.y - canvasRect.top;
                    const canvasX = (relativeX - viewState.offsetX) / viewState.scale;
                    const canvasY = (relativeY - viewState.offsetY) / viewState.scale;
                    blockToMove.position = { x: canvasX, y: canvasY };
                } else {
                    const originalPosition = active.data.current?.block.position || { x: 0, y: 0 };
                    const canvasDeltaX = delta.x / viewState.scale;
                    const canvasDeltaY = delta.y / viewState.scale;
                    blockToMove.position = {
                        x: Math.max(0, originalPosition.x + canvasDeltaX),
                        y: Math.max(0, originalPosition.y + canvasDeltaY),
                    };
                }
                draft.push(blockToMove);
                return;
            }
    
            // 4. Handle snapping
            delete blockToMove.position; // Position is now controlled by its parent
            const paramKey = overData.paramKey;

            const insertRecursive = (blocks: Block[]): boolean => {
                for (let i = 0; i < blocks.length; i++) {
                    const block = blocks[i];
                    if (block.id === targetBlockId) {
                         // A. Dropping into a parameter input slot
                        if (paramKey) {
                            if (!block.params) block.params = {};
                            block.params[paramKey] = blockToMove!;
                            return true;
                        }
                        // B. Dropping into a C-shaped container (e.g., repeat block)
                        if (overData.isContainer) {
                            if (!block.children) block.children = [];
                            block.children.push(blockToMove!);
                            return true;
                        }
                        // C. Dropping to connect vertically (statement blocks)
                        const targetDef = BLOCK_DEFINITIONS[block.type];
                        if (targetDef.hasChildren) { // Dropped below a loop block
                            blocks.splice(i + 1, 0, blockToMove!);
                        } else { // Dropped below a standard block
                            const existingChain = block.children || [];
                            const lastOfMovingChain = findLastInChain(blockToMove!);
                            lastOfMovingChain.children = existingChain;
                            block.children = [blockToMove!];
                        }
                        return true;
                    }

                    if (block.children && insertRecursive(block.children)) return true;
                    if (block.params) {
                        for(const key in block.params) {
                            const paramValue = block.params[key];
                            if(typeof paramValue === 'object' && paramValue !== null && 'id' in paramValue) {
                                if(insertRecursive([paramValue as Block])) return true;
                            }
                        }
                    }
                }
                return false;
            };

            if (!insertRecursive(draft)) {
                // Failsafe: if insertion somehow fails, put the block back on the canvas.
                 blockToMove.position = { x: 50, y: 50 }; // Default position
                 draft.push(blockToMove);
            }
        });
    };
    
    const handleParamChange = (blockId: string, param: string, value: any) => {
        setScript(draft => {
            const update = (blocks: Block[]): boolean => {
                for (const b of blocks) {
                    if (b.id === blockId) {
                        b.params[param] = value;
                        return true;
                    }
                    if (b.children && update(b.children)) return true;
                    if (b.params) {
                         for(const key in b.params) {
                            const paramValue = b.params[key];
                            if(typeof paramValue === 'object' && paramValue !== null && 'id' in paramValue) {
                                if(update([paramValue as Block])) return true;
                            }
                        }
                    }
                }
                return false;
            };
            update(draft);
        });
    };

    const handleSelectMode = (mode: GameMode) => {
        setPreviousView(currentView);
        if (mode === GameMode.Sandbox) {
            const sandboxLesson = {
                id: 'sandbox',
                title: 'Sandbox',
                subtitle: 'Criação Livre',
                description: 'Use todos os blocos para criar o que quiser.',
                image: '',
                color: '#6b7280'
            };
            setCurrentLesson(sandboxLesson);
            resetScript([]); // Reset script and history for sandbox mode
            setCurrentView('SIMULATOR');
        } else if (mode === GameMode.Basico) {
            setCurrentView('LESSON_SELECTION_BASICO');
        } else {
            setCurrentView('LESSON_SELECTION_AVANCADO');
        }
    };
    
    const handleSelectLesson = (lesson: Lesson) => {
        setPreviousView(currentView);
        setCurrentLesson(lesson);
        
        let initialScript: Script = [];
        if (lesson.id !== 'sandbox') {
            const startBlockTemplate = PALETTE_BLOCKS.find(b => b.type === BlockType.START);
            if (startBlockTemplate) {
                 const startBlock = createNewBlock(startBlockTemplate);
                 startBlock.position = { x: 50, y: 50 };
                 initialScript = [startBlock];
            }
        }
        
        // This will either load from localStorage or set the initial script, and clear history.
        resetScript(getInitialState(lesson.id, initialScript));
        
        setCurrentView('SIMULATOR');
        setViewState({ scale: 1, offsetX: 0, offsetY: 0 }); // Reset view on new lesson
    };

    const handleReturn = () => {
        if (currentView === 'SIMULATOR' && currentLesson?.id === 'sandbox') {
            setCurrentView('MODE_SELECTION');
        } else {
            setCurrentView(previousView);
        }
    };

    const currentLessons = useMemo(() => {
        if (currentView === 'LESSON_SELECTION_BASICO') return LESSONS_BASICO;
        if (currentView === 'LESSON_SELECTION_AVANCADO') return LESSONS_AVANCADO;
        return [];
    }, [currentView]);

    const renderContent = () => {
        switch (currentView) {
            case 'MODE_SELECTION':
                return <ModeSelection onSelectMode={handleSelectMode} />;
            case 'LESSON_SELECTION_BASICO':
                return <LessonSelection mode={GameMode.Basico} lessons={currentLessons} onSelectLesson={handleSelectLesson} onBack={() => setCurrentView('MODE_SELECTION')} />;
            case 'LESSON_SELECTION_AVANCADO':
                 return <LessonSelection mode={GameMode.Avancado} lessons={currentLessons} onSelectLesson={handleSelectLesson} onBack={() => setCurrentView('MODE_SELECTION')} />;
            case 'SIMULATOR':
                if (!currentLesson) {
                    setCurrentView('MODE_SELECTION');
                    return null;
                }
                return (
                    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd} sensors={sensors}>
                        <div className="app-container">
                            <header style={{
                                padding: '12px 16px',
                                backgroundColor: 'white',
                                borderBottom: '1px solid var(--border-color)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexShrink: 0,
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <button onClick={handleReturn} className="icon-button" title="Voltar">
                                        <ArrowLeftIcon />
                                    </button>
                                    <div style={{
                                        backgroundColor: currentLesson.color || 'var(--background-tertiary)',
                                        color: 'white',
                                        padding: '6px 16px',
                                        borderRadius: '20px',
                                        fontWeight: 600,
                                        fontSize: '1rem'
                                    }}>
                                        {currentLesson.title}
                                    </div>
                                </div>
                                <div style={{flex: 1}} />
                                <button className="icon-button" title="Configurações">
                                    <SlidersHorizontalIcon />
                                </button>
                            </header>
                            <div className="main-content">
                                <div className="left-panel">
                                    <BlockPalette variables={variables} onCreateVariable={handleCreateVariable} />
                                </div>
                                <div className="middle-panel">
                                    <ScriptingArea
                                        script={script}
                                        variables={variables}
                                        onParamChange={handleParamChange}
                                        lesson={currentLesson}
                                        isHintVisible={isHintVisible}
                                        onCloseHint={() => setIsHintVisible(false)}
                                        viewState={viewState}
                                        setViewState={setViewState}
                                        highlightedBlockId={highlightedBlockId}
                                    />
                                </div>
                                <div className="right-panel">
                                    <Simulator 
                                      lesson={currentLesson}
                                      onShowHint={() => setIsHintVisible(true)}
                                      script={script}
                                      robotState={robotState}
                                      runScript={runScript}
                                      stopScript={stopScript}
                                      reset={reset}
                                      isRunning={isRunning}
                                      logs={logs}
                                      undo={undo}
                                      redo={redo}
                                      canUndo={canUndo}
                                      canRedo={canRedo}
                                    />
                                </div>
                            </div>
                        </div>
                        <DragOverlay>
                            {activeBlock ? (
                                <BlockRenderer
                                  block={activeBlock}
                                  variables={variables}
                                  onParamChange={() => {}}
                                  highlightedBlockId={null}
                                  isOverlay={true}
                                />
                              ) : null}
                        </DragOverlay>
                    </DndContext>
                );
            default:
                return <div>Error: Invalid View</div>
        }
    }

    return renderContent();
};

export default App;