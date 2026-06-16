# MCP setup for AI Interview

This workspace includes two MCP entries in `.vscode/mcp.json`:

1. `playwright` — lets VS Code/Copilot Agent test the running website in a real browser.
2. `docker-mcp-gateway` — connects VS Code to Docker Desktop MCP Toolkit, if Docker Desktop MCP is enabled on your system.

Use the Playwright server first for website testing. Docker MCP requires Docker Desktop with MCP Toolkit support.

Suggested Agent prompt:

```text
Use Playwright MCP. Open http://localhost:5173 and test registration, login, dashboard, creating a mock interview, MCQ practice, written answer feedback, and video interview UI. Report console errors and failed network requests, then suggest minimal fixes.
```
