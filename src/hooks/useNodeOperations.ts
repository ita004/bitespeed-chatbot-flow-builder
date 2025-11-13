/**
 * Custom Hook: useNodeOperations
 *
 * Encapsulates common node operations like text updates, deletion, etc.
 * Demonstrates separation of concerns and reusable logic
 */

import { useCallback } from 'react';
import type { Node } from 'reactflow';

interface UseNodeOperationsProps {
  nodes: Node[];
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
}

interface UseNodeOperationsReturn {
  updateNodeData: (nodeId: string, data: Partial<Node['data']>) => void;
  deleteNode: (nodeId: string) => void;
  duplicateNode: (nodeId: string) => void;
  getNodeById: (nodeId: string) => Node | undefined;
}

/**
 * Hook for managing node operations
 *
 * Provides abstracted methods for common node manipulations:
 * - Update node data (e.g., change text)
 * - Delete nodes
 * - Duplicate nodes
 * - Get node by ID
 *
 * @param nodes - Current nodes array
 * @param setNodes - State setter for nodes
 * @returns Object with node operation methods
 *
 * @example
 * const { updateNodeData } = useNodeOperations({ nodes, setNodes });
 * updateNodeData('node-1', { text: 'New message' });
 */
export const useNodeOperations = ({
  nodes,
  setNodes
}: UseNodeOperationsProps): UseNodeOperationsReturn => {
  /**
   * Update specific node's data
   * Merges new data with existing data
   *
   * @param nodeId - ID of the node to update
   * @param data - Partial data to merge into node
   */
  const updateNodeData = useCallback(
    (nodeId: string, data: Partial<Node['data']>) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                ...data
              }
            };
          }
          return node;
        })
      );
    },
    [setNodes]
  );

  /**
   * Delete a node by ID
   * Note: React Flow automatically removes connected edges
   *
   * @param nodeId - ID of the node to delete
   */
  const deleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    },
    [setNodes]
  );

  /**
   * Duplicate a node
   * Creates a copy with new ID and offset position
   *
   * @param nodeId - ID of the node to duplicate
   */
  const duplicateNode = useCallback(
    (nodeId: string) => {
      const nodeToDuplicate = nodes.find((node) => node.id === nodeId);
      if (!nodeToDuplicate) return;

      const newNode = {
        ...nodeToDuplicate,
        id: `${nodeToDuplicate.id}-copy-${Date.now()}`,
        position: {
          x: nodeToDuplicate.position.x + 50,
          y: nodeToDuplicate.position.y + 50
        },
        data: {
          ...nodeToDuplicate.data
        }
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [nodes, setNodes]
  );

  /**
   * Get a node by its ID
   * Useful for checking if a node exists or getting its data
   *
   * @param nodeId - ID of the node to find
   * @returns The node if found, undefined otherwise
   */
  const getNodeById = useCallback(
    (nodeId: string): Node | undefined => {
      return nodes.find((node) => node.id === nodeId);
    },
    [nodes]
  );

  return {
    updateNodeData,
    deleteNode,
    duplicateNode,
    getNodeById
  };
};
