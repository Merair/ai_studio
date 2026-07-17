from app.mcp.registry import MCPRegistry, MCPTool


def http_request(url: str, method: str = "GET") -> dict:
    return {"url": url, "method": method, "status": "stub"}


def register_http_tools(registry: MCPRegistry) -> None:
    registry.register_tool(
        MCPTool(
            name="http.request",
            description="Send HTTP request to external service",
            handler=http_request,
        )
    )
