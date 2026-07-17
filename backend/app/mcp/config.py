from pydantic import BaseModel


class MCPServerConfig(BaseModel):
    name: str
    enabled: bool = True
    transport: str = "stdio"
    command: str | None = None
    url: str | None = None


DEFAULT_MCP_SERVERS: list[MCPServerConfig] = [
    MCPServerConfig(name="builtin-tools", transport="internal"),
]
