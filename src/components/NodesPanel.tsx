/**
 * Nodes Panel Component
 *
 * Displays available node types that can be dragged onto the canvas
 * Designed to be extensible - easy to add new node types
 */

import type { DragEvent } from 'react';
import { NodeType, type DraggableNodeType } from '../types';
import '../styles/NodesPanel.css';

/**
 * Available node types configuration
 * To add a new node type:
 * 1. Add the type to NodeType enum in types/index.ts
 * 2. Add a new entry here with type, label, icon, and description
 * 3. Create a new node component (like TextNode)
 * 4. Register it in nodeTypes in FlowBuilder
 */
const availableNodes: DraggableNodeType[] = [
  {
    type: NodeType.TEXT_MESSAGE,
    label: 'Message',
    icon: '💬',
    description: 'Send a text message'
  },
  // Future node types can be added here:
  // {
  //   type: NodeType.IMAGE_MESSAGE,
  //   label: 'Image',
  //   icon: '🖼️',
  //   description: 'Send an image'
  // },
];

interface NodesPanelProps {
  // No props needed currently, but keeping for future extensibility
}

const NodesPanel = ({}: NodesPanelProps) => {
  /**
   * Handles drag start event
   * Sets the node type in dataTransfer so it can be accessed on drop
   *
   * @param event - Drag event
   * @param nodeType - The type of node being dragged
   */
  const onDragStart = (event: DragEvent<HTMLDivElement>, nodeType: NodeType) => {
    // Store the node type for use in the drop handler
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="nodes-panel">
      {/* Panel Header */}
      <div className="panel-header">
        <h3 className="panel-title">Nodes</h3>
        <p className="panel-subtitle">Drag to add</p>
      </div>

      {/* Node Types Grid */}
      <div className="nodes-grid">
        {availableNodes.map((node) => (
          <div
            key={node.type}
            className="draggable-node"
            draggable
            onDragStart={(e) => onDragStart(e, node.type)}
          >
            <div className="node-icon-large">{node.icon}</div>
            <div className="node-info">
              <div className="node-label">{node.label}</div>
              <div className="node-description">{node.description}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Help Text */}
      <div className="panel-help">
        <p>💡 Drag a node onto the canvas to add it to your flow</p>
      </div>
    </aside>
  );
};

export default NodesPanel;
