# System Info CLI

A command-line tool that displays system and Node.js process information using Node.js built-in modules.

## Requirements

- Node.js

## Usage

Run the script:

```bash
node sysinfo.js
```

Display the information as JSON:

```bash
node sysinfo.js --json
```

Save the report to a JSON file:

```bash
node sysinfo.js --save
```

Display JSON and save the report:

```bash
node sysinfo.js --json --save
```

Show help:

```bash
node sysinfo.js --help
```

## Available Options

| Option   | Short | Description                               |
| -------- | ----- | ----------------------------------------- |
| `--json` | `-j`  | Prints output as formatted JSON           |
| `--save` | `-s`  | Saves the report in the reports directory |
| `--help` | `-h`  | Displays usage instructions               |

## What I Learned

The most challenging part of this assignment was handling command-line arguments and making sure the program behaves correctly when an unknown option is provided. I also learned how to collect system and process information using Node.js built-in modules and save JSON reports asynchronously.
