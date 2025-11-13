# Feature Documentation

## Overview
This document provides detailed information about each feature implemented in the Chatbot Flow Builder.

## 1. Drag and Drop System

### Implementation Location
- `src/components/NodesPanel.tsx` - Drag source
- `src/components/FlowBuilder.tsx:95-125` - Drop handler

### How It Works
1. User grabs a node from the Nodes Panel
2. `onDragStart` stores node type in dataTransfer
3. User drags over canvas, `onDragOver` enables drop
4. User releases, `onDrop` creates new node at cursor position
5. Position is calculated using `screenToFlowPosition` for accurate placement

### Key Code
```typescript
const onDrop = useCallback((event: DragEvent<HTMLDivElement>) => {
  const type = event.dataTransfer.getData('application/reactflow');
  const position = reactFlowInstance.screenToFlowPosition({
    x: event.clientX,
    y: event.clientY,
  });
  const newNode = { id, type, position, data };
  setNodes((nds) => nds.concat(newNode));
}, [reactFlowInstance, nodes, setNodes]);
```

## 2. Node Connection System

### Implementation Location
- `src/components/FlowBuilder.tsx:69-87` - Connection handler
- `src/components/TextNode.tsx:27-46` - Handle components

### Features
- **Source Handle**: Right side of node, only ONE outgoing edge allowed
- **Target Handle**: Left side of node, MULTIPLE incoming edges allowed
- **Visual Feedback**: Handles highlight on hover

### Source Handle Constraint
When connecting from a source handle that already has a connection:
1. The existing connection is automatically removed
2. The new connection is created
3. Ensures only one outgoing edge per source

### Key Code
```typescript
const onConnect: OnConnect = useCallback((connection: Connection) => {
  const existingEdge = edges.find(
    (edge) => edge.source === connection.source &&
              edge.sourceHandle === connection.sourceHandle
  );
  if (existingEdge) {
    setEdges((eds) =>
      addEdge(connection, eds.filter((edge) => edge.id !== existingEdge.id))
    );
  } else {
    setEdges((eds) => addEdge(connection, eds));
  }
}, [edges, setEdges]);
```

## 3. Settings Panel

### Implementation Location
- `src/components/SettingsPanel.tsx`
- `src/components/FlowBuilder.tsx:133-141` - Node click handler

### Features
- **Auto-Show**: Appears when any node is clicked
- **Real-time Updates**: Text changes reflect immediately in the node
- **Back Navigation**: Returns to Nodes Panel
- **Auto-focus**: Textarea automatically focused for quick editing

### State Management
```typescript
const [selectedNode, setSelectedNode] = useState<Node<TextMessageData> | null>(null);

// Show settings panel
const onNodeClick = (event, node) => {
  setSelectedNode(node);
};

// Hide settings panel
const onPaneClick = () => {
  setSelectedNode(null);
};
```

## 4. Validation System

### Implementation Location
- `src/utils/validation.ts:8-50` - Core validation logic
- `src/components/SaveButton.tsx:25-38` - Validation trigger

### The Rule
**"If there are more than one nodes, then more than one node cannot have empty target handles."**

### Algorithm
```
1. If nodes.length <= 1: return VALID
2. Find all nodes with no incoming edges (empty targets)
3. If emptyTargetNodes.length > 1: return INVALID
4. Otherwise: return VALID
```

### Visual Examples

#### ✅ VALID: Single Node
```
[Node 1]
```
No connections needed when there's only one node.

#### ✅ VALID: Linear Flow
```
[Node 1] → [Node 2] → [Node 3]
```
Only Node 1 has empty target (it's the start).

#### ✅ VALID: Branching Flow
```
        ┌→ [Node 2]
[Node 1]┤
        └→ [Node 3]
```
Only Node 1 has empty target.

#### ❌ INVALID: Disconnected Nodes
```
[Node 1]    [Node 2]
```
Both nodes have empty targets - disconnected flow.

#### ❌ INVALID: Multiple Start Points
```
[Node 1] → [Node 3]
[Node 2] ↗
```
Node 1 and Node 2 both have empty targets.

### Key Code
```typescript
export const validateFlow = (nodes: Node[], edges: Edge[]): ValidationResult => {
  if (nodes.length <= 1) {
    return { isValid: true, message: 'Flow is valid!' };
  }

  const nodesWithEmptyTargets = nodes.filter(node => {
    const hasIncomingEdge = edges.some(edge => edge.target === node.id);
    return !hasIncomingEdge;
  });

  if (nodesWithEmptyTargets.length > 1) {
    return {
      isValid: false,
      message: `Cannot save Flow: ${nodesWithEmptyTargets.length} nodes have empty target handles.`
    };
  }

  return { isValid: true, message: 'Flow saved successfully!' };
};
```

## 5. Notification System

### Implementation Location
- `src/components/SaveButton.tsx:17-27` - State management
- `src/components/SaveButton.tsx:31-44` - Auto-hide effect

### Features
- **Success Toast**: Green notification with checkmark
- **Error Toast**: Red notification with warning icon
- **Auto-dismiss**: Disappears after 3 seconds
- **Smooth Animation**: Slides in from right

### Types of Notifications
1. **Success**: "Flow saved successfully!"
2. **Error**: "Cannot save Flow: X nodes have empty target handles. Please connect all nodes properly."

## 6. Visual Feedback

### Hover Effects
- **Nodes**: Shadow increases on hover
- **Handles**: Enlarges and glows on hover
- **Draggable Items**: Lifts up and highlights on hover
- **Buttons**: Changes color and elevates

### Selection States
- **Selected Node**: Blue border with shadow
- **Selected Edge**: Thicker and blue colored

### Animations
- **Node Addition**: Smooth appearance
- **Connection Creation**: Animated line drawing
- **Panel Transitions**: Smooth slide in/out
- **Toast Notifications**: Slide in from right

## 7. Responsive Design

### Breakpoints
- **Desktop**: Full layout (> 768px)
- **Tablet**: Slightly narrower panels (640px - 768px)
- **Mobile**: Stacked layout (< 640px)

### Responsive Features
- **Panels**: Adjust width on smaller screens
- **Save Button**: Repositions for mobile
- **Canvas**: Always fills available space
- **Touch Support**: Works on touch devices

## 8. Type Safety

### Type Definitions (`src/types/index.ts`)

#### Node Types
```typescript
export const NodeType = {
  TEXT_MESSAGE: 'textMessage',
} as const;
```

#### Data Interfaces
```typescript
export interface TextMessageData {
  text: string;
}

export type TextMessageNode = Node<TextMessageData>;
```

#### Component Props
```typescript
interface SettingsPanelProps {
  selectedNode: Node<TextMessageData>;
  onNodeTextChange: (nodeId: string, newText: string) => void;
  onClose: () => void;
}
```

### Benefits
- Compile-time error checking
- Better IDE autocomplete
- Prevents runtime errors
- Self-documenting code

## 9. Code Organization

### Component Hierarchy
```
App
└── FlowBuilder (Main Container)
    ├── ReactFlow (Canvas)
    │   └── TextNode (Multiple instances)
    ├── NodesPanel | SettingsPanel (Conditional)
    └── SaveButton
```

### State Flow
```
FlowBuilder
├── nodes (useState) → Passed to ReactFlow
├── edges (useState) → Passed to ReactFlow
├── selectedNode (useState) → Passed to SettingsPanel
└── reactFlowInstance (useRef) → Used for position calculations
```

## 10. Performance Optimizations

### React.memo
All node components wrapped with `memo` to prevent unnecessary re-renders:
```typescript
export default memo(TextNode);
```

### useCallback
Event handlers wrapped to maintain referential equality:
```typescript
const onConnect = useCallback((connection) => {
  // Handler logic
}, [edges, setEdges]);
```

### Debounced Updates
Text changes update state immediately but React batches updates automatically.

## 11. Accessibility

### Keyboard Navigation
- Focus visible on all interactive elements
- Tab order follows logical flow

### ARIA Labels
```typescript
<button
  className="back-button"
  onClick={onClose}
  aria-label="Back to nodes panel"
>
```

### Visual Feedback
- High contrast colors
- Clear hover states
- Visible focus indicators

## 12. Error Handling

### Build-time Errors
- TypeScript catches type errors
- Vite shows clear error messages

### Runtime Errors
- React Flow handles malformed nodes gracefully
- Validation prevents invalid states

### User Errors
- Clear error messages
- Helpful guidance text
- Visual indicators of issues

## Feature Matrix

| Feature | Status | Location | Tests |
|---------|--------|----------|-------|
| Drag & Drop | ✅ Complete | FlowBuilder.tsx:95-125 | Manual |
| Node Connections | ✅ Complete | FlowBuilder.tsx:69-87 | Manual |
| Settings Panel | ✅ Complete | SettingsPanel.tsx | Manual |
| Validation | ✅ Complete | validation.ts:8-50 | Manual |
| Notifications | ✅ Complete | SaveButton.tsx | Manual |
| Responsive UI | ✅ Complete | All CSS files | Manual |
| TypeScript | ✅ Complete | All .tsx/.ts files | Build |
| Accessibility | ✅ Complete | All components | Manual |

## Future Enhancements

Potential features to add:
1. **Undo/Redo** - Command pattern for history
2. **Node Templates** - Pre-configured node sets
3. **Export/Import** - Save flows as JSON
4. **Keyboard Shortcuts** - Power user features
5. **Zoom Controls** - Better for large flows
6. **Mini Map** - Overview of entire flow
7. **Node Search** - Find nodes by content
8. **Collaborative Editing** - Real-time multi-user
9. **Version History** - Track changes over time
10. **Custom Themes** - Light/dark mode
