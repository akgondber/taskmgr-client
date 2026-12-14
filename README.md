# TaskMgr - Frontend Client

> A modern web client for managing projects and tasks. Built with React, TypeScript, Ant Design, and Zustand, etc.

## System Overview & Roles

![system-overview](media/system-overview.png)

## Where is the server app?

The backend written in Java for this project is located in a separate repository: [taskmgr-server](https://github.com/akgondber/taskmgr-server)


## Screenshots

### Workspace View

![workspace](media/workspace.png)

### Task Details

<img src="media/task-details.png" alt="Task Details" width="480" />

## Tech Stack

- Core: React, TypeScript, Vite
- UI Framework: Ant Design (antd), @ant-design/icons
- State Management: Zustand
- Drag-and-Drop: @atlaskit/pragmatic-drag-and-drop
- HTTP Client: Axios

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run in Development Mode

```bash
npm run dev
```

The application will be available at http://localhost:5173.

### Build for Production

```bash
npm run build
```

## LICENSE

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
