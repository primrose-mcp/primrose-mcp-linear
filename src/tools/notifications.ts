/**
 * Notification Tools
 *
 * MCP tools for Linear notification management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all notification-related tools
 */
export function registerNotificationTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Notifications
  // ===========================================================================
  server.tool(
    'linear_list_notifications',
    `List notifications for the authenticated user.

Args:
  - first: Number of notifications to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async (params) => {
      try {
        const result = await client.listNotifications(params);
        return formatResponse(result, params.format, 'notifications');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Mark Notification as Read
  // ===========================================================================
  server.tool(
    'linear_mark_notification_read',
    `Mark a notification as read.

Args:
  - id: Notification ID`,
    {
      id: z.string().describe('Notification ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.markNotificationAsRead(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Notification marked as read' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Archive Notification
  // ===========================================================================
  server.tool(
    'linear_archive_notification',
    `Archive a notification.

Args:
  - id: Notification ID`,
    {
      id: z.string().describe('Notification ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.archiveNotification(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Notification archived' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
