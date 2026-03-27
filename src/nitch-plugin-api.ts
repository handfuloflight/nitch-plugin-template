export const permissionValues = [
  "ui.render",
  "dom.read",
  "dom.observe",
  "storage.read",
  "storage.write",
] as const;

export type Permission = (typeof permissionValues)[number];

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  matches: string[];
  permissions: Permission[];
}

export interface DiscoveredPluginDescriptor {
  moduleId: string;
  manifest: PluginManifest;
}

export interface ObserveHandle {
  disconnect(): Promise<void>;
}

export interface ViewPlacement {
  id?: string;
  target: string;
  position?: InsertPosition;
}

export type BannerTone = "neutral" | "info" | "success" | "warning";
export type ButtonVariant = "primary" | "secondary";
export type StackDirection = "vertical" | "horizontal";
export type StackGap = "sm" | "md" | "lg";
export type TextTone = "default" | "muted" | "success" | "warning";

export interface ViewTextNode {
  type: "text";
  content: string;
  tone?: TextTone;
}

export interface ViewBannerNode {
  type: "banner";
  title: string;
  body: string;
  tone?: BannerTone;
}

export interface ViewButtonNode {
  type: "button";
  label: string;
  variant?: ButtonVariant;
  onPress?: () => void | Promise<void>;
}

export interface ViewStackNode {
  type: "stack";
  direction?: StackDirection;
  gap?: StackGap;
  children: ViewNode[];
}

export type ViewNode =
  | ViewTextNode
  | ViewBannerNode
  | ViewButtonNode
  | ViewStackNode;

export interface RenderRoot {
  placement: ViewPlacement;
  tree: ViewNode;
}

export interface SerializedTextNode {
  type: "text";
  content: string;
  tone?: TextTone;
}

export interface SerializedBannerNode {
  type: "banner";
  title: string;
  body: string;
  tone?: BannerTone;
}

export interface SerializedButtonNode {
  type: "button";
  label: string;
  variant?: ButtonVariant;
  actionId?: string;
}

export interface SerializedStackNode {
  type: "stack";
  direction?: StackDirection;
  gap?: StackGap;
  children: SerializedViewNode[];
}

export type SerializedViewNode =
  | SerializedTextNode
  | SerializedBannerNode
  | SerializedButtonNode
  | SerializedStackNode;

export interface SerializedRenderRoot {
  placement: ViewPlacement;
  tree: SerializedViewNode;
}

export interface ObservedElementSnapshot {
  selector: string;
  textContent: string | null;
}

export interface DomService {
  readText(selector: string): Promise<string | null>;
  observe(
    selector: string,
    listener: (match: ObservedElementSnapshot) => void | Promise<void>,
  ): Promise<ObserveHandle>;
}

export interface UiService {
  render(root: RenderRoot): Promise<void>;
  clear(): Promise<void>;
}

export interface PluginStorage {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
}

export interface PluginLogger {
  info(message: string, details?: unknown): void;
  error(message: string, details?: unknown): void;
}

export interface PluginContext {
  location: URL;
  ui: UiService;
  dom: DomService;
  storage: PluginStorage;
  logger: PluginLogger;
}

export type PluginCleanup = void | (() => void | Promise<void>);

export interface NitchPlugin {
  manifest: PluginManifest;
  activate(context: PluginContext): PluginCleanup | Promise<PluginCleanup>;
}

export interface RequestEnvelope<TPayload> {
  requestId: string;
  payload: TPayload;
}

export type HostRequestPayload =
  | {
      type: "ui.render";
      root: SerializedRenderRoot;
    }
  | {
      type: "ui.clear";
    }
  | {
      type: "dom.read";
      selector: string;
    }
  | {
      type: "dom.observe.start";
      observerId: string;
      selector: string;
    }
  | {
      type: "dom.observe.stop";
      observerId: string;
    }
  | {
      type: "storage.get";
      key: string;
    }
  | {
      type: "storage.set";
      key: string;
      value: unknown;
    };

export type HostSuccessResult =
  | {
      type: "ui.render";
    }
  | {
      type: "ui.clear";
    }
  | {
      type: "dom.read";
      textContent: string | null;
    }
  | {
      type: "dom.observe.start";
    }
  | {
      type: "dom.observe.stop";
    }
  | {
      type: "storage.get";
      value: unknown;
    }
  | {
      type: "storage.set";
    };

export type HostResponse =
  | {
      type: "host.response.success";
      requestId: string;
      result: HostSuccessResult;
    }
  | {
      type: "host.response.error";
      requestId: string;
      error: string;
    };

export type WorkerEvent =
  | {
      type: "worker.event.observe.match";
      observerId: string;
      match: ObservedElementSnapshot;
    }
  | {
      type: "worker.event.ui.action";
      actionId: string;
    };

export type HostToWorkerMessage =
  | {
      type: "host.activate";
      descriptor: DiscoveredPluginDescriptor;
      locationHref: string;
    }
  | {
      type: "host.deactivate";
    }
  | HostResponse
  | WorkerEvent;

export type WorkerToHostMessage =
  | {
      type: "worker.request";
      request: RequestEnvelope<HostRequestPayload>;
    }
  | {
      type: "worker.log";
      level: "info" | "error";
      message: string;
      details?: unknown;
    }
  | {
      type: "worker.ready";
      pluginId: string;
    }
  | {
      type: "worker.activation-error";
      pluginId: string;
      error: string;
    }
  | {
      type: "worker.deactivated";
      pluginId: string;
    }
  | {
      type: "worker.deactivation-error";
      pluginId: string;
      error: string;
    };
