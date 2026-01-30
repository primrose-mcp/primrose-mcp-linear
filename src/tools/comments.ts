/**
 * Comment Tools
 *
 * MCP tools for Linear comment management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all comment-related tools
 */
export function registerCommentTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Comments
  // ===========================================================================
  server.tool(
    'linear_list_comments',
    `List comments on an issue.

Args:
  - issueId: Issue ID (required)
  - first: Number of comments to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      issueId: z.string().describe('Issue ID'),
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ issueId, first, after, format }) => {
      try {
        const result = await client.listComments(issueId, { first, after });
        return formatResponse(result, format, 'comments');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Comment
  // ===========================================================================
  server.tool(
    'linear_create_comment',
    `Create a comment on an issue.

Args:
  - issueId: Issue ID (required)
  - body: Comment body in markdown (required)
  - parentId: Parent comment ID (for replies)`,
    {
      issueId: z.string().describe('Issue ID'),
      body: z.string().describe('Comment body (markdown)'),
      parentId: z.string().optional().describe('Parent comment ID for replies'),
    },
    async (input) => {
      try {
        const result = await client.createComment(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: 'Comment created',
                  comment: result.comment,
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
  // Update Comment
  // ===========================================================================
  server.tool(
    'linear_update_comment',
    `Update an existing comment.

Args:
  - id: Comment ID (required)
  - body: New comment body in markdown`,
    {
      id: z.string().describe('Comment ID'),
      body: z.string().describe('New comment body (markdown)'),
    },
    async ({ id, body }) => {
      try {
        const result = await client.updateComment(id, { body });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: 'Comment updated',
                  comment: result.comment,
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
  // Delete Comment
  // ===========================================================================
  server.tool(
    'linear_delete_comment',
    `Delete a comment.

Args:
  - id: Comment ID`,
    {
      id: z.string().describe('Comment ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.deleteComment(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Comment deleted' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
