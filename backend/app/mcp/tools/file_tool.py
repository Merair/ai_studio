from app.mcp.registry import MCPRegistry, MCPTool


def read_file(path: str) -> dict:
    return {"path": path, "status": "stub", "content": None}


def register_file_tools(registry: MCPRegistry) -> None:
    registry.register_tool(
        MCPTool(
            name="file.read",
            description="Read file content from workspace",
            handler=read_file,
        )
    )
