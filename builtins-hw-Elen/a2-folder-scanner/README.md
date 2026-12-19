# A2 - Folder Scanner

A Node.js folder scanner built using Node.js built-in modules.

The application scans a directory recursively and provides information about its files and folders.

## Features

- Recursively scans directories.
- Counts files and folders.
- Calculates total file size.
- Groups files by extension.
- Finds the largest files.
- Supports verbose mode.
- Saves scan results as a JSON report.
- Uses EventEmitter to emit scan events.
- Handles errors when a folder cannot be accessed.

## Requirements

- Node.js 26 or later

## Installation

Clone the repository and navigate to the project folder.

```bash
npm install
```

## Usage

Run the scanner:

```bash
node scan.js
```

Scan a specific folder:

```bash
node scan.js sample
```

Show detailed information about each file and folder:

```bash
node scan.js sample --verbose
```

Show the 5 largest files:

```bash
node scan.js sample --top 5
```

Save the scan results to a JSON file:

```bash
node scan.js sample --out report.json
```

Combine options:

```bash
node scan.js sample --top 5 --verbose --out report.json
```

## Seed Sample Data

Generate sample files and folders:

```bash
node seed.js
```

## Technologies

- Node.js
- node:events
- node:fs/promises
- node:path
- node:util

## Project Structure

```text
a2-folder-scanner/
├── dir-scanner.js
├── scan.js
├── seed.js
├── sample/
├── package.json
├── README.md
└── .gitignore
```
