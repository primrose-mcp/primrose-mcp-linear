/**
 * Attachment Tools
 *
 * MCP tools for Linear attachment management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all attachment-related tools
 */
export function registerAttachmentTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Attachments
  // ===========================================================================
  server.tool(
    'linear_list_attachments',
    `List attachments on an issue.

Args:
  - issueId: Issue ID (required)
  - first: Number of attachments to return (default: 50)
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
        const result = await client.listAttachments(issueId, { first, after });
        return formatResponse(result, format, 'attachments');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Attachment
  // ===========================================================================
  server.tool(
    'linear_create_attachment',
    `Create an attachment on an issue.

Attachments are external links that can be associated with issues.

Args:
  - issueId: Issue ID (required)
  - title: Attachment title (required)
  - url: Attachment URL (required)
  - subtitle: Attachment subtitle
  - iconUrl: Icon URL for the attachment
  - commentBody: Optional comment to add with the attachment`,
    {
      issueId: z.string().describe('Issue ID'),
      title: z.string().describe('Attachment title'),
      url: z.string().url().describe('Attachment URL'),
      subtitle: z.string().optional(),
      iconUrl: z.string().url().optional(),
      commentBody: z.string().optional().describe('Comment to add with attachment'),
    },
    async (input) => {
      try {
        const result = await client.createAttachment(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Attachment "${result.attachment.title}" created`,
                  attachment: result.attachment,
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
  // Update Attachment
  // ===========================================================================
  server.tool(
    'linear_update_attachment',
    `Update an existing attachment.

Args:
  - id: Attachment ID (required)
  - title: New title
  - url: New URL
  - subtitle: New subtitle
  - iconUrl: New icon URL`,
    {
      id: z.string().describe('Attachment ID'),
      title: z.string().optional(),
      url: z.string().url().optional(),
      subtitle: z.string().optional(),
      iconUrl: z.string().url().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const result = await client.updateAttachment(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: 'Attachment updated',
                  attachment: result.attachment,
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
  // Delete Attachment
  // ===========================================================================
  server.tool(
    'linear_delete_attachment',
    `Delete an attachment.

Args:
  - id: Attachment ID`,
    {
      id: z.string().describe('Attachment ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.deleteAttachment(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Attachment deleted' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
