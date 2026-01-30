/**
 * Team Tools
 *
 * MCP tools for Linear team management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all team-related tools
 */
export function registerTeamTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Teams
  // ===========================================================================
  server.tool(
    'linear_list_teams',
    `List all teams in the organization.

Args:
  - first: Number of teams to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async (params) => {
      try {
        const result = await client.listTeams(params);
        return formatResponse(result, params.format, 'teams');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Get Team
  // ===========================================================================
  server.tool(
    'linear_get_team',
    `Get a single team by ID.

Args:
  - id: Team ID
  - format: Response format`,
    {
      id: z.string().describe('Team ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const team = await client.getTeam(id);
        return formatResponse(team, format, 'team');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // List Workflow States
  // ===========================================================================
  server.tool(
    'linear_list_workflow_states',
    `List workflow states for a team.

Workflow states define the status options for issues (e.g., Todo, In Progress, Done).

Args:
  - teamId: Team ID (required)
  - first: Number of states to return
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
        const result = await client.listWorkflowStates(teamId, { first, after });
        return formatResponse(result, format, 'states');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
