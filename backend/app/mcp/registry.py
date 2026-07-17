from dataclasses import dataclass, field
from typing import Any, Callable

from app.mcp.config import DEFAULT_MCP_SERVERS, MCPServerConfig


@dataclass
class MCPTool:
    name: str
    description: str
    handler: Callable[..., Any]


@dataclass
class MCPRegistry:
    servers: list[MCPServerConfig] = field(default_factory=list)
    tools: dict[str, MCPTool] = field(default_factory=dict)

    def register_tool(self, tool: MCPTool) -> None:
        self.tools[tool.name] = tool

    def list_tools(self) -> list[MCPTool]:
        return list(self.tools.values())

    def list_servers(self) -> list[MCPServerConfig]:
        return self.servers


mcp_registry = MCPRegistry(servers=list(DEFAULT_MCP_SERVERS))
