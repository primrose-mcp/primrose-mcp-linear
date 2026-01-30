# Linear MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/linear)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for integrating with Linear, the modern issue tracking platform. This server enables AI assistants to manage issues, projects, cycles, and more through Linear's GraphQL API.

## Features

- **Attachment Management** - Manage issue attachments
- **Comment Management** - Add and manage issue comments
- **Cycle Management** - Plan and track development cycles
- **Document Management** - Create and manage project documents
- **Issue Management** - Full issue lifecycle management
- **Label Management** - Organize issues with labels
- **Notification Management** - Access and manage notifications
- **Project Management** - Create and manage projects
- **Relation Management** - Link related issues
- **Roadmap Management** - Plan and visualize roadmaps
- **Team Management** - Manage teams and team settings
- **User Management** - Access user information
- **Webhook Management** - Configure webhook subscriptions

## Quick Start

The easiest way to get started is using the [Primrose SDK](https://github.com/primrose-ai/primrose-mcp):

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseClient } from 'primrose-mcp';

const client = new PrimroseClient({
  service: 'linear',
  headers: {
    'X-Linear-API-Key': 'your-api-key'
  }
});
```

## Manual Installation

```bash
# Clone and install
git clone https://github.com/primrose-ai/primrose-mcp-linear.git
cd primrose-mcp-linear
npm install

# Build
npm run build

# Run locally
npm run dev
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Linear-API-Key` | Linear API key for authentication |

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CHARACTER_LIMIT` | 50000 | Maximum response character limit |
| `DEFAULT_PAGE_SIZE` | 50 | Default pagination size |
| `MAX_PAGE_SIZE` | 100 | Maximum pagination size |

## Available Tools

### Attachment Tools
- Create attachments
- List attachments
- Delete attachments

### Comment Tools
- Create comments
- Update comments
- Delete comments
- List comments

### Cycle Tools
- List cycles
- Create cycles
- Update cycles
- Add issues to cycles

### Document Tools
- Create documents
- Update documents
- Delete documents
- List documents

### Issue Tools
- Create issues
- Update issues
- Search issues
- Delete issues
- Archive issues
- Assign issues

### Label Tools
- Create labels
- Update labels
- Apply labels to issues
- List labels

### Notification Tools
- List notifications
- Mark as read
- Archive notifications

### Project Tools
- Create projects
- Update projects
- Delete projects
- List projects
- Manage project members

### Relation Tools
- Create issue relations
- Delete relations
- List related issues

### Roadmap Tools
- Access roadmaps
- Manage roadmap items
- Update roadmap planning

### Team Tools
- List teams
- Get team details
- Manage team settings
- Access team workflows

### User Tools
- Get user information
- List team members
- Search users

### Webhook Tools
- Create webhooks
- Delete webhooks
- List webhooks

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Run type checking
npm run typecheck
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Linear API Documentation](https://developers.linear.app/docs)
- [Linear GraphQL API](https://studio.apollographql.com/public/Linear-API/home)
- [Model Context Protocol](https://modelcontextprotocol.io/)

## License

MIT
