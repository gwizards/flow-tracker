#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const Table = require('cli-table3');
const fs = require('fs');
const path = require('path');
const os = require('os');

const program = new Command();

// Storage path
const FLOW_DIR = path.join(os.homedir(), '.flow');
const DEALS_FILE = path.join(FLOW_DIR, 'deals.json');

// Ensure storage directory exists
function ensureStorage() {
  if (!fs.existsSync(FLOW_DIR)) {
    fs.mkdirSync(FLOW_DIR, { recursive: true });
  }
  if (!fs.existsSync(DEALS_FILE)) {
    fs.writeFileSync(DEALS_FILE, JSON.stringify({ deals: [], nextId: 1 }, null, 2));
  }
}

// Read deals from storage
function readDeals() {
  ensureStorage();
  const data = fs.readFileSync(DEALS_FILE, 'utf8');
  return JSON.parse(data);
}

// Write deals to storage
function writeDeals(data) {
  ensureStorage();
  fs.writeFileSync(DEALS_FILE, JSON.stringify(data, null, 2));
}

// Format date relative
function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
}

// Status emoji
function statusEmoji(status) {
  const emojis = {
    hot: '🔥',
    warm: '☀️',
    cold: '❄️',
    won: '🎉',
    lost: '💀'
  };
  return emojis[status] || '❓';
}

// Status color
function statusColor(status) {
  const colors = {
    hot: chalk.red,
    warm: chalk.yellow,
    cold: chalk.blue,
    won: chalk.green,
    lost: chalk.gray
  };
  return colors[status] || chalk.white;
}

program
  .name('flow')
  .description('Track B2B deals and opportunities')
  .version('1.0.0');

// Add command
program
  .command('add <name>')
  .description('Add a new deal')
  .option('-s, --sector <sector>', 'Sector (igaming, legaltech, etc.)')
  .option('--status <status>', 'Status (hot, warm, cold)', 'warm')
  .option('--source <source>', 'Where it came from')
  .option('--notes <notes>', 'Additional notes')
  .option('-v, --value <value>', 'Potential deal value', parseInt)
  .action((name, options) => {
    const data = readDeals();
    const deal = {
      id: data.nextId++,
      name,
      sector: options.sector || 'general',
      status: options.status,
      source: options.source || 'manual',
      notes: options.notes || '',
      value: options.value || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    data.deals.push(deal);
    writeDeals(data);
    console.log(chalk.green('✓') + ` Added deal #${deal.id}`);
  });

// List command
program
  .command('list')
  .description('List all deals')
  .option('-s, --sector <sector>', 'Filter by sector')
  .option('--status <status>', 'Filter by status')
  .option('--sort <field>', 'Sort by field (id, name, status, created)', 'id')
  .action((options) => {
    const data = readDeals();
    let deals = data.deals;

    // Apply filters
    if (options.sector) {
      deals = deals.filter(d => d.sector.toLowerCase() === options.sector.toLowerCase());
    }
    if (options.status) {
      deals = deals.filter(d => d.status === options.status);
    }

    // Sort
    if (options.sort === 'created') {
      deals.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (options.sort === 'name') {
      deals.sort((a, b) => a.name.localeCompare(b.name));
    } else if (options.sort === 'status') {
      deals.sort((a, b) => a.status.localeCompare(b.status));
    } else {
      deals.sort((a, b) => a.id - b.id);
    }

    if (deals.length === 0) {
      console.log(chalk.gray('No deals found. Use "flow add" to create one.'));
      return;
    }

    const table = new Table({
      head: ['ID', 'Name', 'Sector', 'Status', 'Value', 'Created'].map(h => chalk.cyan(h)),
      colWidths: [6, 30, 15, 12, 12, 15]
    });

    deals.forEach(deal => {
      table.push([
        deal.id,
        deal.name.length > 28 ? deal.name.substring(0, 25) + '...' : deal.name,
        deal.sector,
        statusColor(deal.status)(`${statusEmoji(deal.status)} ${deal.status}`),
        deal.value ? `$${(deal.value / 1000).toFixed(0)}k` : '-',
        formatDate(deal.createdAt)
      ]);
    });

    console.log(table.toString());
    console.log(chalk.gray(`\nTotal: ${deals.length} deal${deals.length !== 1 ? 's' : ''}`));
  });

// View command
program
  .command('view <id>')
  .description('View deal details')
  .action((id) => {
    const data = readDeals();
    const deal = data.deals.find(d => d.id === parseInt(id));
    
    if (!deal) {
      console.log(chalk.red('✗') + ` Deal #${id} not found`);
      return;
    }

    console.log(chalk.cyan.bold(`\n📋 Deal #${deal.id}`));
    console.log(chalk.gray('─'.repeat(50)));
    console.log(chalk.bold('Name:'), deal.name);
    console.log(chalk.bold('Sector:'), deal.sector);
    console.log(chalk.bold('Status:'), statusColor(deal.status)(`${statusEmoji(deal.status)} ${deal.status}`));
    console.log(chalk.bold('Source:'), deal.source);
    if (deal.value) console.log(chalk.bold('Value:'), chalk.green(`$${deal.value.toLocaleString()}`));
    if (deal.notes) console.log(chalk.bold('Notes:'), deal.notes);
    console.log(chalk.bold('Created:'), formatDate(deal.createdAt), chalk.gray(`(${new Date(deal.createdAt).toLocaleString()})`));
    console.log(chalk.bold('Updated:'), formatDate(deal.updatedAt), chalk.gray(`(${new Date(deal.updatedAt).toLocaleString()})`));
    console.log(chalk.gray('─'.repeat(50)) + '\n');
  });

// Update command
program
  .command('update <id>')
  .description('Update a deal')
  .option('--name <name>', 'New name')
  .option('-s, --sector <sector>', 'New sector')
  .option('--status <status>', 'New status')
  .option('--source <source>', 'New source')
  .option('--notes <notes>', 'New notes')
  .option('-v, --value <value>', 'New value', parseInt)
  .action((id, options) => {
    const data = readDeals();
    const deal = data.deals.find(d => d.id === parseInt(id));
    
    if (!deal) {
      console.log(chalk.red('✗') + ` Deal #${id} not found`);
      return;
    }

    // Update fields
    if (options.name) deal.name = options.name;
    if (options.sector) deal.sector = options.sector;
    if (options.status) deal.status = options.status;
    if (options.source) deal.source = options.source;
    if (options.notes) deal.notes = options.notes;
    if (options.value !== undefined) deal.value = options.value;
    deal.updatedAt = new Date().toISOString();

    writeDeals(data);
    console.log(chalk.green('✓') + ` Updated deal #${id}`);
  });

// Delete command
program
  .command('delete <id>')
  .description('Delete a deal')
  .action((id) => {
    const data = readDeals();
    const index = data.deals.findIndex(d => d.id === parseInt(id));
    
    if (index === -1) {
      console.log(chalk.red('✗') + ` Deal #${id} not found`);
      return;
    }

    data.deals.splice(index, 1);
    writeDeals(data);
    console.log(chalk.green('✓') + ` Deleted deal #${id}`);
  });

// Export command
program
  .command('export [filename]')
  .description('Export deals to CSV')
  .option('-s, --sector <sector>', 'Filter by sector')
  .option('--status <status>', 'Filter by status')
  .action((filename, options) => {
    const data = readDeals();
    let deals = data.deals;

    // Apply filters
    if (options.sector) {
      deals = deals.filter(d => d.sector.toLowerCase() === options.sector.toLowerCase());
    }
    if (options.status) {
      deals = deals.filter(d => d.status === options.status);
    }

    if (deals.length === 0) {
      console.log(chalk.gray('No deals to export.'));
      return;
    }

    const output = filename || `deals-${new Date().toISOString().split('T')[0]}.csv`;
    const csv = [
      'ID,Name,Sector,Status,Source,Value,Notes,Created,Updated',
      ...deals.map(d => 
        `${d.id},"${d.name}","${d.sector}","${d.status}","${d.source}",${d.value || ''},"${d.notes}","${d.createdAt}","${d.updatedAt}"`
      )
    ].join('\n');

    fs.writeFileSync(output, csv);
    console.log(chalk.green('✓') + ` Exported ${deals.length} deal${deals.length !== 1 ? 's' : ''} to ${output}`);
  });

// Stats command
program
  .command('stats')
  .description('Show deal statistics')
  .action(() => {
    const data = readDeals();
    const deals = data.deals;

    if (deals.length === 0) {
      console.log(chalk.gray('No deals yet.'));
      return;
    }

    // Count by status
    const statusCounts = {};
    deals.forEach(d => {
      statusCounts[d.status] = (statusCounts[d.status] || 0) + 1;
    });

    // Count by sector
    const sectorCounts = {};
    deals.forEach(d => {
      sectorCounts[d.sector] = (sectorCounts[d.sector] || 0) + 1;
    });

    // Total value
    const totalValue = deals.reduce((sum, d) => sum + (d.value || 0), 0);

    console.log(chalk.cyan.bold('\n📊 Deal Stats\n'));
    
    console.log(chalk.bold('By Status:'));
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`  ${statusEmoji(status)} ${status}: ${count}`);
    });

    console.log(chalk.bold('\nBy Sector:'));
    Object.entries(sectorCounts).forEach(([sector, count]) => {
      console.log(`  • ${sector}: ${count}`);
    });

    console.log(chalk.bold('\nTotal Deals:'), deals.length);
    if (totalValue > 0) {
      console.log(chalk.bold('Total Value:'), chalk.green(`$${totalValue.toLocaleString()}`));
    }
    console.log();
  });

program.parse(process.argv);
