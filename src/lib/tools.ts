export type ToolCategory = "server" | "text" | "visual" | "utility";

export interface ToolDef {
  key:
    | "serverjars"
    | "bat"
    | "mcping"
    | "loganalyzer"
    | "yamlcheck"
    | "chunks"
    | "luckperms"
    | "minimessage"
    | "motd"
    | "tellraw"
    | "smalltext"
    | "playerprofile"
    | "servericon"
    | "firework"
    | "givecmd"
    | "nethercoords";
  href: string;
  category: ToolCategory;
}

export const TOOL_CATEGORIES: ToolCategory[] = ["server", "text", "visual", "utility"];

export const TOOLS: ToolDef[] = [
  { key: "serverjars", href: "/tools/serverjars", category: "server" },
  { key: "mcping", href: "/tools/mcping", category: "server" },
  { key: "bat", href: "/tools/bat", category: "server" },
  { key: "loganalyzer", href: "/tools/loganalyzer", category: "server" },
  { key: "yamlcheck", href: "/tools/yamlcheck", category: "server" },
  { key: "chunks", href: "/tools/chunks", category: "server" },
  { key: "luckperms", href: "/tools/luckperms", category: "server" },
  { key: "minimessage", href: "/tools/minimessage", category: "text" },
  { key: "motd", href: "/tools/motd", category: "text" },
  { key: "tellraw", href: "/tools/tellraw", category: "text" },
  { key: "smalltext", href: "/tools/smalltext", category: "text" },
  { key: "playerprofile", href: "/tools/playerprofile", category: "visual" },
  { key: "servericon", href: "/tools/servericon", category: "visual" },
  { key: "firework", href: "/tools/firework", category: "visual" },
  { key: "givecmd", href: "/tools/givecmd", category: "utility" },
  { key: "nethercoords", href: "/tools/nethercoords", category: "utility" },
];
