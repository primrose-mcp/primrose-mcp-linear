/**
 * Project Tools
 *
 * MCP tools for Linear project management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all project-related tools
 */
export function registerProjectTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Projects
  // ===========================================================================
  server.tool(
    'linear_list_projects',
    `List projects from Linear.

Args:
  - teamId: Filter by team ID
  - first: Number of projects to return (default: 50)
  - after: Pagination cursor
  - format: Response format`,
    {
      teamId: z.string().optional().describe('Filter by team ID'),
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async (params) => {
      try {
        const result = await client.listProjects(params);
        return formatResponse(result, params.format, 'projects');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Get Project
  // ===========================================================================
  server.tool(
    'linear_get_project',
    `Get a single project by ID.

Args:
  - id: Project ID
  - format: Response format`,
    {
      id: z.string().describe('Project ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const project = await client.getProject(id);
        return formatResponse(project, format, 'project');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Project
  // ===========================================================================
  server.tool(
    'linear_create_project',
    `Create a new project in Linear.

Args:
  - name: Project name (required)
  - teamIds: Array of team IDs (required)
  - description: Project description
  - icon: Project icon
  - color: Project color
  - state: Project state (planned, started, paused, completed, canceled)
  - leadId: Project lead user ID
  - memberIds: Array of member user IDs
  - targetDate: Target completion date (YYYY-MM-DD)
  - startDate: Start date (YYYY-MM-DD)`,
    {
      name: z.string().describe('Project name'),
      teamIds: z.array(z.string()).describe('Team IDs'),
      description: z.string().optional(),
      icon: z.string().optional(),
      color: z.string().optional(),
      state: z.string().optional().describe('Project state'),
      leadId: z.string().optional(),
      memberIds: z.array(z.string()).optional(),
      targetDate: z.string().optional(),
      startDate: z.string().optional(),
    },
    async (input) => {
      try {
        const result = await client.createProject(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Project "${result.project.name}" created`,
                  project: result.project,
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
  // Update Project
  // ===========================================================================
  server.tool(
    'linear_update_project',
    `Update an existing project.

Args:
  - id: Project ID
  - name: New name
  - description: New description
  - icon: New icon
  - color: New color
  - state: New state
  - leadId: New lead (null to remove)
  - memberIds: New member IDs
  - targetDate: New target date (null to remove)
  - startDate: New start date (null to remove)`,
    {
      id: z.string().describe('Project ID'),
      name: z.string().optional(),
      description: z.string().optional(),
      icon: z.string().optional(),
      color: z.string().optional(),
      state: z.string().optional(),
      leadId: z.string().nullable().optional(),
      memberIds: z.array(z.string()).optional(),
      targetDate: z.string().nullable().optional(),
      startDate: z.string().nullable().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const result = await client.updateProject(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Project "${result.project.name}" updated`,
                  project: result.project,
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
  // Archive Project
  // ===========================================================================
  server.tool(
    'linear_archive_project',
    `Archive a project.

Args:
  - id: Project ID`,
    {
      id: z.string().describe('Project ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.archiveProject(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Project archived' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // List Project Milestones
  // ===========================================================================
  server.tool(
    'linear_list_project_milestones',
    `List milestones for a project.

Args:
  - projectId: Project ID
  - first: Number of milestones to return
  - after: Pagination cursor
  - format: Response format`,
    {
      projectId: z.string().describe('Project ID'),
      first: z.number().int().min(1).max(100).default(50),
      after: z.string().optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ projectId, first, after, format }) => {
      try {
        const result = await client.listProjectMilestones(projectId, { first, after });
        return formatResponse(result, format, 'milestones');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Project Milestone
  // ===========================================================================
  server.tool(
    'linear_create_project_milestone',
    `Create a milestone for a project.

Args:
  - projectId: Project ID (required)
  - name: Milestone name (required)
  - description: Milestone description
  - targetDate: Target date (YYYY-MM-DD)`,
    {
      projectId: z.string().describe('Project ID'),
      name: z.string().describe('Milestone name'),
      description: z.string().optional(),
      targetDate: z.string().optional(),
    },
    async (input) => {
      try {
        const result = await client.createProjectMilestone(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Milestone "${result.projectMilestone.name}" created`,
                  projectMilestone: result.projectMilestone,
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
  // Update Project Milestone
  // ===========================================================================
  server.tool(
    'linear_update_project_milestone',
    `Update a project milestone.

Args:
  - id: Milestone ID
  - name: New name
  - description: New description
  - targetDate: New target date (null to remove)`,
    {
      id: z.string().describe('Milestone ID'),
      name: z.string().optional(),
      description: z.string().optional(),
      targetDate: z.string().nullable().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const result = await client.updateProjectMilestone(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: 'Milestone updated',
                  projectMilestone: result.projectMilestone,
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
  // Delete Project Milestone
  // ===========================================================================
  server.tool(
    'linear_delete_project_milestone',
    `Delete a project milestone.

Args:
  - id: Milestone ID`,
    {
      id: z.string().describe('Milestone ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.deleteProjectMilestone(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Milestone deleted' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
