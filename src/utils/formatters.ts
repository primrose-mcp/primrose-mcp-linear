/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  Attachment,
  Comment,
  Cycle,
  Issue,
  IssueLabel,
  Project,
  ResponseFormat,
  Team,
  User,
  WorkflowState,
  PageInfo,
} from '../types/entities.js';
import { ApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatErrorResponse(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof ApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (hasPageInfo(data)) {
    return formatConnectionAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for connection response with pageInfo
 */
function hasPageInfo(
  data: unknown
): data is { nodes: unknown[]; pageInfo: PageInfo } {
  return (
    typeof data === 'object' &&
    data !== null &&
    'nodes' in data &&
    'pageInfo' in data &&
    Array.isArray((data as { nodes: unknown[] }).nodes)
  );
}

/**
 * Format connection response as Markdown
 */
function formatConnectionAsMarkdown(
  data: { nodes: unknown[]; pageInfo: PageInfo },
  entityType: string
): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');
  lines.push(`**Showing:** ${data.nodes.length}`);

  if (data.pageInfo.hasNextPage) {
    lines.push(`**More available:** Yes (cursor: \`${data.pageInfo.endCursor}\`)`);
  }
  lines.push('');

  if (data.nodes.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  // Format items based on entity type
  switch (entityType) {
    case 'issues':
      lines.push(formatIssuesTable(data.nodes as Issue[]));
      break;
    case 'projects':
      lines.push(formatProjectsTable(data.nodes as Project[]));
      break;
    case 'teams':
      lines.push(formatTeamsTable(data.nodes as Team[]));
      break;
    case 'cycles':
      lines.push(formatCyclesTable(data.nodes as Cycle[]));
      break;
    case 'comments':
      lines.push(formatCommentsTable(data.nodes as Comment[]));
      break;
    case 'users':
      lines.push(formatUsersTable(data.nodes as User[]));
      break;
    case 'labels':
      lines.push(formatLabelsTable(data.nodes as IssueLabel[]));
      break;
    case 'states':
      lines.push(formatStatesTable(data.nodes as WorkflowState[]));
      break;
    case 'attachments':
      lines.push(formatAttachmentsTable(data.nodes as Attachment[]));
      break;
    default:
      lines.push(formatGenericTable(data.nodes));
  }

  return lines.join('\n');
}

/**
 * Format issues as Markdown table
 */
function formatIssuesTable(issues: Issue[]): string {
  const lines: string[] = [];
  lines.push('| Identifier | Title | State | Priority | Assignee |');
  lines.push('|---|---|---|---|---|');

  for (const issue of issues) {
    lines.push(
      `| ${issue.identifier} | ${truncate(issue.title, 50)} | ${issue.state.name} | ${issue.priorityLabel} | ${issue.assignee?.name || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format projects as Markdown table
 */
function formatProjectsTable(projects: Project[]): string {
  const lines: string[] = [];
  lines.push('| Name | State | Progress | Target Date | Lead |');
  lines.push('|---|---|---|---|---|');

  for (const project of projects) {
    const progress = Math.round(project.progress * 100);
    lines.push(
      `| ${project.name} | ${project.state} | ${progress}% | ${project.targetDate || '-'} | ${project.lead?.name || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format teams as Markdown table
 */
function formatTeamsTable(teams: Team[]): string {
  const lines: string[] = [];
  lines.push('| Key | Name | Issues | Private |');
  lines.push('|---|---|---|---|');

  for (const team of teams) {
    lines.push(
      `| ${team.key} | ${team.name} | ${team.issueCount} | ${team.private ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format cycles as Markdown table
 */
function formatCyclesTable(cycles: Cycle[]): string {
  const lines: string[] = [];
  lines.push('| # | Name | Progress | Starts | Ends |');
  lines.push('|---|---|---|---|---|');

  for (const cycle of cycles) {
    const progress = Math.round(cycle.progress * 100);
    lines.push(
      `| ${cycle.number} | ${cycle.name || '-'} | ${progress}% | ${formatDate(cycle.startsAt)} | ${formatDate(cycle.endsAt)} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format comments as Markdown table
 */
function formatCommentsTable(comments: Comment[]): string {
  const lines: string[] = [];
  lines.push('| ID | Issue | Author | Date | Preview |');
  lines.push('|---|---|---|---|---|');

  for (const comment of comments) {
    lines.push(
      `| ${comment.id.slice(0, 8)} | ${comment.issue.identifier} | ${comment.user?.name || '-'} | ${formatDate(comment.createdAt)} | ${truncate(comment.body, 30)} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format users as Markdown table
 */
function formatUsersTable(users: User[]): string {
  const lines: string[] = [];
  lines.push('| Name | Email | Active | Admin |');
  lines.push('|---|---|---|---|');

  for (const user of users) {
    lines.push(
      `| ${user.name} | ${user.email} | ${user.active ? 'Yes' : 'No'} | ${user.admin ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format labels as Markdown table
 */
function formatLabelsTable(labels: IssueLabel[]): string {
  const lines: string[] = [];
  lines.push('| Name | Color | Team | Group |');
  lines.push('|---|---|---|---|');

  for (const label of labels) {
    lines.push(
      `| ${label.name} | ${label.color} | ${label.team?.name || 'Workspace'} | ${label.isGroup ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format workflow states as Markdown table
 */
function formatStatesTable(states: WorkflowState[]): string {
  const lines: string[] = [];
  lines.push('| Name | Type | Color | Team |');
  lines.push('|---|---|---|---|');

  for (const state of states) {
    lines.push(`| ${state.name} | ${state.type} | ${state.color} | ${state.team.name} |`);
  }

  return lines.join('\n');
}

/**
 * Format attachments as Markdown table
 */
function formatAttachmentsTable(attachments: Attachment[]): string {
  const lines: string[] = [];
  lines.push('| Title | Issue | Source | Date |');
  lines.push('|---|---|---|---|');

  for (const attachment of attachments) {
    lines.push(
      `| ${attachment.title} | ${attachment.issue.identifier} | ${attachment.sourceType || '-'} | ${formatDate(attachment.createdAt)} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => truncate(String(record[k] ?? '-'), 30));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  return formatGenericTable(data);
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

/**
 * Truncate a string to a maximum length
 */
function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

/**
 * Format a date string
 */
function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  } catch {
    return dateStr;
  }
}
