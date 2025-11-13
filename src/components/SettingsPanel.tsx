/**
 * Settings Panel Component
 *
 * Appears when a node is selected
 * Allows editing of node properties (currently text content)
 */

import type { ChangeEvent } from 'react';
import type { Node } from 'reactflow';
import type { TextMessageData } from '../types';
import '../styles/SettingsPanel.css';

interface SettingsPanelProps {
  selectedNode: Node<TextMessageData>;
  onNodeTextChange: (nodeId: string, newText: string) => void;
  onClose: () => void;
}

/**
 * SettingsPanel Component
 *
 * Features:
 * - Back button to return to Nodes Panel
 * - Text area to edit the message content
 * - Real-time updates to the node
 *
 * @param selectedNode - The currently selected node
 * @param onNodeTextChange - Callback to update node text
 * @param onClose - Callback to close settings and show nodes panel
 */
const SettingsPanel = ({
  selectedNode,
  onNodeTextChange,
  onClose
}: SettingsPanelProps) => {
  /**
   * Handles text change in the textarea
   * Updates the node's text in real-time
   */
  const handleTextChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onNodeTextChange(selectedNode.id, event.target.value);
  };

  return (
    <aside className="settings-panel">
      {/* Panel Header with Back Button */}
      <div className="panel-header">
        <button
          className="back-button"
          onClick={onClose}
          aria-label="Back to nodes panel"
        >
          ←
        </button>
        <h3 className="panel-title">Message</h3>
      </div>

      {/* Settings Form */}
      <div className="settings-content">
        <div className="form-group">
          <label htmlFor="node-text" className="form-label">
            Text
          </label>
          <textarea
            id="node-text"
            className="form-textarea"
            value={selectedNode.data.text}
            onChange={handleTextChange}
            placeholder="Enter your message here..."
            rows={4}
            autoFocus
          />
        </div>

        {/* Help Text */}
        <div className="settings-help">
          <p>💡 Changes are saved automatically</p>
        </div>
      </div>
    </aside>
  );
};

export default SettingsPanel;
