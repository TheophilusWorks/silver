/**
 * Wraps a node shape `T` with optional rendering config (`indented`, `newline`).
 * Applied automatically to every entry in `NodeMap` via `ToNodeMap`.
 */
export type NodeConfig<T> = {
  /** Indentation options applied before the rendered output. */
  indented?: {
    /** The character used for indentation. Defaults to `\t`. */
    indentCharacter?: string;
    /** How many times to repeat the indent character. Defaults to `1`. */
    indentAmount?: number;
  };
  /** If `true`, appends a newline after the rendered output. */
  newline?: boolean;
} & T;

/** Base interface for nodes that render text content. */
export interface NodeContent {
  content: string;
}

/**
 * Raw node shape definitions before `NodeConfig` is applied.
 * Extend this interface via module augmentation to add custom built-in nodes.
 *
 * @example
 * ```ts
 * declare module 'silver' {
 *   interface RawNodeMap {
 *     badge: { text: string; color?: string };
 *   }
 * }
 * ```
 */
export interface RawNodeMap {
  header: NodeContent;
  subheader: NodeContent;
  body: NodeContent | { content: string[] };
  footer: NodeContent;
  code: NodeContent & { language: string };
  quote: NodeContent & { author?: string };
  divider: { character?: string; length?: number };
  label: { key: string; value: string };
  list: { items: string[]; ordered?: boolean };
  badge: { text: string };
  link: { url: string; label?: string };
  spoiler: NodeContent;
  empty: object;
  caption: NodeContent;
  warning: NodeContent & { emoji?: string };
  error: NodeContent & { emoji?: string };
  success: NodeContent & { emoji?: string };
  info: NodeContent & { emoji?: string };
  timestamp: { date: Date | number; format?: "relative" | "absolute" | "full" };
  mention: { username: string; id?: string };
  tag: { name: string };
  separator: { label?: string; character?: string };
  progress: {
    value: number;
    max?: number;
    length?: number;
    fillChar?: string;
    emptyChar?: string;
  };
  table: { headers: string[]; rows: string[][] };
  keyvalue: { pairs: { key: string; value: string }[] };
  codespan: NodeContent;
  bold: NodeContent;
  italic: NodeContent;
  strikethrough: NodeContent;
  blockquote: { lines: string[]; author?: string };
  numbered: { items: string[]; start?: number };
  checklist: { items: { label: string; checked: boolean }[] };
  tree: { label: string; children?: string[] };
  diff: { added: string[]; removed: string[] };
  stat: { label: string; value: string | number; unit?: string };
  profile: {
    name: string;
    subtitle?: string;
    fields?: { key: string; value: string }[];
  };
  countdown: { label: string; target: Date | number };
  rating: {
    value: number;
    max?: number;
    fillChar?: string;
    emptyChar?: string;
  };
  poll: { question: string; options: { label: string; votes: number }[] };
  command: { name: string; description?: string; usage?: string };
  token: NodeContent & { kind: string };
  redacted: NodeContent & { character?: string };
  ascii: { lines: string[] };
  columns: { items: string[]; width?: number };
}

/**
 * Applies `NodeConfig` to every entry in `T`.
 * Used internally to build `NodeMap` from `RawNodeMap`.
 */
export type ToNodeMap<T extends Record<string, any>> = {
  [K in keyof T]: NodeConfig<T[K]>;
};

/**
 * The full node map with `NodeConfig` applied to every entry.
 * Extends `ToNodeMap<RawNodeMap>` and supports module augmentation via `RawNodeMap`.
 */
export interface NodeMap extends ToNodeMap<RawNodeMap> {}

/**
 * A fully typed node object for a given node type `T`.
 * Includes the `type` discriminant and all fields from `NodeMap[T]`.
 */
export type Node<T extends keyof NodeMap> = { type: T } & NodeMap[T];

/**
 * Internal descriptor that holds the renderer function for a custom node.
 * Created by `Silver.createNode()` and attached to `NodeFactory`.
 */
export interface NodeDescriptor<T extends Record<string, any>> {
  /** Brand tag used to identify this object as a Silver node descriptor at runtime. */
  _type: "silver:node";
  /** The renderer function that transforms node data into a string. */
  renderer: (node: T) => string;
}

/**
 * A callable factory function returned by `Silver.createNode()`.
 * Call it with node data to produce a `NodeFactoryResult` for use in `silver.render()`.
 *
 * @example
 * ```ts
 * const wave = Silver.createNode<{ username: string }>(
 *   (node) => `👋 ${node.username}`
 * );
 *
 * silver.render([ wave({ username: "ryo" }) ]);
 * ```
 */
export type NodeFactory<T extends Record<string, any>> = {
  (data: NodeConfig<T>): NodeFactoryResult<T>;
  /** The underlying descriptor holding the renderer. */
  _descriptor: NodeDescriptor<T>;
};

/**
 * The result of calling a `NodeFactory`.
 * Passed directly into `silver.render()` and processed at render time.
 */
export type NodeFactoryResult<T extends Record<string, any>> = {
  /** Brand tag used to identify this object as a factory result at runtime. */
  _type: "silver:node:result";
  /** The descriptor containing the renderer for this node. */
  descriptor: NodeDescriptor<T>;
  /** The node data passed by the user. */
  data: NodeConfig<T>;
};

/**
 * Union of all valid nodes accepted by `silver.render()`.
 * Includes all built-in nodes from `NodeMap` and custom `NodeFactoryResult` nodes.
 */
export type RenderNode =
  | { [T in keyof NodeMap]: { type: T } & NodeMap[T] }[keyof NodeMap]
  | NodeFactoryResult<any>;

/** Renderer function type for a given built-in node type `T`. */
export type NodeRenderer<T extends keyof NodeMap> = (node: Node<T>) => string;

/** Map of renderer functions for every built-in node type in `NodeMap`. */
export type NodeRendererMap = {
  [T in keyof NodeMap]: NodeRenderer<T>;
};
