# @theophilusdev/silver

A typed node pipeline for building your own bot message formatter. You define how each node type renders — `silver` gives you the architecture to register, compose, and render structured plain-text output in a consistent, extensible way.

---

## Installation

```bash
npm install @theophilusdev/silver
```

---

## Usage

`silver` has no default renderers — you define exactly how each node type looks. This is intentional: different bots, platforms, and contexts call for different output styles. `silver` gives you the typed structure and composition pipeline; you own the rendering logic.

```ts
import { Silver } from "@theophilusdev/silver";

const silver = Silver.create()
  .register("header", (node) => `=== ${node.content} ===`)
  .register("body", (node) => node.content)
  .register("footer", (node) => `— ${node.content}`);

const output = silver.render([
  { type: "header", content: "Hello World" },
  { type: "body", content: "This is a bot message." },
  { type: "footer", content: "silver" },
]);

console.log(output);
```

**Output**

```txt
=== Hello World ===
This is a bot message.
— silver
```

You can also use `silver.node()` for typed node construction with autocomplete, in case autocompletion doesn’t work with plain objects:

```ts
silver.render([
  silver.node("header", { content: "Title" }, { newline: true }),
  silver.node("body", { content: "Body text" }),
]);
```

### Custom Nodes

Use `Silver.createNode()` to define fully custom node types outside of the built-in map:

```ts
const wave = Silver.createNode<{ username: string }>(
  (node) => `👋 ${node.username}`,
);

silver.render([wave({ username: "Alice" })]);
```

**Output**

```txt
👋 Alice
```

### Indentation & Newlines

Every node (built-in or custom) accepts optional `indented` and `newline` config fields via `NodeConfig`:

```ts
let output1 = silver.render([
  {
    type: "body",
    content: "indented line",
    indented: { indentCharacter: "  ", indentAmount: 2 },
  },
]);

let output2 = silver.render([
  { type: "body", content: "line with newline", newline: true },
  { type: "body", content: "next line" },
]);

console.log(output1);
console.log(output2);
```

**Output**

```txt
    indented line
line with newline

next line
```

---

## API Reference

### `Silver.create()`

Creates and returns a new `Silver` instance. Preferred over `new Silver()` for a fluent builder style.

```ts
const silver = Silver.create();
```

---

### `silver.register(type, renderer)`

Registers a renderer function for a built-in node type. Returns `this` for chaining.

| Parameter  | Type                        | Description                                 |
| ---------- | --------------------------- | ------------------------------------------- |
| `type`     | `keyof NodeMap`             | The built-in node type to register.         |
| `renderer` | `(node: Node<T>) => string` | Function that renders the node to a string. |

```ts
silver.register("header", (node) => `=== ${node.content} ===`);
// Renders as: === Welcome to Silver ===
```

---

### `silver.node(type, data, config?)`

Constructs a typed built-in node object. Useful for getting full autocomplete on both the node type and its fields.

| Parameter | Type                                                     | Description                     |
| --------- | -------------------------------------------------------- | ------------------------------- |
| `type`    | `keyof NodeMap`                                          | The node type.                  |
| `data`    | Node fields (excluding `type`, `indented`, `newline`)    | The node's content/data fields. |
| `config`  | `Pick<NodeConfig, "indented" \| "newline">` _(optional)_ | Rendering config options.       |

```ts
silver.node("header", { content: "Hello" }, { newline: true });
```

---

### `silver.render(nodes)`

Renders an array of nodes to a plain text string. Nodes are joined with newlines. `indented` and `newline` config is applied automatically.

| Parameter | Type           | Description                                                  |
| --------- | -------------- | ------------------------------------------------------------ |
| `nodes`   | `RenderNode[]` | Array of built-in nodes or custom `NodeFactoryResult` nodes. |

**Returns:** `string`

Throws if a node is encountered with no registered renderer.

```ts
const output = silver.render([
  { type: "header", content: "Title" },
  { type: "body", content: "Hello world" },
]);

console.log(output);
```

**Output**

```txt
=== Title ===
Hello world
```

---

### `Silver.createNode(renderer)` _(static)_

Creates a custom node factory with full type safety. The returned factory is callable — pass node data to produce a renderable result for use in `silver.render()`.

| Parameter  | Type                               | Description                                 |
| ---------- | ---------------------------------- | ------------------------------------------- |
| `renderer` | `(node: T & NodeConfig) => string` | Function that renders the node to a string. |

**Returns:** `NodeFactory<T>` — a callable factory function.

```ts
const wave = Silver.createNode<{ username: string }>(
  (node) => `👋 ${node.username}`,
);

let output = silver.render([wave({ username: "bob" })]);

console.log(output);
```

**Output**

```txt
👋 Alice
```

---

## NodeConfig

Every node (built-in or custom) supports these optional rendering fields. They are applied automatically by `silver.render()`.

| Field                      | Type      | Default | Description                                      |
| -------------------------- | --------- | ------- | ------------------------------------------------ |
| `indented`                 | `object`  | —       | Prepends indentation before the rendered output. |
| `indented.indentCharacter` | `string`  | `"\t"`  | The character used for indentation.              |
| `indented.indentAmount`    | `number`  | `1`     | How many times to repeat the indent character.   |
| `newline`                  | `boolean` | —       | Appends a `\n` after the rendered output.        |

```ts
silver.render([
  {
    type: "body",
    content: "indented line",
    indented: { indentCharacter: "  ", indentAmount: 2 },
    newline: true,
  },
]);
```

**Output**

```txt
     indented line
```

---

## Built-in Node Types

`silver` ships with a typed vocabulary of node schemas — these are not pre-rendered defaults. You register a renderer for each type you use, and the output examples below are illustrations of what a typical renderer might produce. All built-in nodes also accept the optional `NodeConfig` fields (`indented`, `newline`).

### `header`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |

```
=== Welcome to Silver ===
```

---

### `subheader`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |

```
--- Getting Started ---
```

---

### `body`

| Field     | Type                 |
| --------- | -------------------- |
| `content` | `string \| string[]` |

```
This is a body message.
```

```
Line one
Line two
Line three
```

---

### `footer`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |

```
— silver v1.0.0
```

---

### `caption`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |

```
[ Figure 1: Example output ]
```

---

### `code`

| Field      | Type     |
| ---------- | -------- |
| `content`  | `string` |
| `language` | `string` |

````
```ts
const x = 42;
```
````

---

### `codespan`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |

```
`silver.render()`
```

---

### `quote`

| Field     | Type                  |
| --------- | --------------------- |
| `content` | `string`              |
| `author`  | `string` _(optional)_ |

```
"Keep it simple." — ryo
```

---

### `blockquote`

| Field    | Type                  |
| -------- | --------------------- |
| `lines`  | `string[]`            |
| `author` | `string` _(optional)_ |

```
> First line
> Second line
> — ryo
```

---

### `divider`

| Field       | Type                  |
| ----------- | --------------------- |
| `character` | `string` _(optional)_ |
| `length`    | `number` _(optional)_ |

```
────────────────────────
```

---

### `separator`

| Field       | Type                  |
| ----------- | --------------------- |
| `label`     | `string` _(optional)_ |
| `character` | `string` _(optional)_ |

```
── section ──
```

---

### `label`

| Field   | Type     |
| ------- | -------- |
| `key`   | `string` |
| `value` | `string` |

```
Status: Online
```

---

### `keyvalue`

| Field   | Type                               |
| ------- | ---------------------------------- |
| `pairs` | `{ key: string; value: string }[]` |

```
CPU: 42%
RAM: 1.2GB
```

---

### `list`

| Field     | Type                   |
| --------- | ---------------------- |
| `items`   | `string[]`             |
| `ordered` | `boolean` _(optional)_ |

```
• Apple
• Banana
• Cherry
```

---

### `numbered`

| Field   | Type                  |
| ------- | --------------------- |
| `items` | `string[]`            |
| `start` | `number` _(optional)_ |

```
1. First
2. Second
3. Third
```

---

### `checklist`

| Field   | Type                                    |
| ------- | --------------------------------------- |
| `items` | `{ label: string; checked: boolean }[]` |

```
[x] Install silver
[ ] Write docs
```

---

### `badge`

| Field  | Type     |
| ------ | -------- |
| `text` | `string` |

```
[stable]
```

---

### `link`

| Field   | Type                  |
| ------- | --------------------- |
| `url`   | `string`              |
| `label` | `string` _(optional)_ |

```
GitHub (https://github.com/theophilusdev/silver)
```

---

### `spoiler`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |

```
|| The butler did it. ||
```

---

### `empty`

No fields. Renders as an empty string.

---

### `warning`

| Field     | Type                  |
| --------- | --------------------- |
| `content` | `string`              |
| `emoji`   | `string` _(optional)_ |

```
⚠️ Disk space low.
```

---

### `error`

| Field     | Type                  |
| --------- | --------------------- |
| `content` | `string`              |
| `emoji`   | `string` _(optional)_ |

```
❌ Connection refused.
```

---

### `success`

| Field     | Type                  |
| --------- | --------------------- |
| `content` | `string`              |
| `emoji`   | `string` _(optional)_ |

```
✅ Deployment complete.
```

---

### `info`

| Field     | Type                  |
| --------- | --------------------- |
| `content` | `string`              |
| `emoji`   | `string` _(optional)_ |

```
ℹ️ Update available.
```

---

### `timestamp`

| Field    | Type                                              |
| -------- | ------------------------------------------------- |
| `date`   | `Date \| number`                                  |
| `format` | `"relative" \| "absolute" \| "full"` _(optional)_ |

```
1/1/2025               (absolute)
2 hours ago            (relative)
6/15/2025, 2:30:00 PM  (full)
```

---

### `mention`

| Field      | Type                  |
| ---------- | --------------------- |
| `username` | `string`              |
| `id`       | `string` _(optional)_ |

```
@ryo (123456)
```

---

### `tag`

| Field  | Type     |
| ------ | -------- |
| `name` | `string` |

```
#typescript
```

---

### `progress`

| Field       | Type                  |
| ----------- | --------------------- |
| `value`     | `number`              |
| `max`       | `number` _(optional)_ |
| `length`    | `number` _(optional)_ |
| `fillChar`  | `string` _(optional)_ |
| `emptyChar` | `string` _(optional)_ |

```
[█████████████░░░░░░░] 65/100
```

---

### `table`

| Field     | Type         |
| --------- | ------------ |
| `headers` | `string[]`   |
| `rows`    | `string[][]` |

```
Name | Role | Status
-----+------+-------
ryo | admin | online
luna | member | idle
```

---

### `tree`

| Field      | Type                    |
| ---------- | ----------------------- |
| `label`    | `string`                |
| `children` | `string[]` _(optional)_ |

```
src
├─ index.ts
├─ Silver.ts
└─ types.ts
```

---

### `diff`

| Field     | Type       |
| --------- | ---------- |
| `added`   | `string[]` |
| `removed` | `string[]` |

```
+ const x = 2
- const x = 1
```

---

### `stat`

| Field   | Type                  |
| ------- | --------------------- |
| `label` | `string`              |
| `value` | `string \| number`    |
| `unit`  | `string` _(optional)_ |

```
Latency: 42 ms
```

---

### `profile`

| Field      | Type                                            |
| ---------- | ----------------------------------------------- |
| `name`     | `string`                                        |
| `subtitle` | `string` _(optional)_                           |
| `fields`   | `{ key: string; value: string }[]` _(optional)_ |

```
👤 ryo
Developer
Location: Tokyo
```

---

### `countdown`

| Field    | Type             |
| -------- | ---------------- |
| `label`  | `string`         |
| `target` | `Date \| number` |

```
Launch: 9d remaining
```

---

### `rating`

| Field       | Type                  |
| ----------- | --------------------- |
| `value`     | `number`              |
| `max`       | `number` _(optional)_ |
| `fillChar`  | `string` _(optional)_ |
| `emptyChar` | `string` _(optional)_ |

```
★★★★☆
```

---

### `poll`

| Field      | Type                                 |
| ---------- | ------------------------------------ |
| `question` | `string`                             |
| `options`  | `{ label: string; votes: number }[]` |

```
📊 Favorite language?
  TypeScript: 80% (80 votes)
  Rust: 20% (20 votes)
```

---

### `command`

| Field         | Type                  |
| ------------- | --------------------- |
| `name`        | `string`              |
| `description` | `string` _(optional)_ |
| `usage`       | `string` _(optional)_ |

```
/ping
Check bot latency
Usage: /ping
```

---

### `token`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |
| `kind`    | `string` |

```
<auth:abc123>
```

---

### `redacted`

| Field       | Type                  |
| ----------- | --------------------- |
| `content`   | `string`              |
| `character` | `string` _(optional)_ |

```
██████
```

---

### `ascii`

| Field   | Type       |
| ------- | ---------- |
| `lines` | `string[]` |

```
 _    _
| |  | |
|  \/  |
| |\/| |
```

---

### `columns`

| Field   | Type                  |
| ------- | --------------------- |
| `items` | `string[]`            |
| `width` | `number` _(optional)_ |

```
Name          Role          Status
```

---

### `bold`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |

```
**Important**
```

---

### `italic`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |

```
_emphasis_
```

---

### `strikethrough`

| Field     | Type     |
| --------- | -------- |
| `content` | `string` |

```
~~deprecated~~
```

---

## Extending Built-in Nodes

You can add your own entries to the built-in `NodeMap` via TypeScript module augmentation on `RawNodeMap`:

```ts
declare module "@theophilusdev/silver" {
  interface RawNodeMap {
    badge: { text: string; color?: string };
  }
}
```

After augmenting, your custom type is available in `silver.register()`, `silver.node()`, and `silver.render()` with full type safety.
