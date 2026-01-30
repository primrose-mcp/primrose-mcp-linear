/**
 * Linear MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (API keys) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Linear-API-Key: Linear API key for authentication
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createLinearClient } from './client.js';
import {
  registerAttachmentTools,
  registerCommentTools,
  registerCycleTools,
  registerDocumentTools,
  registerIssueTools,
  registerLabelTools,
  registerNotificationTools,
  registerProjectTools,
  registerRelationTools,
  registerRoadmapTools,
  registerTeamTools,
  registerUserTools,
  registerWebhookTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-linear';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode instead.
 */
export class LinearMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Linear-API-Key header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createLinearClient(credentials);

  // Register all Linear tools
  registerIssueTools(server, client);
  registerProjectTools(server, client);
  registerTeamTools(server, client);
  registerCycleTools(server, client);
  registerUserTools(server, client);
  registerCommentTools(server, client);
  registerLabelTools(server, client);
  registerAttachmentTools(server, client);
  registerRelationTools(server, client);
  registerDocumentTools(server, client);
  registerNotificationTools(server, client);
  registerWebhookTools(server, client);
  registerRoadmapTools(server, client);

  // Test connection tool
  server.tool(
    'linear_test_connection',
    'Test the connection to the Linear API and verify authentication.',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Stateless MCP endpoint
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Linear-API-Key'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint (not supported in stateless mode)
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Linear MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass Linear API key via request header',
          required_headers: {
            'X-Linear-API-Key': 'Your Linear API key',
          },
        },
        tools: [
          // Issues
          'linear_list_issues',
          'linear_get_issue',
          'linear_search_issues',
          'linear_create_issue',
          'linear_update_issue',
          'linear_archive_issue',
          'linear_unarchive_issue',
          // Projects
          'linear_list_projects',
          'linear_get_project',
          'linear_create_project',
          'linear_update_project',
          'linear_archive_project',
          'linear_list_project_milestones',
          'linear_create_project_milestone',
          'linear_update_project_milestone',
          'linear_delete_project_milestone',
          // Teams
          'linear_list_teams',
          'linear_get_team',
          'linear_list_workflow_states',
          // Cycles
          'linear_list_cycles',
          'linear_get_cycle',
          'linear_create_cycle',
          'linear_update_cycle',
          'linear_archive_cycle',
          // Users
          'linear_get_viewer',
          'linear_list_users',
          'linear_get_user',
          'linear_get_organization',
          // Comments
          'linear_list_comments',
          'linear_create_comment',
          'linear_update_comment',
          'linear_delete_comment',
          // Labels
          'linear_list_labels',
          'linear_create_label',
          'linear_update_label',
          'linear_archive_label',
          // Attachments
          'linear_list_attachments',
          'linear_create_attachment',
          'linear_update_attachment',
          'linear_delete_attachment',
          // Relations
          'linear_list_issue_relations',
          'linear_create_issue_relation',
          'linear_delete_issue_relation',
          // Documents
          'linear_list_documents',
          'linear_get_document',
          'linear_create_document',
          'linear_update_document',
          // Notifications
          'linear_list_notifications',
          'linear_mark_notification_read',
          'linear_archive_notification',
          // Webhooks
          'linear_list_webhooks',
          'linear_create_webhook',
          'linear_update_webhook',
          'linear_delete_webhook',
          // Roadmaps & Initiatives
          'linear_list_initiatives',
          'linear_list_roadmaps',
          // Connection
          'linear_test_connection',
        ],
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
