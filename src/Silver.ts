import {
  NodeMap,
  NodeRenderer,
  NodeRendererMap,
  RenderNode,
  NodeConfig,
  NodeDescriptor,
  NodeFactory,
  NodeFactoryResult,
  Node,
} from "./types.js";

/**
 * The main Silver renderer class.
 * Register node renderers, define custom nodes, and render documents to plain text.
 *
 * @example
 * ```ts
 * const silver = Silver.create()
 *   .register("header", (node) => `=== ${node.content} ===`)
 *   .register("body", (node) => node.content);
 *
 * const wave = Silver.createNode<{ username: string }>(
 *   (node) => `👋 ${node.username}`
 * );
 *
 * const output = silver.render([
 *   { type: "header", content: "Hello" },
 *   wave({ username: "bob" }),
 * ]);
 *
 * console.log(output);
 * ```
 */
export class Silver {
  private _registeredNodes: Partial<NodeRendererMap> | null = null;

  constructor() {}

  /**
   * Creates a new `Silver` instance.
   * Preferred over `new Silver()` for a fluent builder style.
   */
  public static create(): Silver {
    return new Silver();
  }

  /**
   * Creates a custom node factory with full type safety.
   * The returned factory is callable — pass node data to produce a renderable result.
   *
   * @param renderer - Function that receives the node data and returns a string.
   * @returns A `NodeFactory` callable with the provided shape `T`.
   *
   * @example
   * ```ts
   * const ping = Silver.createNode<{ ms: number }>(
   *   (node) => `🏓 pong! (${node.ms}ms)`
   * );
   *
   * silver.render([ ping({ ms: 42 }) ]);
   * ```
   */
  public static createNode<T extends Record<string, any>>(
    renderer: (node: NodeConfig<T>) => string,
  ): NodeFactory<T> {
    const descriptor: NodeDescriptor<T> = {
      _type: "silver:node",
      renderer: renderer as any,
    };

    const factory = (data: NodeConfig<T>): NodeFactoryResult<T> => ({
      _type: "silver:node:result",
      descriptor,
      data,
    });

    factory._descriptor = descriptor;
    return factory as NodeFactory<T>;
  }

  /**
   * Registers a renderer for a built-in node type.
   * Returns `this` for chaining.
   *
   * @param type - The node type key from `NodeMap`.
   * @param renderer - Function that receives the node and returns a string.
   *
   * @example
   * ```ts
   * silver.register("header", (node) => `=== ${node.content} ===`);
   * ```
   */
  public register<T extends keyof NodeMap>(
    type: T,
    renderer: NodeRenderer<T>,
  ): this {
    (this.registeredNodes as any)[type] = renderer;
    return this;
  }

  /**
   * Constructs a typed built-in node object.
   * Useful for getting autocomplete on both the node type and its fields.
   *
   * @param type - The node type key from `NodeMap`.
   * @param data - The node's data fields (excluding `type`, `indented`, `newline`).
   * @param config - Optional `NodeConfig` options (`indented`, `newline`).
   *
   * @example
   * ```ts
   * silver.node("header", { content: "Hello" }, { newline: true });
   * ```
   */
  public node<T extends keyof NodeMap>(
    type: T,
    data: Omit<Node<T>, "type" | "indented" | "newline">,
    config?: Pick<NodeConfig<{}>, "indented" | "newline">,
  ): Node<T> {
    return { type, ...data, ...config } as Node<T>;
  }

  /**
   * Renders an array of nodes to a plain text string.
   * Nodes are joined with newlines. `indented` and `newline` config is applied automatically.
   *
   * @param nodes - Array of built-in nodes or custom `NodeFactoryResult` nodes.
   * @returns The rendered string output.
   *
   * @example
   * ```ts
   * const output = silver.render([
   *   { type: "header", content: "Title" },
   *   { type: "body", content: "Hello world" },
   * ]);
   * ```
   */
  public render(nodes: RenderNode[]): string {
    return nodes
      .map((node: any) => {
        let renderer: ((node: any) => string) | undefined;

        if (node._type === "silver:node:result") {
          renderer = (node as NodeFactoryResult<any>).descriptor.renderer;
          node = (node as NodeFactoryResult<any>).data;
        } else {
          renderer = (this.registeredNodes as any)[node.type as string];
        }

        if (!renderer)
          throw new Error(
            `No renderer registered for node type: "${String(node.type)}"`,
          );

        let output = renderer(node) as string;

        if (node.indented) {
          const char = node.indented.indentCharacter ?? "\t";
          const amount = node.indented.indentAmount ?? 1;
          output = char.repeat(amount) + output;
        }

        if (node.newline) output = `${output}\n`;

        return output;
      })
      .join("\n");
  }

  /** Lazily initializes and returns the registered nodes map. */
  private get registeredNodes() {
    return (this._registeredNodes ??= {});
  }
}
