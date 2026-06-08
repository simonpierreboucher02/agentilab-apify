<div align="center">

# Apify

### Apify's API for the web-scraping & automation platform: search a store of 5,000+ ready-made Actors, run them synchronously or asynchronously to scrape websites (Instagram, Google Maps, search results, e-commerce, and more), poll runs, and fetch results from datasets and key-value stores.

![Provider](https://img.shields.io/badge/provider-Apify-6E56CF)
![Docs](https://img.shields.io/badge/docs-50_pages-blue)
![MCP tools](https://img.shields.io/badge/MCP_tools-8-22C55E)
![Skill](https://img.shields.io/badge/skill-4_recipes-F97316)
![API docs](https://img.shields.io/badge/API-✓-success)
![MCP server](https://img.shields.io/badge/MCP-✓-success)
![Agent skill](https://img.shields.io/badge/Skill-✓-success)

</div>

---

> **Author:** [Simon-Pierre Boucher](https://github.com/simonpierreboucher02) · spbou4@icloud.com
> Part of the **[AgentiLab](https://www.agentilab.ai)** provider knowledge base.

**Categories:** Web Scraping · Data Extraction · Browser Automation

**Tags:** `web-scraping` `apify` `actors` `crawler` `automation` `datasets` `data-extraction` `rag` `agents`

This repository bundles everything an AI agent (or a developer) needs to use the
**Apify** API: human-readable **documentation**, a ready-to-run **MCP server**, and a
packaged **agent skill**.

## 📊 At a glance

| Asset | Contents |
|-------|----------|
| 📚 **API docs** | 50 markdown pages |
| 🔌 **MCP server** | 8 tools · 33 TypeScript files |
| 🧠 **Agent skill** | 4 recipes · 2 prompts |
| 🗂️ **Total files** | 117 |
| 🔑 **Env vars** | `APIFY_API_KEY` |
| 🛡️ **Auth** | Bearer token (Authorization header) or ?token= query param. Tokens start with 'apify_api_'. Get one at https://console.apify.com/settings/integrations. |
| 💳 **Pricing** | Usage-based: billed per compute unit (CU) plus per-Actor rental / pay-per-result on Store Actors. Free monthly platform credits; paid plans (Starter/Scale/Business). |

## 📦 What's inside

### 📚 `api-docs/` — Documentation
Structured, example-rich docs covering overview, getting started, the full API
reference, code examples, agent integrations, production patterns and recipes.
Start at [`api-docs/README.md`](api-docs/README.md).

### 🔌 `mcp/` — Model Context Protocol server
A typed MCP server exposing Apify as agent tools:

`apify_search_actors` · `apify_get_actor` · `apify_run_actor` · `apify_start_actor` · `apify_get_run` · `apify_get_dataset_items` · `apify_list_runs` · `apify_request`

Install, configuration and a tools reference live in
[`mcp/README.md`](mcp/README.md) and [`mcp/docs/`](mcp/docs).
Drop-in client config: [`mcp/examples/claude-desktop-config.json`](mcp/examples/claude-desktop-config.json).

### 🧠 `skill/` — Agent skill
A portable skill (recipes, prompts, reference and evaluation tests) that teaches
an agent how to use Apify effectively. See [`skill/SKILL.md`](skill/SKILL.md).

## 🚀 Quick start (MCP server)

```bash
cd mcp/server
npm install
cp .env.example .env        # set APIFY_API_KEY
npm run build && npm start
```

Then point any MCP client (e.g. Claude Desktop) at the server using the example config.

## 🔗 Links

- 🌐 Website: https://apify.com
- 📖 Official docs: https://docs.apify.com/api/v2
- 🧪 AgentiLab: https://www.agentilab.ai

## 👤 Author

**Simon-Pierre Boucher**
GitHub: [@simonpierreboucher02](https://github.com/simonpierreboucher02) · Email: spbou4@icloud.com
