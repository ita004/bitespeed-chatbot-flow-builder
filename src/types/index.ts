/**
 * Type definitions for the Chatbot Flow Builder
 * These types ensure type safety across the application
 */

import type { Node } from 'reactflow';

/**
 * Node type constants
 * Extensible design - easy to add new node types in the future
 */
export const NodeType = {
  TEXT_MESSAGE: 'textMessage',
  // Future node types can be added here:
  // IMAGE_MESSAGE: 'imageMessage',
  // BUTTON_MESSAGE: 'buttonMessage',
  // etc.
} as const;

export type NodeType = typeof NodeType[keyof typeof NodeType];

/**
 * Data structure for Text Message Node
 * Contains the message text that will be displayed in the node
 */
export interface TextMessageData {
  text: string;
}

/**
 * Custom type for our Text Message Node
 * Extends React Flow's Node type with our custom data
 */
export type TextMessageNode = Node<TextMessageData>;

/**
 * Union type for all possible node data types
 * Makes it easy to add new node types while maintaining type safety
 */
export type NodeData = TextMessageData;

/**
 * Custom node type that can be any of our defined node types
 */
export type CustomNode = TextMessageNode;

/**
 * Type for the draggable node item in the panel
 */
export interface DraggableNodeType {
  type: NodeType;
  label: string;
  icon: string;
  description: string;
}

/**
 * Props for the Flow Builder component
 */
export interface FlowBuilderProps {
  // Can add props here if needed in the future
}

/**
 * Validation result when saving the flow
 */
export interface ValidationResult {
  isValid: boolean;
  message: string;
}
