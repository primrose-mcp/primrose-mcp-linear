/**
 * Linear Entity Types
 *
 * Type definitions for Linear API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor?: string;
  endCursor?: string;
}

export interface PaginationParams {
  first?: number;
  after?: string;
  last?: number;
  before?: string;
  includeArchived?: boolean;
}

export interface Connection<T> {
  nodes: T[];
  pageInfo: PageInfo;
}

// =============================================================================
// User
// =============================================================================

export interface User {
  id: string;
  name: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  active: boolean;
  admin: boolean;
  guest: boolean;
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// Team
// =============================================================================

export interface Team {
  id: string;
  key: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  private: boolean;
  issueCount: number;
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// Workflow State
// =============================================================================

export interface WorkflowState {
  id: string;
  name: string;
  color: string;
  description?: string;
  position: number;
  type: WorkflowStateType;
  team: { id: string; name: string };
}

export type WorkflowStateType = 'backlog' | 'unstarted' | 'started' | 'completed' | 'canceled';

// =============================================================================
// Issue Label
// =============================================================================

export interface IssueLabel {
  id: string;
  name: string;
  description?: string;
  color: string;
  isGroup: boolean;
  parent?: { id: string; name: string };
  team?: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// Issue
// =============================================================================

export interface Issue {
  id: string;
  identifier: string;
  title: string;
  description?: string;
  descriptionState?: string;
  priority: number;
  priorityLabel: string;
  estimate?: number;
  sortOrder: number;
  boardOrder: number;
  subIssueSortOrder?: number;
  url: string;
  branchName?: string;
  customerTicketCount: number;
  dueDate?: string;
  slaStartedAt?: string;
  slaBreachesAt?: string;
  trashed?: boolean;
  snoozedUntilAt?: string;
  startedAt?: string;
  completedAt?: string;
  canceledAt?: string;
  autoClosedAt?: string;
  autoArchivedAt?: string;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
  state: { id: string; name: string; type: string; color: string };
  team: { id: string; key: string; name: string };
  assignee?: { id: string; name: string; email: string };
  creator?: { id: string; name: string };
  parent?: { id: string; identifier: string; title: string };
  project?: { id: string; name: string; icon?: string; color?: string };
  projectMilestone?: { id: string; name: string };
  cycle?: { id: string; number: number; name?: string };
  labels: Array<{ id: string; name: string; color: string }>;
}

export interface IssueCreateInput {
  teamId: string;
  title: string;
  description?: string;
  priority?: number;
  estimate?: number;
  assigneeId?: string;
  subscriberIds?: string[];
  labelIds?: string[];
  projectId?: string;
  projectMilestoneId?: string;
  cycleId?: string;
  stateId?: string;
  parentId?: string;
  dueDate?: string;
  sortOrder?: number;
}

export interface IssueUpdateInput {
  title?: string;
  description?: string;
  priority?: number;
  estimate?: number;
  assigneeId?: string | null;
  subscriberIds?: string[];
  labelIds?: string[];
  projectId?: string | null;
  projectMilestoneId?: string | null;
  cycleId?: string | null;
  stateId?: string;
  parentId?: string | null;
  dueDate?: string | null;
  sortOrder?: number;
  boardOrder?: number;
  trashed?: boolean;
  snoozedUntilAt?: string | null;
}

export interface IssueFilter {
  teamId?: string;
  projectId?: string;
  cycleId?: string;
  assigneeId?: string;
  creatorId?: string;
  stateId?: string;
  labelIds?: string[];
  priority?: number;
  estimate?: number;
}

// =============================================================================
// Comment
// =============================================================================

export interface Comment {
  id: string;
  body: string;
  bodyData?: string;
  url: string;
  createdAt: string;
  updatedAt: string;
  editedAt?: string;
  archivedAt?: string;
  issue: { id: string; identifier: string; title: string };
  user?: { id: string; name: string; avatarUrl?: string };
  parent?: { id: string };
  reactionData?: unknown[];
}

export interface CommentCreateInput {
  issueId: string;
  body: string;
  bodyData?: string;
  parentId?: string;
  createAsUser?: string;
  displayIconUrl?: string;
}

export interface CommentUpdateInput {
  body?: string;
  bodyData?: string;
}

// =============================================================================
// Project
// =============================================================================

export interface Project {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  state: string;
  progress: number;
  scope: number;
  slugId: string;
  url: string;
  targetDate?: string;
  startDate?: string;
  startedAt?: string;
  completedAt?: string;
  canceledAt?: string;
  autoArchivedAt?: string;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
  sortOrder: number;
  issueCountHistory: number[];
  completedIssueCountHistory: number[];
  scopeHistory: number[];
  completedScopeHistory: number[];
  lead?: { id: string; name: string };
  creator?: { id: string; name: string };
  teams: Array<{ id: string; key: string; name: string }>;
  members: Array<{ id: string; name: string }>;
}

export interface ProjectCreateInput {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  state?: string;
  teamIds: string[];
  leadId?: string;
  memberIds?: string[];
  targetDate?: string;
  startDate?: string;
  sortOrder?: number;
}

export interface ProjectUpdateInput {
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
  state?: string;
  leadId?: string | null;
  memberIds?: string[];
  targetDate?: string | null;
  startDate?: string | null;
  sortOrder?: number;
}

// =============================================================================
// Project Milestone
// =============================================================================

export interface ProjectMilestone {
  id: string;
  name: string;
  description?: string;
  sortOrder: number;
  targetDate?: string;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
  project: { id: string; name: string };
}

export interface ProjectMilestoneCreateInput {
  projectId: string;
  name: string;
  description?: string;
  targetDate?: string;
  sortOrder?: number;
}

export interface ProjectMilestoneUpdateInput {
  name?: string;
  description?: string;
  targetDate?: string | null;
  sortOrder?: number;
}

// =============================================================================
// Cycle
// =============================================================================

export interface Cycle {
  id: string;
  number: number;
  name?: string;
  description?: string;
  startsAt: string;
  endsAt: string;
  completedAt?: string;
  autoArchivedAt?: string;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
  progress: number;
  scope: number;
  issueCountHistory: number[];
  completedIssueCountHistory: number[];
  scopeHistory: number[];
  completedScopeHistory: number[];
  team: { id: string; key: string; name: string };
}

export interface CycleCreateInput {
  teamId: string;
  name?: string;
  description?: string;
  startsAt: string;
  endsAt: string;
}

export interface CycleUpdateInput {
  name?: string;
  description?: string;
  startsAt?: string;
  endsAt?: string;
  completedAt?: string | null;
}

// =============================================================================
// Attachment
// =============================================================================

export interface Attachment {
  id: string;
  title: string;
  subtitle?: string;
  url: string;
  metadata?: Record<string, unknown>;
  source?: Record<string, unknown>;
  sourceType?: string;
  groupBySource: boolean;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
  issue: { id: string; identifier: string; title: string };
  creator?: { id: string; name: string };
}

export interface AttachmentCreateInput {
  issueId: string;
  title: string;
  subtitle?: string;
  url: string;
  iconUrl?: string;
  metadata?: Record<string, unknown>;
  groupBySource?: boolean;
  commentBody?: string;
  commentBodyData?: string;
  createAsUser?: string;
}

export interface AttachmentUpdateInput {
  title?: string;
  subtitle?: string;
  url?: string;
  iconUrl?: string;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// Initiative
// =============================================================================

export interface Initiative {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  sortOrder: number;
  status: string;
  targetDate?: string;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
  creator?: { id: string; name: string };
  owner?: { id: string; name: string };
}

// =============================================================================
// Roadmap
// =============================================================================

export interface Roadmap {
  id: string;
  name: string;
  description?: string;
  slugId: string;
  sortOrder: number;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
  creator?: { id: string; name: string };
  owner?: { id: string; name: string };
  organization: { id: string; name: string };
}

// =============================================================================
// Document
// =============================================================================

export interface Document {
  id: string;
  title: string;
  content?: string;
  contentData?: string;
  icon?: string;
  color?: string;
  slugId: string;
  sortOrder: number;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
  creator?: { id: string; name: string };
  updatedBy?: { id: string; name: string };
  project?: { id: string; name: string };
}

export interface DocumentCreateInput {
  title: string;
  content?: string;
  contentData?: string;
  icon?: string;
  color?: string;
  projectId?: string;
}

export interface DocumentUpdateInput {
  title?: string;
  content?: string;
  contentData?: string;
  icon?: string;
  color?: string;
  projectId?: string | null;
}

// =============================================================================
// Issue Relation
// =============================================================================

export interface IssueRelation {
  id: string;
  type: IssueRelationType;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
  issue: { id: string; identifier: string; title: string };
  relatedIssue: { id: string; identifier: string; title: string };
}

export type IssueRelationType = 'blocks' | 'duplicate' | 'related';

export interface IssueRelationCreateInput {
  issueId: string;
  relatedIssueId: string;
  type: IssueRelationType;
}

// =============================================================================
// Notification
// =============================================================================

export interface Notification {
  id: string;
  type: string;
  readAt?: string;
  emailedAt?: string;
  snoozedUntilAt?: string;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
  actor?: { id: string; name: string };
  user: { id: string; name: string };
  issue?: { id: string; identifier: string; title: string };
  comment?: { id: string };
  team?: { id: string; name: string };
  project?: { id: string; name: string };
}

// =============================================================================
// Webhook
// =============================================================================

export interface Webhook {
  id: string;
  label?: string;
  url: string;
  enabled: boolean;
  resourceTypes: string[];
  allPublicTeams: boolean;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
  creator?: { id: string; name: string };
  team?: { id: string; name: string };
}

export interface WebhookCreateInput {
  label?: string;
  url: string;
  resourceTypes: string[];
  teamId?: string;
  allPublicTeams?: boolean;
  enabled?: boolean;
  secret?: string;
}

export interface WebhookUpdateInput {
  label?: string;
  url?: string;
  resourceTypes?: string[];
  enabled?: boolean;
  secret?: string;
}

// =============================================================================
// Organization
// =============================================================================

export interface Organization {
  id: string;
  name: string;
  urlKey: string;
  logoUrl?: string;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
  userCount: number;
  createdIssueCount: number;
  gitBranchFormat?: string;
  gitLinkbackMessagesEnabled: boolean;
  gitPublicLinkbackMessagesEnabled: boolean;
  roadmapEnabled: boolean;
  samlEnabled: boolean;
  scimEnabled: boolean;
  subscription?: {
    id: string;
    type: string;
    seats: number;
    seatsMinimum: number;
    seatsMaximum: number;
  };
}

// =============================================================================
// Custom View
// =============================================================================

export interface CustomView {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  filterData?: Record<string, unknown>;
  shared: boolean;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
  creator?: { id: string; name: string };
  owner?: { id: string; name: string };
  team?: { id: string; name: string };
  project?: { id: string; name: string };
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';
