from app.mcp.registry import mcp_registry
from app.mcp.tools.fastapi_tool import register_fastapi_tools
from app.mcp.tools.file_tool import register_file_tools
from app.mcp.tools.http_tool import register_http_tools


def init_mcp() -> None:
    register_file_tools(mcp_registry)
    register_http_tools(mcp_registry)
    register_fastapi_tools(mcp_registry)


def get_mcp_status() -> dict:
    return {
        "servers": [server.model_dump() for server in mcp_registry.list_servers()],
        "tools": [
            {"name": tool.name, "description": tool.description}
            for tool in mcp_registry.list_tools()
        ],
    }
