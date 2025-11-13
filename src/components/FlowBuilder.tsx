/**
 * Flow Builder Component
 *
 * Main component that orchestrates the entire chatbot flow builder
 * Manages the ReactFlow canvas, nodes, edges, and panels
 */

import { useState, useCallback, useRef, type DragEvent, type MouseEvent as ReactMouseEvent } from 'react';
import ReactFlow, {
  type Node,
  type Edge,
  Controls,
  Background,
  BackgroundVariant,
  type Connection,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  type ReactFlowInstance,
  type OnConnect,
} from 'reactflow';
import 'reactflow/dist/style.css';

import TextNode from './TextNode';
import NodesPanel from './NodesPanel';
import SettingsPanel from './SettingsPanel';
import SaveButton from './SaveButton';
import { NodeType, type TextMessageData, type TextMessageNode } from '../types';
import { generateNodeId } from '../utils/validation';
import { useNodeOperations, useFlowPersistence } from '../hooks';
import '../styles/FlowBuilder.css';

/**
 * Register custom node types
 * Maps node type string to the corresponding React component
 *
 * To add a new node type:
 * 1. Import the new node component
 * 2. Add it to this object with the corresponding NodeType enum value
 */
const nodeTypes = {
  [NodeType.TEXT_MESSAGE]: TextNode,
  // Future node types:
  // [NodeType.IMAGE_MESSAGE]: ImageNode,
};

/**
 * Initial nodes for demo/testing purposes
 * In production, this would likely be loaded from backend or localStorage
 */
const initialNodes: Node[] = [];

const initialEdges: Edge[] = [];

const FlowBuilder = () => {
  // React Flow hooks for managing nodes and edges state
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // State for selected node (for settings panel)
  const [selectedNode, setSelectedNode] = useState<Node<TextMessageData> | null>(null);

  // Reference to the ReactFlow instance
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);

  // Custom hook for node operations (demonstrates best practices)
  const { updateNodeData } = useNodeOperations({ nodes, setNodes });

  // Custom hook for flow persistence (auto-loads on mount, provides save method)
  const { saveFlow } = useFlowPersistence({ nodes, edges, setNodes, setEdges });

  /**
   * Handles connection between two nodes
   * Enforces that a source handle can only have ONE outgoing edge
   *
   * @param connection - The connection being created
   */
  const onConnect: OnConnect = useCallback(
    (connection: Connection) => {
      // Check if source handle already has a connection
      const existingEdge = edges.find(
        (edge) => edge.source === connection.source && edge.sourceHandle === connection.sourceHandle
      );

      // If source already has a connection, remove it first
      if (existingEdge) {
        setEdges((eds) =>
          addEdge(connection, eds.filter((edge) => edge.id !== existingEdge.id))
        );
      } else {
        // Add the new connection
        setEdges((eds) => addEdge(connection, eds));
      }
    },
    [edges, setEdges]
  );

  /**
   * Handles drag over event for the drop zone
   * Required for drag and drop to work
   */
  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  /**
   * Handles drop event when a node is dropped onto the canvas
   * Creates a new node at the drop position
   *
   * @param event - Drop event containing the node type
   */
  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      // Get the node type from the drag data
      const type = event.dataTransfer.getData('application/reactflow') as NodeType;

      // Validate
      if (!type || !reactFlowInstance) {
        return;
      }

      // Get the position where the node was dropped
      // Convert screen coordinates to ReactFlow coordinates
      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Create the new node
      const newNode: TextMessageNode = {
        id: generateNodeId(),
        type,
        position,
        data: {
          text: `${type === NodeType.TEXT_MESSAGE ? 'Message' : 'Node'} ${nodes.length + 1}`,
        },
      };

      // Add the node to the canvas
      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, nodes, setNodes]
  );

  /**
   * Handles node click event
   * Selects the node and shows the settings panel
   */
  const onNodeClick = useCallback(
    (_event: ReactMouseEvent, node: Node) => {
      setSelectedNode(node as Node<TextMessageData>);
    },
    []
  );

  /**
   * Handles clicks on the canvas background
   * Deselects any selected node
   */
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  /**
   * Updates the text content of a specific node
   * REFACTORED: Now uses custom hook for cleaner code
   *
   * @param nodeId - ID of the node to update
   * @param newText - New text content
   */
  const handleNodeTextChange = useCallback(
    (nodeId: string, newText: string) => {
      // Use custom hook method for updating node data
      updateNodeData(nodeId, { text: newText });

      // Also update the selectedNode state to keep it in sync
      if (selectedNode && selectedNode.id === nodeId) {
        setSelectedNode({
          ...selectedNode,
          data: {
            ...selectedNode.data,
            text: newText,
          },
        });
      }
    },
    [updateNodeData, selectedNode]
  );

  /**
   * Closes the settings panel and returns to nodes panel
   */
  const handleCloseSettings = useCallback(() => {
    setSelectedNode(null);
  }, []);

  return (
    <div className="flow-builder">
      {/* Main Canvas Area */}
      <div className="flow-canvas" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={setReactFlowInstance}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          fitView
          attributionPosition="bottom-left"
        >
          {/* Background pattern */}
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} />

          {/* Zoom and fit controls */}
          <Controls />
        </ReactFlow>
      </div>

      {/* Right Panel - Either Nodes Panel or Settings Panel */}
      {selectedNode ? (
        <SettingsPanel
          selectedNode={selectedNode}
          onNodeTextChange={handleNodeTextChange}
          onClose={handleCloseSettings}
        />
      ) : (
        <NodesPanel />
      )}

      {/* Save Button - Top Right */}
      <SaveButton nodes={nodes} edges={edges} onSave={saveFlow} />
    </div>
  );
};

/**
 * Wrapper component with ReactFlowProvider
 * ReactFlowProvider is required for ReactFlow to work properly
 */
const FlowBuilderWithProvider = () => (
  <ReactFlowProvider>
    <FlowBuilder />
  </ReactFlowProvider>
);

export default FlowBuilderWithProvider;
