/**
 * Document Tools
 *
 * MCP tools for Linear document management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all document-related tools
 */
export function registerDocumentTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Documents
  // ===========================================================================
  server.tool(
    'linear_list_documents',
    `List documents in Linear.

Args:
  - projectId: Filter by project ID (optional)
  - first: Number of documents to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      projectId: z.string().optional().describe('Filter by project ID'),
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async (params) => {
      try {
        const result = await client.listDocuments(params);
        return formatResponse(result, params.format, 'documents');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Get Document
  // ===========================================================================
  server.tool(
    'linear_get_document',
    `Get a single document by ID.

Args:
  - id: Document ID
  - format: Response format`,
    {
      id: z.string().describe('Document ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const document = await client.getDocument(id);
        return formatResponse(document, format, 'document');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Document
  // ===========================================================================
  server.tool(
    'linear_create_document',
    `Create a new document.

Args:
  - title: Document title (required)
  - content: Document content (markdown)
  - icon: Document icon
  - color: Document color
  - projectId: Associated project ID`,
    {
      title: z.string().describe('Document title'),
      content: z.string().optional().describe('Document content (markdown)'),
      icon: z.string().optional(),
      color: z.string().optional(),
      projectId: z.string().optional(),
    },
    async (input) => {
      try {
        const result = await client.createDocument(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Document "${result.document.title}" created`,
                  document: result.document,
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
  // Update Document
  // ===========================================================================
  server.tool(
    'linear_update_document',
    `Update an existing document.

Args:
  - id: Document ID (required)
  - title: New title
  - content: New content (markdown)
  - icon: New icon
  - color: New color
  - projectId: New project ID (null to remove)`,
    {
      id: z.string().describe('Document ID'),
      title: z.string().optional(),
      content: z.string().optional(),
      icon: z.string().optional(),
      color: z.string().optional(),
      projectId: z.string().nullable().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const result = await client.updateDocument(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: 'Document updated',
                  document: result.document,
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
}
