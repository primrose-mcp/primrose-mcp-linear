/**
 * Cycle Tools
 *
 * MCP tools for Linear cycle (sprint) management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all cycle-related tools
 */
export function registerCycleTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Cycles
  // ===========================================================================
  server.tool(
    'linear_list_cycles',
    `List cycles (sprints) for a team.

Args:
  - teamId: Team ID (required)
  - first: Number of cycles to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      teamId: z.string().describe('Team ID'),
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ teamId, first, after, format }) => {
      try {
        const result = await client.listCycles(teamId, { first, after });
        return formatResponse(result, format, 'cycles');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Get Cycle
  // ===========================================================================
  server.tool(
    'linear_get_cycle',
    `Get a single cycle by ID.

Args:
  - id: Cycle ID
  - format: Response format`,
    {
      id: z.string().describe('Cycle ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const cycle = await client.getCycle(id);
        return formatResponse(cycle, format, 'cycle');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Cycle
  // ===========================================================================
  server.tool(
    'linear_create_cycle',
    `Create a new cycle (sprint) for a team.

Args:
  - teamId: Team ID (required)
  - startsAt: Start date/time (ISO 8601, required)
  - endsAt: End date/time (ISO 8601, required)
  - name: Cycle name (optional)
  - description: Cycle description (optional)`,
    {
      teamId: z.string().describe('Team ID'),
      startsAt: z.string().describe('Start date/time (ISO 8601)'),
      endsAt: z.string().describe('End date/time (ISO 8601)'),
      name: z.string().optional().describe('Cycle name'),
      description: z.string().optional().describe('Cycle description'),
    },
    async (input) => {
      try {
        const result = await client.createCycle(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Cycle ${result.cycle.number} created`,
                  cycle: result.cycle,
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
  // Update Cycle
  // ===========================================================================
  server.tool(
    'linear_update_cycle',
    `Update an existing cycle.

Args:
  - id: Cycle ID
  - name: New name
  - description: New description
  - startsAt: New start date/time
  - endsAt: New end date/time
  - completedAt: Completion date/time (null to unmark as completed)`,
    {
      id: z.string().describe('Cycle ID'),
      name: z.string().optional(),
      description: z.string().optional(),
      startsAt: z.string().optional(),
      endsAt: z.string().optional(),
      completedAt: z.string().nullable().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const result = await client.updateCycle(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Cycle ${result.cycle.number} updated`,
                  cycle: result.cycle,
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
  // Archive Cycle
  // ===========================================================================
  server.tool(
    'linear_archive_cycle',
    `Archive a cycle.

Args:
  - id: Cycle ID`,
    {
      id: z.string().describe('Cycle ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.archiveCycle(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Cycle archived' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
