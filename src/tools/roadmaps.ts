/**
 * Roadmap and Initiative Tools
 *
 * MCP tools for Linear roadmap and initiative management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all roadmap and initiative tools
 */
export function registerRoadmapTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Initiatives
  // ===========================================================================
  server.tool(
    'linear_list_initiatives',
    `List initiatives in the organization.

Initiatives are high-level strategic goals that can contain multiple projects.

Args:
  - first: Number of initiatives to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async (params) => {
      try {
        const result = await client.listInitiatives(params);
        return formatResponse(result, params.format, 'initiatives');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // List Roadmaps
  // ===========================================================================
  server.tool(
    'linear_list_roadmaps',
    `List roadmaps in the organization.

Roadmaps provide a visual timeline view of projects and initiatives.

Args:
  - first: Number of roadmaps to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async (params) => {
      try {
        const result = await client.listRoadmaps(params);
        return formatResponse(result, params.format, 'roadmaps');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
