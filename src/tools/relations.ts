/**
 * Issue Relation Tools
 *
 * MCP tools for Linear issue relation management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { LinearClient } from '../client.js';
import { formatErrorResponse, formatResponse } from '../utils/formatters.js';

/**
 * Register all issue relation tools
 */
export function registerRelationTools(server: McpServer, client: LinearClient): void {
  // ===========================================================================
  // List Issue Relations
  // ===========================================================================
  server.tool(
    'linear_list_issue_relations',
    `List relations for an issue.

Issue relations can be: blocks, duplicate, or related.

Args:
  - issueId: Issue ID (required)
  - format: Response format`,
    {
      issueId: z.string().describe('Issue ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ issueId, format }) => {
      try {
        const result = await client.listIssueRelations(issueId);
        return formatResponse(result, format, 'relations');
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );

  // ===========================================================================
  // Create Issue Relation
  // ===========================================================================
  server.tool(
    'linear_create_issue_relation',
    `Create a relation between two issues.

Relation types:
  - blocks: The issue blocks the related issue
  - duplicate: The issue is a duplicate of the related issue
  - related: The issues are related

Args:
  - issueId: Source issue ID (required)
  - relatedIssueId: Related issue ID (required)
  - type: Relation type (blocks, duplicate, related)`,
    {
      issueId: z.string().describe('Source issue ID'),
      relatedIssueId: z.string().describe('Related issue ID'),
      type: z.enum(['blocks', 'duplicate', 'related']).describe('Relation type'),
    },
    async (input) => {
      try {
        const result = await client.createIssueRelation(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  success: result.success,
                  message: `Relation created: ${result.issueRelation.issue.identifier} ${result.issueRelation.type} ${result.issueRelation.relatedIssue.identifier}`,
                  relation: result.issueRelation,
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
  // Delete Issue Relation
  // ===========================================================================
  server.tool(
    'linear_delete_issue_relation',
    `Delete an issue relation.

Args:
  - id: Relation ID`,
    {
      id: z.string().describe('Relation ID'),
    },
    async ({ id }) => {
      try {
        const result = await client.deleteIssueRelation(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: result.success, message: 'Relation deleted' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatErrorResponse(error);
      }
    }
  );
}
