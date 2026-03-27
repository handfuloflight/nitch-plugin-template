import type { NitchPlugin } from "./nitch-plugin-api";

const plugin: NitchPlugin = {
  manifest: {
    id: "my-plugin",
    name: "My Plugin",
    version: "0.1.0",
    matches: ["https://*/*", "http://*/*"],
    permissions: ["ui.render"],
  },
  async activate(context) {
    await context.ui.render({
      placement: {
        id: "nitch-my-plugin",
        target: "body",
        position: "afterbegin",
      },
      tree: {
        type: "banner",
        title: "My Plugin",
        body: "This plugin is authored from a standalone Nitch workspace.",
        tone: "info",
      },
    });

    return async () => {
      await context.ui.clear();
    };
  },
};

export default plugin;
