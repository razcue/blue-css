---
capability: mcp
---

# Mcp

## Purpose
What an AI client can ask Blue CSS through its MCP server, `blue-css mcp`.

## Requirements

### mcp.R1 — Docs of the installed version
The MCP server shall list the English docs pages and return each one as Markdown, from the installed package.

#### mcp.R1.S1 — Find and read a page @simple
- Given a client connected to `npx @razcue/blue-css mcp`
- When it calls `list-pages` and then `get-page` with the path of Forms
- Then it gets every docs page with a description, then the Forms page with its examples

#### mcp.R1.S2 — Unknown page @exception
- Given a connected client
- When it calls `get-page` with `/recipes/nothing`
- Then it gets an error that says to use `list-pages`, and the server keeps answering

#### mcp.R1.S3 — No network @boundary
- Given a computer with the package installed and no network
- When a client asks for a page
- Then it gets the page

### mcp.R2 — Check HTML
When a client sends HTML to `check-html`, the MCP server shall return the Blue styles it uses and its problems, each with the element and the fix.

#### mcp.R2.S1 — Good HTML @zero
- Given the forms recipe from the docs
- When it is checked
- Then there are no problems and the form styles are listed

#### mcp.R2.S2 — Several problems @many
- Given `<div role="button">`, a field without a label and an image without `alt`
- When they are checked
- Then there are three problems, each naming its element and the fix

#### mcp.R2.S3 — Unknown value @exception
- Given `<button data-variant="danger">`
- When it is checked
- Then the problem names the values that exist

#### mcp.R2.S4 — Classes @boundary
- Given a Tailwind class on a semantic element
- When it is checked
- Then it is a note, not a problem, because Blue CSS works next to Tailwind

### mcp.R3 — Read only
The MCP server shall not write files or send data over the network.

#### mcp.R3.S1 — Nothing changes @interface
- Given a project folder and a connected client
- When every tool is called
- Then no file changes, no network request is made and each tool is declared read-only

### mcp.R4 — Any client
The MCP server shall work with any MCP client that starts local servers.

#### mcp.R4.S1 — Official client library @interface
- Given the client from the official MCP SDK
- When it connects and lists the tools
- Then it gets the three tools with their input described

#### mcp.R4.S2 — Wrong input @exception
- Given a connected client
- When it calls `check-html` without HTML, or a tool that does not exist
- Then it gets an error that says what is missing, and the server keeps answering
