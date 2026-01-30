/**
 * Issue Tools
 *
 * MCP tools for Linear issue management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all issue-related tools
 */
export function registerIssueTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Issues
  // ===========================================================================
  server.tool(
    'linear_list_issues',
    `List issues from Linear with optional filters.

Returns a paginated list of issues. Use filters to narrow results by team, project, cycle, assignee, etc.

Args:
  - teamId: Filter by team ID
  - projectId: Filter by project ID
  - cycleId: Filter by cycle ID
  - assigneeId: Filter by assignee ID
  - creatorId: Filter by creator ID
  - stateId: Filter by workflow state ID
  - priority: Filter by priority (0=none, 1=urgent, 2=high, 3=medium, 4=low)
  - first: Number of issues to return (default: 50)
  - after: Pagination cursor
  - includeArchived: Include archived issues
  - format: Response format ('json' or 'markdown')`,
    {
      teamId: z.string().optional().describe('Filter by team ID'),
      projectId: z.string().optional().describe('Filter by project ID'),
      cycleId: z.string().optional().describe('Filter by cycle ID'),
      assigneeId: z.string().optional().describe('Filter by assignee ID'),
      creatorId: z.string().optional().describe('Filter by creator ID'),
      stateId: z.string().optional().describe('Filter by workflow state ID'),
      priority: z.number().int().min(0).max(4).optional().describe('Filter by priority (0=none, 1=urgent, 2=high, 3=medium, 4=low)'),
      first: z.number().int().min(1).max(100).default(50).describe('Number of issues to return'),
      after: z.string().optional().describe('Pagination cursor'),
      includeArchived: z.boolean().default(false).describe('Include archived issues'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async (params) => {
      try {
        const result = await client.listIssues(params);
        return formatResponse(result, params.format, 'issues');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Get Issue
  // ===========================================================================
  server.tool(
    'linear_get_issue',
    `Get a single issue by ID or identifier.

Args:
  - id: Issue ID or identifier (e.g., "ABC-123")
  - format: Response format ('json' or 'markdown')`,
    {
      id: z.string().describe('Issue ID or identifier'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const issue = await client.getIssue(id);
        return formatResponse(issue, format, 'issue');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Search Issues
  // ===========================================================================
  server.tool(
    'linear_search_issues',
    `Search for issues using Linear's search functionality.

Supports natural language queries and Linear's search syntax.

Args:
  - query: Search query string
  - first: Number of results (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      query: z.string().describe('Search query'),
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, first, after, format }) => {
      try {
        const result = await client.searchIssues(query, { first, after });
        return formatResponse(result, format, 'issues');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Issue
  // ===========================================================================
  server.tool(
    'linear_create_issue',
    `Create a new issue in Linear.

Args:
  - teamId: Team ID (required)
  - title: Issue title (required)
  - description: Issue description (markdown supported)
  - priority: Priority (0=none, 1=urgent, 2=high, 3=medium, 4=low)
  - estimate: Story points estimate
  - assigneeId: Assignee user ID
  - labelIds: Array of label IDs
  - projectId: Project ID
  - projectMilestoneId: Project milestone ID
  - cycleId: Cycle ID
  - stateId: Workflow state ID
  - parentId: Parent issue ID (for sub-issues)
  - dueDate: Due date (YYYY-MM-DD)`,
    {
      teamId: z.string().describe('Team ID (required)'),
      title: z.string().describe('Issue title'),
      description: z.string().optional().describe('Issue description (markdown)'),
      priority: z.number().int().min(0).max(4).optional().describe('Priority level'),
      estimate: z.number().optional().describe('Story points estimate'),
      assigneeId: z.string().optional().describe('Assignee user ID'),
      labelIds: z.array(z.string()).optional().describe('Label IDs'),
      projectId: z.string().optional().describe('Project ID'),
      projectMilestoneId: z.string().optional().describe('Project milestone ID'),
      cycleId: z.string().optional().describe('Cycle ID'),
      stateId: z.string().optional().describe('Workflow state ID'),
      parentId: z.string().optional().describe('Parent issue ID'),
      dueDate: z.string().optional().describe('Due date (YYYY-MM-DD)'),
    },
    async (input) => {
      try {
        const result = await client.createIssue(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Issue ${result.issue.identifier} created`,
                  issue: result.issue,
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
  // Update Issue
  // ===========================================================================
  server.tool(
    'linear_update_issue',
    `Update an existing issue.

Args:
  - id: Issue ID or identifier
  - title: New title
  - description: New description
  - priority: New priority
  - estimate: New estimate
  - assigneeId: New assignee (null to unassign)
  - labelIds: New label IDs
  - projectId: New project (null to remove)
  - projectMilestoneId: New milestone (null to remove)
  - cycleId: New cycle (null to remove)
  - stateId: New workflow state
  - parentId: New parent issue (null to make top-level)
  - dueDate: New due date (null to remove)
  - trashed: Move to trash`,
    {
      id: z.string().describe('Issue ID'),
      title: z.string().optional(),
      description: z.string().optional(),
      priority: z.number().int().min(0).max(4).optional(),
      estimate: z.number().optional(),
      assigneeId: z.string().nullable().optional(),
      labelIds: z.array(z.string()).optional(),
      projectId: z.string().nullable().optional(),
      projectMilestoneId: z.string().nullable().optional(),
      cycleId: z.string().nullable().optional(),
      stateId: z.string().optional(),
      parentId: z.string().nullable().optional(),
      dueDate: z.string().nullable().optional(),
      trashed: z.boolean().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const result = await client.updateIssue(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Issue ${result.issue.identifier} updated`,
                  issue: result.issue,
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
  // Archive Issue
  // ===========================================================================
  server.tool(
    'linear_archive_issue',
    `Archive an issue.

Args:
  - id: Issue ID`,
    {
      id: z.string().describe('Issue ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.archiveIssue(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Issue archived' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Unarchive Issue
  // ===========================================================================
  server.tool(
    'linear_unarchive_issue',
    `Unarchive an issue.

Args:
  - id: Issue ID`,
    {
      id: z.string().describe('Issue ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.unarchiveIssue(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Issue unarchived' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
