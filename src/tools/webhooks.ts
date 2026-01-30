/**
 * Webhook Tools
 *
 * MCP tools for Linear webhook management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all webhook-related tools
 */
export function registerWebhookTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Webhooks
  // ===========================================================================
  server.tool(
    'linear_list_webhooks',
    `List webhooks in the organization.

Args:
  - first: Number of webhooks to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async (params) => {
      try {
        const result = await client.listWebhooks(params);
        return formatResponse(result, params.format, 'webhooks');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Webhook
  // ===========================================================================
  server.tool(
    'linear_create_webhook',
    `Create a new webhook.

Args:
  - url: Webhook URL (required)
  - resourceTypes: Array of resource types to subscribe to (required)
    Valid types: Issue, Comment, IssueLabel, Project, Cycle, Reaction, Attachment, ProjectUpdate
  - label: Webhook label
  - teamId: Team ID (optional - omit for all teams)
  - allPublicTeams: Subscribe to all public teams
  - enabled: Whether the webhook is enabled`,
    {
      url: z.string().url().describe('Webhook URL'),
      resourceTypes: z.array(z.string()).describe('Resource types to subscribe to'),
      label: z.string().optional(),
      teamId: z.string().optional(),
      allPublicTeams: z.boolean().optional(),
      enabled: z.boolean().default(true),
    },
    async (input) => {
      try {
        const result = await client.createWebhook(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Webhook created for ${result.webhook.url}`,
                  webhook: result.webhook,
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
  // Update Webhook
  // ===========================================================================
  server.tool(
    'linear_update_webhook',
    `Update an existing webhook.

Args:
  - id: Webhook ID (required)
  - url: New URL
  - resourceTypes: New resource types
  - label: New label
  - enabled: Enable/disable the webhook`,
    {
      id: z.string().describe('Webhook ID'),
      url: z.string().url().optional(),
      resourceTypes: z.array(z.string()).optional(),
      label: z.string().optional(),
      enabled: z.boolean().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const result = await client.updateWebhook(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: 'Webhook updated',
                  webhook: result.webhook,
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
  // Delete Webhook
  // ===========================================================================
  server.tool(
    'linear_delete_webhook',
    `Delete a webhook.

Args:
  - id: Webhook ID`,
    {
      id: z.string().describe('Webhook ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.deleteWebhook(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Webhook deleted' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
