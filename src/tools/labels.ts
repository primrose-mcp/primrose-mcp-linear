/**
 * Label Tools
 *
 * MCP tools for Linear label management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all label-related tools
 */
export function registerLabelTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Labels
  // ===========================================================================
  server.tool(
    'linear_list_labels',
    `List issue labels.

Args:
  - teamId: Filter by team ID (optional - omit for workspace labels)
  - first: Number of labels to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      teamId: z.string().optional().describe('Filter by team ID'),
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async (params) => {
      try {
        const result = await client.listLabels(params);
        return formatResponse(result, params.format, 'labels');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Label
  // ===========================================================================
  server.tool(
    'linear_create_label',
    `Create a new issue label.

Args:
  - name: Label name (required)
  - color: Label color (hex, e.g., "#ff0000")
  - description: Label description
  - teamId: Team ID (optional - omit for workspace label)
  - parentId: Parent label ID (for sub-labels)`,
    {
      name: z.string().describe('Label name'),
      color: z.string().optional().describe('Label color (hex)'),
      description: z.string().optional(),
      teamId: z.string().optional().describe('Team ID'),
      parentId: z.string().optional().describe('Parent label ID'),
    },
    async (input) => {
      try {
        const result = await client.createLabel(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Label "${result.issueLabel.name}" created`,
                  label: result.issueLabel,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Update Label
  // ===========================================================================
  server.tool(
    'linear_update_label',
    `Update an existing label.

Args:
  - id: Label ID (required)
  - name: New name
  - color: New color (hex)
  - description: New description`,
    {
      id: z.string().describe('Label ID'),
      name: z.string().optional(),
      color: z.string().optional(),
      description: z.string().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const result = await client.updateLabel(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: 'Label updated',
                  label: result.issueLabel,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Archive Label
  // ===========================================================================
  server.tool(
    'linear_archive_label',
    `Archive a label.

Args:
  - id: Label ID`,
    {
      id: z.string().describe('Label ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.archiveLabel(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Label archived' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
