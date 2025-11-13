/**
 * Custom Text Message Node Component
 *
 * This component represents a message node in the chatbot flow
 * It displays the message text and has handles for connections
 */

import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import type { TextMessageData } from '../types';
import '../styles/TextNode.css';

/**
 * TextNode Component
 *
 * Features:
 * - Displays message icon and text
 * - Has a target handle (left) for incoming connections
 * - Has a source handle (right) for outgoing connections
 * - Source handle can only have ONE outgoing connection (enforced by React Flow)
 *
 * @param data - Contains the text message to display
 * @param selected - Boolean indicating if this node is currently selected
 */
const TextNode = ({ data, selected }: NodeProps<TextMessageData>) => {
  return (
    <div className={`text-node ${selected ? 'selected' : ''}`}>
      {/* Target Handle - LEFT side - for incoming connections */}
      {/* Can have multiple incoming connections */}
      <Handle
        type="target"
        position={Position.Left}
        id="target"
        className="node-handle target-handle"
      />

      {/* Node Header */}
      <div className="node-header">
        <span className="node-icon">💬</span>
        <span className="node-title">Send Message</span>
      </div>

      {/* Node Body - Display the message text */}
      <div className="node-body">
        <p className="node-text">{data.text || 'Enter message text...'}</p>
      </div>

      {/* Source Handle - RIGHT side - for outgoing connections */}
      {/* Can only have ONE outgoing connection (React Flow default) */}
      <Handle
        type="source"
        position={Position.Right}
        id="source"
        className="node-handle source-handle"
      />
    </div>
  );
};

// Use memo to prevent unnecessary re-renders
// Only re-render when data or selected state changes
export default memo(TextNode);
