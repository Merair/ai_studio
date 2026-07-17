from app.mcp.registry import MCPRegistry, MCPTool


def invoke_api(route: str, payload: dict | None = None) -> dict:
    return {"route": route, "payload": payload or {}, "status": "stub"}


def register_fastapi_tools(registry: MCPRegistry) -> None:
    registry.register_tool(
        MCPTool(
            name="fastapi.invoke",
            description="Invoke internal FastAPI route",
            handler=invoke_api,
        )
    )
