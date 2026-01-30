/**
 * Linear GraphQL API Client
 *
 * Implements comprehensive Linear API access via GraphQL.
 * Reference: https://developers.linear.app/docs/graphql/working-with-the-graphql-api
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API keys.
 */

import type {
  Attachment,
  AttachmentCreateInput,
  AttachmentUpdateInput,
  Comment,
  CommentCreateInput,
  CommentUpdateInput,
  Connection,
  Cycle,
  CycleCreateInput,
  CycleUpdateInput,
  Document,
  DocumentCreateInput,
  DocumentUpdateInput,
  Initiative,
  Issue,
  IssueCreateInput,
  IssueFilter,
  IssueLabel,
  IssueRelation,
  IssueRelationCreateInput,
  IssueUpdateInput,
  Notification,
  Organization,
  PageInfo,
  PaginationParams,
  Project,
  ProjectCreateInput,
  ProjectMilestone,
  ProjectMilestoneCreateInput,
  ProjectMilestoneUpdateInput,
  ProjectUpdateInput,
  Roadmap,
  Team,
  User,
  Webhook,
  WebhookCreateInput,
  WebhookUpdateInput,
  WorkflowState,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import {
  AuthenticationError,
  ApiError,
  GraphQLError,
  RateLimitError,
  formatError,
} from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://api.linear.app/graphql';

// =============================================================================
// GraphQL Fragments
// =============================================================================

const ISSUE_FRAGMENT = `
  id
  identifier
  title
  description
  priority
  priorityLabel
  estimate
  sortOrder
  boardOrder
  url
  branchName
  dueDate
  trashed
  createdAt
  updatedAt
  startedAt
  completedAt
  canceledAt
  archivedAt
  state { id name type color }
  team { id key name }
  assignee { id name email }
  creator { id name }
  parent { id identifier title }
  project { id name icon color }
  projectMilestone { id name }
  cycle { id number name }
  labels { nodes { id name color } }
`;

const PROJECT_FRAGMENT = `
  id
  name
  description
  icon
  color
  state
  progress
  scope
  slugId
  url
  targetDate
  startDate
  startedAt
  completedAt
  canceledAt
  archivedAt
  createdAt
  updatedAt
  sortOrder
  lead { id name }
  creator { id name }
  teams { nodes { id key name } }
  members { nodes { id name } }
`;

const TEAM_FRAGMENT = `
  id
  key
  name
  description
  icon
  color
  private
  issueCount
  createdAt
  updatedAt
`;

const CYCLE_FRAGMENT = `
  id
  number
  name
  description
  startsAt
  endsAt
  completedAt
  archivedAt
  createdAt
  updatedAt
  progress
  scope
  team { id key name }
`;

const USER_FRAGMENT = `
  id
  name
  displayName
  email
  avatarUrl
  active
  admin
  guest
  createdAt
  updatedAt
`;

const COMMENT_FRAGMENT = `
  id
  body
  url
  createdAt
  updatedAt
  editedAt
  issue { id identifier title }
  user { id name avatarUrl }
  parent { id }
`;

const LABEL_FRAGMENT = `
  id
  name
  description
  color
  isGroup
  parent { id name }
  team { id name }
  createdAt
  updatedAt
`;

const STATE_FRAGMENT = `
  id
  name
  color
  description
  position
  type
  team { id name }
`;

const ATTACHMENT_FRAGMENT = `
  id
  title
  subtitle
  url
  sourceType
  groupBySource
  createdAt
  updatedAt
  issue { id identifier title }
  creator { id name }
`;

const PROJECT_MILESTONE_FRAGMENT = `
  id
  name
  description
  sortOrder
  targetDate
  archivedAt
  createdAt
  updatedAt
  project { id name }
`;

const PAGE_INFO_FRAGMENT = `
  hasNextPage
  hasPreviousPage
  startCursor
  endCursor
`;

// =============================================================================
// Linear Client Interface
// =============================================================================

export interface LinearClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Viewer
  getViewer(): Promise<User>;

  // Organization
  getOrganization(): Promise<Organization>;

  // Issues
  listIssues(params?: PaginationParams & IssueFilter): Promise<Connection<Issue>>;
  getIssue(id: string): Promise<Issue>;
  searchIssues(query: string, params?: PaginationParams): Promise<Connection<Issue>>;
  createIssue(input: IssueCreateInput): Promise<{ success: boolean; issue: Issue }>;
  updateIssue(id: string, input: IssueUpdateInput): Promise<{ success: boolean; issue: Issue }>;
  archiveIssue(id: string): Promise<{ success: boolean }>;
  unarchiveIssue(id: string): Promise<{ success: boolean }>;

  // Comments
  listComments(issueId: string, params?: PaginationParams): Promise<Connection<Comment>>;
  createComment(input: CommentCreateInput): Promise<{ success: boolean; comment: Comment }>;
  updateComment(id: string, input: CommentUpdateInput): Promise<{ success: boolean; comment: Comment }>;
  deleteComment(id: string): Promise<{ success: boolean }>;

  // Projects
  listProjects(params?: PaginationParams & { teamId?: string }): Promise<Connection<Project>>;
  getProject(id: string): Promise<Project>;
  createProject(input: ProjectCreateInput): Promise<{ success: boolean; project: Project }>;
  updateProject(id: string, input: ProjectUpdateInput): Promise<{ success: boolean; project: Project }>;
  archiveProject(id: string): Promise<{ success: boolean }>;

  // Project Milestones
  listProjectMilestones(projectId: string, params?: PaginationParams): Promise<Connection<ProjectMilestone>>;
  createProjectMilestone(input: ProjectMilestoneCreateInput): Promise<{ success: boolean; projectMilestone: ProjectMilestone }>;
  updateProjectMilestone(id: string, input: ProjectMilestoneUpdateInput): Promise<{ success: boolean; projectMilestone: ProjectMilestone }>;
  deleteProjectMilestone(id: string): Promise<{ success: boolean }>;

  // Teams
  listTeams(params?: PaginationParams): Promise<Connection<Team>>;
  getTeam(id: string): Promise<Team>;

  // Cycles
  listCycles(teamId: string, params?: PaginationParams): Promise<Connection<Cycle>>;
  getCycle(id: string): Promise<Cycle>;
  createCycle(input: CycleCreateInput): Promise<{ success: boolean; cycle: Cycle }>;
  updateCycle(id: string, input: CycleUpdateInput): Promise<{ success: boolean; cycle: Cycle }>;
  archiveCycle(id: string): Promise<{ success: boolean }>;

  // Users
  listUsers(params?: PaginationParams): Promise<Connection<User>>;
  getUser(id: string): Promise<User>;

  // Labels
  listLabels(params?: PaginationParams & { teamId?: string }): Promise<Connection<IssueLabel>>;
  createLabel(input: { teamId?: string; name: string; color?: string; description?: string; parentId?: string }): Promise<{ success: boolean; issueLabel: IssueLabel }>;
  updateLabel(id: string, input: { name?: string; color?: string; description?: string }): Promise<{ success: boolean; issueLabel: IssueLabel }>;
  archiveLabel(id: string): Promise<{ success: boolean }>;

  // Workflow States
  listWorkflowStates(teamId: string, params?: PaginationParams): Promise<Connection<WorkflowState>>;

  // Attachments
  listAttachments(issueId: string, params?: PaginationParams): Promise<Connection<Attachment>>;
  createAttachment(input: AttachmentCreateInput): Promise<{ success: boolean; attachment: Attachment }>;
  updateAttachment(id: string, input: AttachmentUpdateInput): Promise<{ success: boolean; attachment: Attachment }>;
  deleteAttachment(id: string): Promise<{ success: boolean }>;

  // Issue Relations
  listIssueRelations(issueId: string): Promise<Connection<IssueRelation>>;
  createIssueRelation(input: IssueRelationCreateInput): Promise<{ success: boolean; issueRelation: IssueRelation }>;
  deleteIssueRelation(id: string): Promise<{ success: boolean }>;

  // Documents
  listDocuments(params?: PaginationParams & { projectId?: string }): Promise<Connection<Document>>;
  getDocument(id: string): Promise<Document>;
  createDocument(input: DocumentCreateInput): Promise<{ success: boolean; document: Document }>;
  updateDocument(id: string, input: DocumentUpdateInput): Promise<{ success: boolean; document: Document }>;

  // Initiatives
  listInitiatives(params?: PaginationParams): Promise<Connection<Initiative>>;

  // Roadmaps
  listRoadmaps(params?: PaginationParams): Promise<Connection<Roadmap>>;

  // Notifications
  listNotifications(params?: PaginationParams): Promise<Connection<Notification>>;
  markNotificationAsRead(id: string): Promise<{ success: boolean }>;
  archiveNotification(id: string): Promise<{ success: boolean }>;

  // Webhooks
  listWebhooks(params?: PaginationParams): Promise<Connection<Webhook>>;
  createWebhook(input: WebhookCreateInput): Promise<{ success: boolean; webhook: Webhook }>;
  updateWebhook(id: string, input: WebhookUpdateInput): Promise<{ success: boolean; webhook: Webhook }>;
  deleteWebhook(id: string): Promise<{ success: boolean }>;
}

// =============================================================================
// Linear Client Implementation
// =============================================================================

class LinearClientImpl implements LinearClient {
  private credentials: TenantCredentials;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
  }

  // ===========================================================================
  // GraphQL Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    // Linear API uses API key directly in Authorization header (no Bearer prefix)
    return {
      Authorization: this.credentials.apiKey,
      'Content-Type': 'application/json',
    };
  }

  private async graphql<T>(
    query: string,
    variables?: Record<string, unknown>
  ): Promise<T> {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ query, variables }),
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError(
        'Rate limit exceeded',
        retryAfter ? parseInt(retryAfter, 10) : 60
      );
    }

    // Handle authentication errors
    if (response.status === 401) {
      throw new AuthenticationError('Invalid API key');
    }

    const data = (await response.json()) as {
      data?: T;
      errors?: Array<{ message: string; path?: string[]; extensions?: Record<string, unknown> }>;
    };

    if (data.errors && data.errors.length > 0) {
      throw new GraphQLError(
        `Linear API error: ${data.errors[0].message}`,
        data.errors
      );
    }

    if (!data.data) {
      throw new ApiError('No data returned from Linear API', 500);
    }

    return data.data;
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      const data = await this.graphql<{ viewer: { name: string; email: string } }>(`
        query { viewer { name email } }
      `);
      return {
        connected: true,
        message: `Connected as ${data.viewer.name} (${data.viewer.email})`,
      };
    } catch (error) {
      return { connected: false, message: formatError(error) };
    }
  }

  // ===========================================================================
  // Viewer
  // ===========================================================================

  async getViewer(): Promise<User> {
    const data = await this.graphql<{ viewer: User }>(`
      query { viewer { ${USER_FRAGMENT} } }
    `);
    return data.viewer;
  }

  // ===========================================================================
  // Organization
  // ===========================================================================

  async getOrganization(): Promise<Organization> {
    const data = await this.graphql<{ organization: Organization }>(`
      query {
        organization {
          id
          name
          urlKey
          logoUrl
          createdAt
          updatedAt
          userCount
          createdIssueCount
          gitBranchFormat
          gitLinkbackMessagesEnabled
          gitPublicLinkbackMessagesEnabled
          roadmapEnabled
          samlEnabled
          scimEnabled
          subscription {
            id
            type
            seats
            seatsMinimum
            seatsMaximum
          }
        }
      }
    `);
    return data.organization;
  }

  // ===========================================================================
  // Issues
  // ===========================================================================

  async listIssues(
    params?: PaginationParams & IssueFilter
  ): Promise<Connection<Issue>> {
    const filters: string[] = [];
    if (params?.teamId) filters.push(`team: { id: { eq: "${params.teamId}" } }`);
    if (params?.projectId) filters.push(`project: { id: { eq: "${params.projectId}" } }`);
    if (params?.cycleId) filters.push(`cycle: { id: { eq: "${params.cycleId}" } }`);
    if (params?.assigneeId) filters.push(`assignee: { id: { eq: "${params.assigneeId}" } }`);
    if (params?.creatorId) filters.push(`creator: { id: { eq: "${params.creatorId}" } }`);
    if (params?.stateId) filters.push(`state: { id: { eq: "${params.stateId}" } }`);
    if (params?.priority !== undefined) filters.push(`priority: { eq: ${params.priority} }`);

    const filterStr = filters.length > 0 ? `filter: { ${filters.join(', ')} }` : '';
    const includeArchived = params?.includeArchived ? 'includeArchived: true' : '';
    const args = [filterStr, includeArchived].filter(Boolean).join(', ');

    const data = await this.graphql<{
      issues: { nodes: Issue[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        issues(first: $first, after: $after${args ? ', ' + args : ''}) {
          nodes { ${ISSUE_FRAGMENT} }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );

    // Flatten labels from connection
    const issues = data.issues.nodes.map((issue) => ({
      ...issue,
      labels: (issue.labels as unknown as { nodes: Array<{ id: string; name: string; color: string }> }).nodes || [],
    }));

    return { nodes: issues, pageInfo: data.issues.pageInfo };
  }

  async getIssue(id: string): Promise<Issue> {
    const data = await this.graphql<{ issue: Issue }>(
      `
      query($id: String!) {
        issue(id: $id) { ${ISSUE_FRAGMENT} }
      }
    `,
      { id }
    );

    // Flatten labels from connection
    const issue = {
      ...data.issue,
      labels: (data.issue.labels as unknown as { nodes: Array<{ id: string; name: string; color: string }> }).nodes || [],
    };

    return issue;
  }

  async searchIssues(
    query: string,
    params?: PaginationParams
  ): Promise<Connection<Issue>> {
    const data = await this.graphql<{
      searchIssues: { nodes: Issue[]; pageInfo: PageInfo };
    }>(
      `
      query($query: String!, $first: Int, $after: String) {
        searchIssues(query: $query, first: $first, after: $after) {
          nodes { ${ISSUE_FRAGMENT} }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { query, first: params?.first || 50, after: params?.after }
    );

    // Flatten labels from connection
    const issues = data.searchIssues.nodes.map((issue) => ({
      ...issue,
      labels: (issue.labels as unknown as { nodes: Array<{ id: string; name: string; color: string }> }).nodes || [],
    }));

    return { nodes: issues, pageInfo: data.searchIssues.pageInfo };
  }

  async createIssue(
    input: IssueCreateInput
  ): Promise<{ success: boolean; issue: Issue }> {
    const data = await this.graphql<{
      issueCreate: { success: boolean; issue: Issue };
    }>(
      `
      mutation($input: IssueCreateInput!) {
        issueCreate(input: $input) {
          success
          issue { ${ISSUE_FRAGMENT} }
        }
      }
    `,
      { input }
    );

    // Flatten labels from connection
    const issue = {
      ...data.issueCreate.issue,
      labels: (data.issueCreate.issue.labels as unknown as { nodes: Array<{ id: string; name: string; color: string }> }).nodes || [],
    };

    return { success: data.issueCreate.success, issue };
  }

  async updateIssue(
    id: string,
    input: IssueUpdateInput
  ): Promise<{ success: boolean; issue: Issue }> {
    const data = await this.graphql<{
      issueUpdate: { success: boolean; issue: Issue };
    }>(
      `
      mutation($id: String!, $input: IssueUpdateInput!) {
        issueUpdate(id: $id, input: $input) {
          success
          issue { ${ISSUE_FRAGMENT} }
        }
      }
    `,
      { id, input }
    );

    // Flatten labels from connection
    const issue = {
      ...data.issueUpdate.issue,
      labels: (data.issueUpdate.issue.labels as unknown as { nodes: Array<{ id: string; name: string; color: string }> }).nodes || [],
    };

    return { success: data.issueUpdate.success, issue };
  }

  async archiveIssue(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ issueArchive: { success: boolean } }>(
      `
      mutation($id: String!) {
        issueArchive(id: $id) { success }
      }
    `,
      { id }
    );
    return data.issueArchive;
  }

  async unarchiveIssue(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ issueUnarchive: { success: boolean } }>(
      `
      mutation($id: String!) {
        issueUnarchive(id: $id) { success }
      }
    `,
      { id }
    );
    return data.issueUnarchive;
  }

  // ===========================================================================
  // Comments
  // ===========================================================================

  async listComments(
    issueId: string,
    params?: PaginationParams
  ): Promise<Connection<Comment>> {
    const data = await this.graphql<{
      issue: { comments: { nodes: Comment[]; pageInfo: PageInfo } };
    }>(
      `
      query($issueId: String!, $first: Int, $after: String) {
        issue(id: $issueId) {
          comments(first: $first, after: $after) {
            nodes { ${COMMENT_FRAGMENT} }
            pageInfo { ${PAGE_INFO_FRAGMENT} }
          }
        }
      }
    `,
      { issueId, first: params?.first || 50, after: params?.after }
    );
    return data.issue.comments;
  }

  async createComment(
    input: CommentCreateInput
  ): Promise<{ success: boolean; comment: Comment }> {
    const data = await this.graphql<{
      commentCreate: { success: boolean; comment: Comment };
    }>(
      `
      mutation($input: CommentCreateInput!) {
        commentCreate(input: $input) {
          success
          comment { ${COMMENT_FRAGMENT} }
        }
      }
    `,
      { input }
    );
    return data.commentCreate;
  }

  async updateComment(
    id: string,
    input: CommentUpdateInput
  ): Promise<{ success: boolean; comment: Comment }> {
    const data = await this.graphql<{
      commentUpdate: { success: boolean; comment: Comment };
    }>(
      `
      mutation($id: String!, $input: CommentUpdateInput!) {
        commentUpdate(id: $id, input: $input) {
          success
          comment { ${COMMENT_FRAGMENT} }
        }
      }
    `,
      { id, input }
    );
    return data.commentUpdate;
  }

  async deleteComment(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ commentDelete: { success: boolean } }>(
      `
      mutation($id: String!) {
        commentDelete(id: $id) { success }
      }
    `,
      { id }
    );
    return data.commentDelete;
  }

  // ===========================================================================
  // Projects
  // ===========================================================================

  async listProjects(
    params?: PaginationParams & { teamId?: string }
  ): Promise<Connection<Project>> {
    const filter = params?.teamId
      ? `filter: { accessibleTeams: { id: { eq: "${params.teamId}" } } }`
      : '';

    const data = await this.graphql<{
      projects: { nodes: Project[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        projects(first: $first, after: $after${filter ? ', ' + filter : ''}) {
          nodes { ${PROJECT_FRAGMENT} }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );

    // Flatten teams and members from connections
    const projects = data.projects.nodes.map((project) => ({
      ...project,
      teams: (project.teams as unknown as { nodes: Array<{ id: string; key: string; name: string }> }).nodes || [],
      members: (project.members as unknown as { nodes: Array<{ id: string; name: string }> }).nodes || [],
    }));

    return { nodes: projects, pageInfo: data.projects.pageInfo };
  }

  async getProject(id: string): Promise<Project> {
    const data = await this.graphql<{ project: Project }>(
      `
      query($id: String!) {
        project(id: $id) { ${PROJECT_FRAGMENT} }
      }
    `,
      { id }
    );

    // Flatten teams and members from connections
    const project = {
      ...data.project,
      teams: (data.project.teams as unknown as { nodes: Array<{ id: string; key: string; name: string }> }).nodes || [],
      members: (data.project.members as unknown as { nodes: Array<{ id: string; name: string }> }).nodes || [],
    };

    return project;
  }

  async createProject(
    input: ProjectCreateInput
  ): Promise<{ success: boolean; project: Project }> {
    const data = await this.graphql<{
      projectCreate: { success: boolean; project: Project };
    }>(
      `
      mutation($input: ProjectCreateInput!) {
        projectCreate(input: $input) {
          success
          project { ${PROJECT_FRAGMENT} }
        }
      }
    `,
      { input }
    );

    // Flatten teams and members from connections
    const project = {
      ...data.projectCreate.project,
      teams: (data.projectCreate.project.teams as unknown as { nodes: Array<{ id: string; key: string; name: string }> }).nodes || [],
      members: (data.projectCreate.project.members as unknown as { nodes: Array<{ id: string; name: string }> }).nodes || [],
    };

    return { success: data.projectCreate.success, project };
  }

  async updateProject(
    id: string,
    input: ProjectUpdateInput
  ): Promise<{ success: boolean; project: Project }> {
    const data = await this.graphql<{
      projectUpdate: { success: boolean; project: Project };
    }>(
      `
      mutation($id: String!, $input: ProjectUpdateInput!) {
        projectUpdate(id: $id, input: $input) {
          success
          project { ${PROJECT_FRAGMENT} }
        }
      }
    `,
      { id, input }
    );

    // Flatten teams and members from connections
    const project = {
      ...data.projectUpdate.project,
      teams: (data.projectUpdate.project.teams as unknown as { nodes: Array<{ id: string; key: string; name: string }> }).nodes || [],
      members: (data.projectUpdate.project.members as unknown as { nodes: Array<{ id: string; name: string }> }).nodes || [],
    };

    return { success: data.projectUpdate.success, project };
  }

  async archiveProject(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ projectArchive: { success: boolean } }>(
      `
      mutation($id: String!) {
        projectArchive(id: $id) { success }
      }
    `,
      { id }
    );
    return data.projectArchive;
  }

  // ===========================================================================
  // Project Milestones
  // ===========================================================================

  async listProjectMilestones(
    projectId: string,
    params?: PaginationParams
  ): Promise<Connection<ProjectMilestone>> {
    const data = await this.graphql<{
      project: { projectMilestones: { nodes: ProjectMilestone[]; pageInfo: PageInfo } };
    }>(
      `
      query($projectId: String!, $first: Int, $after: String) {
        project(id: $projectId) {
          projectMilestones(first: $first, after: $after) {
            nodes { ${PROJECT_MILESTONE_FRAGMENT} }
            pageInfo { ${PAGE_INFO_FRAGMENT} }
          }
        }
      }
    `,
      { projectId, first: params?.first || 50, after: params?.after }
    );
    return data.project.projectMilestones;
  }

  async createProjectMilestone(
    input: ProjectMilestoneCreateInput
  ): Promise<{ success: boolean; projectMilestone: ProjectMilestone }> {
    const data = await this.graphql<{
      projectMilestoneCreate: { success: boolean; projectMilestone: ProjectMilestone };
    }>(
      `
      mutation($input: ProjectMilestoneCreateInput!) {
        projectMilestoneCreate(input: $input) {
          success
          projectMilestone { ${PROJECT_MILESTONE_FRAGMENT} }
        }
      }
    `,
      { input }
    );
    return data.projectMilestoneCreate;
  }

  async updateProjectMilestone(
    id: string,
    input: ProjectMilestoneUpdateInput
  ): Promise<{ success: boolean; projectMilestone: ProjectMilestone }> {
    const data = await this.graphql<{
      projectMilestoneUpdate: { success: boolean; projectMilestone: ProjectMilestone };
    }>(
      `
      mutation($id: String!, $input: ProjectMilestoneUpdateInput!) {
        projectMilestoneUpdate(id: $id, input: $input) {
          success
          projectMilestone { ${PROJECT_MILESTONE_FRAGMENT} }
        }
      }
    `,
      { id, input }
    );
    return data.projectMilestoneUpdate;
  }

  async deleteProjectMilestone(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ projectMilestoneDelete: { success: boolean } }>(
      `
      mutation($id: String!) {
        projectMilestoneDelete(id: $id) { success }
      }
    `,
      { id }
    );
    return data.projectMilestoneDelete;
  }

  // ===========================================================================
  // Teams
  // ===========================================================================

  async listTeams(params?: PaginationParams): Promise<Connection<Team>> {
    const data = await this.graphql<{
      teams: { nodes: Team[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        teams(first: $first, after: $after) {
          nodes { ${TEAM_FRAGMENT} }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );
    return data.teams;
  }

  async getTeam(id: string): Promise<Team> {
    const data = await this.graphql<{ team: Team }>(
      `
      query($id: String!) {
        team(id: $id) { ${TEAM_FRAGMENT} }
      }
    `,
      { id }
    );
    return data.team;
  }

  // ===========================================================================
  // Cycles
  // ===========================================================================

  async listCycles(
    teamId: string,
    params?: PaginationParams
  ): Promise<Connection<Cycle>> {
    const data = await this.graphql<{
      team: { cycles: { nodes: Cycle[]; pageInfo: PageInfo } };
    }>(
      `
      query($teamId: String!, $first: Int, $after: String) {
        team(id: $teamId) {
          cycles(first: $first, after: $after) {
            nodes { ${CYCLE_FRAGMENT} }
            pageInfo { ${PAGE_INFO_FRAGMENT} }
          }
        }
      }
    `,
      { teamId, first: params?.first || 50, after: params?.after }
    );
    return data.team.cycles;
  }

  async getCycle(id: string): Promise<Cycle> {
    const data = await this.graphql<{ cycle: Cycle }>(
      `
      query($id: String!) {
        cycle(id: $id) { ${CYCLE_FRAGMENT} }
      }
    `,
      { id }
    );
    return data.cycle;
  }

  async createCycle(
    input: CycleCreateInput
  ): Promise<{ success: boolean; cycle: Cycle }> {
    const data = await this.graphql<{
      cycleCreate: { success: boolean; cycle: Cycle };
    }>(
      `
      mutation($input: CycleCreateInput!) {
        cycleCreate(input: $input) {
          success
          cycle { ${CYCLE_FRAGMENT} }
        }
      }
    `,
      { input }
    );
    return data.cycleCreate;
  }

  async updateCycle(
    id: string,
    input: CycleUpdateInput
  ): Promise<{ success: boolean; cycle: Cycle }> {
    const data = await this.graphql<{
      cycleUpdate: { success: boolean; cycle: Cycle };
    }>(
      `
      mutation($id: String!, $input: CycleUpdateInput!) {
        cycleUpdate(id: $id, input: $input) {
          success
          cycle { ${CYCLE_FRAGMENT} }
        }
      }
    `,
      { id, input }
    );
    return data.cycleUpdate;
  }

  async archiveCycle(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ cycleArchive: { success: boolean } }>(
      `
      mutation($id: String!) {
        cycleArchive(id: $id) { success }
      }
    `,
      { id }
    );
    return data.cycleArchive;
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async listUsers(params?: PaginationParams): Promise<Connection<User>> {
    const data = await this.graphql<{
      users: { nodes: User[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        users(first: $first, after: $after) {
          nodes { ${USER_FRAGMENT} }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );
    return data.users;
  }

  async getUser(id: string): Promise<User> {
    const data = await this.graphql<{ user: User }>(
      `
      query($id: String!) {
        user(id: $id) { ${USER_FRAGMENT} }
      }
    `,
      { id }
    );
    return data.user;
  }

  // ===========================================================================
  // Labels
  // ===========================================================================

  async listLabels(
    params?: PaginationParams & { teamId?: string }
  ): Promise<Connection<IssueLabel>> {
    const filter = params?.teamId
      ? `filter: { team: { id: { eq: "${params.teamId}" } } }`
      : '';

    const data = await this.graphql<{
      issueLabels: { nodes: IssueLabel[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        issueLabels(first: $first, after: $after${filter ? ', ' + filter : ''}) {
          nodes { ${LABEL_FRAGMENT} }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );
    return data.issueLabels;
  }

  async createLabel(input: {
    teamId?: string;
    name: string;
    color?: string;
    description?: string;
    parentId?: string;
  }): Promise<{ success: boolean; issueLabel: IssueLabel }> {
    const data = await this.graphql<{
      issueLabelCreate: { success: boolean; issueLabel: IssueLabel };
    }>(
      `
      mutation($input: IssueLabelCreateInput!) {
        issueLabelCreate(input: $input) {
          success
          issueLabel { ${LABEL_FRAGMENT} }
        }
      }
    `,
      { input }
    );
    return data.issueLabelCreate;
  }

  async updateLabel(
    id: string,
    input: { name?: string; color?: string; description?: string }
  ): Promise<{ success: boolean; issueLabel: IssueLabel }> {
    const data = await this.graphql<{
      issueLabelUpdate: { success: boolean; issueLabel: IssueLabel };
    }>(
      `
      mutation($id: String!, $input: IssueLabelUpdateInput!) {
        issueLabelUpdate(id: $id, input: $input) {
          success
          issueLabel { ${LABEL_FRAGMENT} }
        }
      }
    `,
      { id, input }
    );
    return data.issueLabelUpdate;
  }

  async archiveLabel(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ issueLabelArchive: { success: boolean } }>(
      `
      mutation($id: String!) {
        issueLabelArchive(id: $id) { success }
      }
    `,
      { id }
    );
    return data.issueLabelArchive;
  }

  // ===========================================================================
  // Workflow States
  // ===========================================================================

  async listWorkflowStates(
    teamId: string,
    params?: PaginationParams
  ): Promise<Connection<WorkflowState>> {
    const data = await this.graphql<{
      team: { states: { nodes: WorkflowState[]; pageInfo: PageInfo } };
    }>(
      `
      query($teamId: String!, $first: Int, $after: String) {
        team(id: $teamId) {
          states(first: $first, after: $after) {
            nodes { ${STATE_FRAGMENT} }
            pageInfo { ${PAGE_INFO_FRAGMENT} }
          }
        }
      }
    `,
      { teamId, first: params?.first || 50, after: params?.after }
    );
    return data.team.states;
  }

  // ===========================================================================
  // Attachments
  // ===========================================================================

  async listAttachments(
    issueId: string,
    params?: PaginationParams
  ): Promise<Connection<Attachment>> {
    const data = await this.graphql<{
      issue: { attachments: { nodes: Attachment[]; pageInfo: PageInfo } };
    }>(
      `
      query($issueId: String!, $first: Int, $after: String) {
        issue(id: $issueId) {
          attachments(first: $first, after: $after) {
            nodes { ${ATTACHMENT_FRAGMENT} }
            pageInfo { ${PAGE_INFO_FRAGMENT} }
          }
        }
      }
    `,
      { issueId, first: params?.first || 50, after: params?.after }
    );
    return data.issue.attachments;
  }

  async createAttachment(
    input: AttachmentCreateInput
  ): Promise<{ success: boolean; attachment: Attachment }> {
    const data = await this.graphql<{
      attachmentCreate: { success: boolean; attachment: Attachment };
    }>(
      `
      mutation($input: AttachmentCreateInput!) {
        attachmentCreate(input: $input) {
          success
          attachment { ${ATTACHMENT_FRAGMENT} }
        }
      }
    `,
      { input }
    );
    return data.attachmentCreate;
  }

  async updateAttachment(
    id: string,
    input: AttachmentUpdateInput
  ): Promise<{ success: boolean; attachment: Attachment }> {
    const data = await this.graphql<{
      attachmentUpdate: { success: boolean; attachment: Attachment };
    }>(
      `
      mutation($id: String!, $input: AttachmentUpdateInput!) {
        attachmentUpdate(id: $id, input: $input) {
          success
          attachment { ${ATTACHMENT_FRAGMENT} }
        }
      }
    `,
      { id, input }
    );
    return data.attachmentUpdate;
  }

  async deleteAttachment(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ attachmentDelete: { success: boolean } }>(
      `
      mutation($id: String!) {
        attachmentDelete(id: $id) { success }
      }
    `,
      { id }
    );
    return data.attachmentDelete;
  }

  // ===========================================================================
  // Issue Relations
  // ===========================================================================

  async listIssueRelations(issueId: string): Promise<Connection<IssueRelation>> {
    const data = await this.graphql<{
      issue: { relations: { nodes: IssueRelation[]; pageInfo: PageInfo } };
    }>(
      `
      query($issueId: String!) {
        issue(id: $issueId) {
          relations {
            nodes {
              id
              type
              createdAt
              updatedAt
              issue { id identifier title }
              relatedIssue { id identifier title }
            }
            pageInfo { ${PAGE_INFO_FRAGMENT} }
          }
        }
      }
    `,
      { issueId }
    );
    return data.issue.relations;
  }

  async createIssueRelation(
    input: IssueRelationCreateInput
  ): Promise<{ success: boolean; issueRelation: IssueRelation }> {
    const data = await this.graphql<{
      issueRelationCreate: { success: boolean; issueRelation: IssueRelation };
    }>(
      `
      mutation($input: IssueRelationCreateInput!) {
        issueRelationCreate(input: $input) {
          success
          issueRelation {
            id
            type
            createdAt
            updatedAt
            issue { id identifier title }
            relatedIssue { id identifier title }
          }
        }
      }
    `,
      { input }
    );
    return data.issueRelationCreate;
  }

  async deleteIssueRelation(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ issueRelationDelete: { success: boolean } }>(
      `
      mutation($id: String!) {
        issueRelationDelete(id: $id) { success }
      }
    `,
      { id }
    );
    return data.issueRelationDelete;
  }

  // ===========================================================================
  // Documents
  // ===========================================================================

  async listDocuments(
    params?: PaginationParams & { projectId?: string }
  ): Promise<Connection<Document>> {
    const filter = params?.projectId
      ? `filter: { project: { id: { eq: "${params.projectId}" } } }`
      : '';

    const data = await this.graphql<{
      documents: { nodes: Document[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        documents(first: $first, after: $after${filter ? ', ' + filter : ''}) {
          nodes {
            id
            title
            content
            icon
            color
            slugId
            sortOrder
            archivedAt
            createdAt
            updatedAt
            creator { id name }
            updatedBy { id name }
            project { id name }
          }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );
    return data.documents;
  }

  async getDocument(id: string): Promise<Document> {
    const data = await this.graphql<{ document: Document }>(
      `
      query($id: String!) {
        document(id: $id) {
          id
          title
          content
          contentData
          icon
          color
          slugId
          sortOrder
          archivedAt
          createdAt
          updatedAt
          creator { id name }
          updatedBy { id name }
          project { id name }
        }
      }
    `,
      { id }
    );
    return data.document;
  }

  async createDocument(
    input: DocumentCreateInput
  ): Promise<{ success: boolean; document: Document }> {
    const data = await this.graphql<{
      documentCreate: { success: boolean; document: Document };
    }>(
      `
      mutation($input: DocumentCreateInput!) {
        documentCreate(input: $input) {
          success
          document {
            id
            title
            content
            icon
            color
            slugId
            sortOrder
            createdAt
            updatedAt
            creator { id name }
            project { id name }
          }
        }
      }
    `,
      { input }
    );
    return data.documentCreate;
  }

  async updateDocument(
    id: string,
    input: DocumentUpdateInput
  ): Promise<{ success: boolean; document: Document }> {
    const data = await this.graphql<{
      documentUpdate: { success: boolean; document: Document };
    }>(
      `
      mutation($id: String!, $input: DocumentUpdateInput!) {
        documentUpdate(id: $id, input: $input) {
          success
          document {
            id
            title
            content
            icon
            color
            slugId
            sortOrder
            createdAt
            updatedAt
            creator { id name }
            updatedBy { id name }
            project { id name }
          }
        }
      }
    `,
      { id, input }
    );
    return data.documentUpdate;
  }

  // ===========================================================================
  // Initiatives
  // ===========================================================================

  async listInitiatives(params?: PaginationParams): Promise<Connection<Initiative>> {
    const data = await this.graphql<{
      initiatives: { nodes: Initiative[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        initiatives(first: $first, after: $after) {
          nodes {
            id
            name
            description
            icon
            color
            sortOrder
            status
            targetDate
            archivedAt
            createdAt
            updatedAt
            creator { id name }
            owner { id name }
          }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );
    return data.initiatives;
  }

  // ===========================================================================
  // Roadmaps
  // ===========================================================================

  async listRoadmaps(params?: PaginationParams): Promise<Connection<Roadmap>> {
    const data = await this.graphql<{
      roadmaps: { nodes: Roadmap[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        roadmaps(first: $first, after: $after) {
          nodes {
            id
            name
            description
            slugId
            sortOrder
            archivedAt
            createdAt
            updatedAt
            creator { id name }
            owner { id name }
            organization { id name }
          }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );
    return data.roadmaps;
  }

  // ===========================================================================
  // Notifications
  // ===========================================================================

  async listNotifications(params?: PaginationParams): Promise<Connection<Notification>> {
    const data = await this.graphql<{
      notifications: { nodes: Notification[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        notifications(first: $first, after: $after) {
          nodes {
            id
            type
            readAt
            emailedAt
            snoozedUntilAt
            archivedAt
            createdAt
            updatedAt
            actor { id name }
            user { id name }
            issue { id identifier title }
            comment { id }
            team { id name }
            project { id name }
          }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );
    return data.notifications;
  }

  async markNotificationAsRead(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ notificationUpdate: { success: boolean } }>(
      `
      mutation($id: String!) {
        notificationUpdate(id: $id, input: { readAt: "${new Date().toISOString()}" }) { success }
      }
    `,
      { id }
    );
    return data.notificationUpdate;
  }

  async archiveNotification(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ notificationArchive: { success: boolean } }>(
      `
      mutation($id: String!) {
        notificationArchive(id: $id) { success }
      }
    `,
      { id }
    );
    return data.notificationArchive;
  }

  // ===========================================================================
  // Webhooks
  // ===========================================================================

  async listWebhooks(params?: PaginationParams): Promise<Connection<Webhook>> {
    const data = await this.graphql<{
      webhooks: { nodes: Webhook[]; pageInfo: PageInfo };
    }>(
      `
      query($first: Int, $after: String) {
        webhooks(first: $first, after: $after) {
          nodes {
            id
            label
            url
            enabled
            resourceTypes
            allPublicTeams
            createdAt
            updatedAt
            creator { id name }
            team { id name }
          }
          pageInfo { ${PAGE_INFO_FRAGMENT} }
        }
      }
    `,
      { first: params?.first || 50, after: params?.after }
    );
    return data.webhooks;
  }

  async createWebhook(
    input: WebhookCreateInput
  ): Promise<{ success: boolean; webhook: Webhook }> {
    const data = await this.graphql<{
      webhookCreate: { success: boolean; webhook: Webhook };
    }>(
      `
      mutation($input: WebhookCreateInput!) {
        webhookCreate(input: $input) {
          success
          webhook {
            id
            label
            url
            enabled
            resourceTypes
            allPublicTeams
            createdAt
            updatedAt
            creator { id name }
            team { id name }
          }
        }
      }
    `,
      { input }
    );
    return data.webhookCreate;
  }

  async updateWebhook(
    id: string,
    input: WebhookUpdateInput
  ): Promise<{ success: boolean; webhook: Webhook }> {
    const data = await this.graphql<{
      webhookUpdate: { success: boolean; webhook: Webhook };
    }>(
      `
      mutation($id: String!, $input: WebhookUpdateInput!) {
        webhookUpdate(id: $id, input: $input) {
          success
          webhook {
            id
            label
            url
            enabled
            resourceTypes
            allPublicTeams
            createdAt
            updatedAt
            creator { id name }
            team { id name }
          }
        }
      }
    `,
      { id, input }
    );
    return data.webhookUpdate;
  }

  async deleteWebhook(id: string): Promise<{ success: boolean }> {
    const data = await this.graphql<{ webhookDelete: { success: boolean } }>(
      `
      mutation($id: String!) {
        webhookDelete(id: $id) { success }
      }
    `,
      { id }
    );
    return data.webhookDelete;
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Linear client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createLinearClient(credentials: TenantCredentials): LinearClient {
  return new LinearClientImpl(credentials);
}
