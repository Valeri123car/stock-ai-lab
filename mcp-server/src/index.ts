#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StocklabApi } from './api.ts';
import { preberiConfig } from './config.ts';
import { ustvariStreznik } from './server.ts';

// stdout je rezerviran za protokol MCP; dnevnik gre na stderr.
try {
  const config = preberiConfig();
  const server = ustvariStreznik(new StocklabApi(config));
  await server.connect(new StdioServerTransport());
  console.error(`StockLab MCP strežnik teče (API ${config.apiUrl}).`);
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}
