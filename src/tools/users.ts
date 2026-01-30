/**
 * User Tools
 *
 * MCP tools for Linear user management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all user-related tools
 */
export function registerUserTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // Get Viewer (Current User)
  // ===========================================================================
  server.tool(
    'linear_get_viewer',
    `Get the currently authenticated user.

Returns information about the user associated with the API key.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const viewer = await client.getViewer();
        return formatResponse(viewer, format, 'user');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // List Users
  // ===========================================================================
  server.tool(
    'linear_list_users',
    `List all users in the organization.

Args:
  - first: Number of users to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async (params) => {
      try {
        const result = await client.listUsers(params);
        return formatResponse(result, params.format, 'users');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Get User
  // ===========================================================================
  server.tool(
    'linear_get_user',
    `Get a single user by ID.

Args:
  - id: User ID
  - format: Response format`,
    {
      id: z.string().describe('User ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const user = await client.getUser(id);
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Get Organization
  // ===========================================================================
  server.tool(
    'linear_get_organization',
    `Get organization information.

Returns details about the organization including subscription, settings, and statistics.

Args:
  - format: Response format`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const org = await client.getOrganization();
        return formatResponse(org, format, 'organization');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
