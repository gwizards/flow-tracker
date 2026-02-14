# Flow Tracker 🔥

> Minimalist CLI tool to capture and track B2B opportunities, deals, and prospects

Built for speed and simplicity. Capture deals in seconds, track status, export to CSV.

## Installation

```bash
npm install -g flow-tracker
```

Or link locally for development:

```bash
npm link
```

## Quick Start

```bash
# Add a new deal
flow add "BetTech Solutions - Compliance automation" --sector igaming --status hot

# List all deals
flow list

# View deal details
flow view 1

# Update a deal
flow update 1 --status warm --notes "Follow up Monday"

# Filter by sector
flow list --sector igaming

# Export to CSV
flow export deals.csv

# View stats
flow stats
```

## Commands

### `flow add <name>`

Add a new deal to track.

**Options:**
- `-s, --sector <sector>` - Business sector (igaming, legaltech, etc.)
- `--status <status>` - Deal status (hot, warm, cold, won, lost) [default: warm]
- `--source <source>` - Where it came from (linkedin, referral, etc.)
- `--notes <notes>` - Additional notes
- `-v, --value <value>` - Potential deal value in dollars

**Example:**
```bash
flow add "CasinoTech Pro" \
  --sector igaming \
  --status hot \
  --source linkedin \
  --value 50000 \
  --notes "Interested in compliance tools"
```

### `flow list`

List all deals with filtering and sorting.

**Options:**
- `-s, --sector <sector>` - Filter by sector
- `--status <status>` - Filter by status
- `--sort <field>` - Sort by: id, name, status, created [default: id]

**Example:**
```bash
# Show all hot deals in iGaming
flow list --status hot --sector igaming

# Show recently created deals
flow list --sort created
```

### `flow view <id>`

View detailed information for a specific deal.

**Example:**
```bash
flow view 3
```

### `flow update <id>`

Update an existing deal.

**Options:**
- `--name <name>` - New name
- `-s, --sector <sector>` - New sector
- `--status <status>` - New status
- `--source <source>` - New source
- `--notes <notes>` - New notes
- `-v, --value <value>` - New value

**Example:**
```bash
flow update 3 --status won --notes "Signed contract!"
```

### `flow delete <id>`

Delete a deal.

**Example:**
```bash
flow delete 5
```

### `flow export [filename]`

Export deals to CSV format.

**Options:**
- `-s, --sector <sector>` - Filter by sector
- `--status <status>` - Filter by status

**Example:**
```bash
# Export all deals
flow export

# Export only hot deals
flow export hot-deals.csv --status hot
```

### `flow stats`

Show deal statistics (counts by status/sector, total value).

**Example:**
```bash
flow stats
```

## Deal Status

- 🔥 **hot** - High priority, active engagement
- ☀️ **warm** - Potential, needs follow-up
- ❄️ **cold** - Low priority, backburner
- 🎉 **won** - Deal closed successfully
- 💀 **lost** - Deal fell through

## Storage

Deals are stored in `~/.flow/deals.json` as plain JSON. Simple, portable, and easy to backup.

## Use Cases

### Daily Capture
```bash
# Quick capture after a networking event
flow add "StartupX - AI legal assistant" --sector legaltech --status warm
flow add "BetCorp - Risk analysis tool" --sector igaming --status hot
```

### Pipeline Review
```bash
# See what's hot
flow list --status hot

# Check a specific sector
flow list --sector igaming
```

### Status Updates
```bash
# Move deal forward
flow update 7 --status hot --notes "Demo scheduled for Friday"

# Mark as won
flow update 7 --status won
```

### Reporting
```bash
# Export for spreadsheet analysis
flow export monthly-deals.csv

# Get quick overview
flow stats
```

## Pro Tips

1. **Use short, descriptive names** - "CompanyName - Product" format works well
2. **Update regularly** - Change status as deals progress
3. **Add notes** - Context helps when you return later
4. **Track value** - Helps prioritize and measure pipeline
5. **Export often** - Share with team or import to other tools

## Roadmap

Future enhancements:

- [ ] Search deals by keywords
- [ ] Archive old deals
- [ ] Integration with CRM systems
- [ ] Email notifications for follow-ups
- [ ] Web dashboard for visualization

## Development

```bash
# Clone repo
git clone <repo-url>
cd flow-tracker

# Install dependencies
npm install

# Link for local testing
npm link

# Run
flow --help
```

## License

MIT

---

Built with ❤️ for deal makers who value speed and simplicity.
