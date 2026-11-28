/** One row of the demo repository. A directory's scope is everything under it. */
export type TreeNode = {
  path: string;
  name: string;
  depth: number;
  directory: boolean;
  scope: string;
};

const PATHS = [
  "app/",
  "app/views/",
  "app/views/invoices/",
  "app/views/invoices/show.html.erb",
  "app/views/layouts/",
  "app/views/layouts/application.html.erb",
  "lib/",
  "lib/billing/",
  "lib/billing/invoice.rb",
  "lib/billing/tax.rb",
  "lib/billing/totals.rb",
  "lib/shipping/",
  "lib/shipping/rates.rb",
  "spec/",
  "spec/billing/",
  "spec/billing/tax_spec.rb",
  "Gemfile",
] as const;

function toNode(entry: string): TreeNode {
  const directory = entry.endsWith("/");
  const path = directory ? entry.slice(0, -1) : entry;
  const segments = path.split("/");
  return {
    path,
    name: segments[segments.length - 1] + (directory ? "/" : ""),
    depth: segments.length - 1,
    directory,
    scope: directory ? `${path}/**` : path,
  };
}

export const REPOSITORY = { name: "acme/shop", branch: "main" } as const;

export const TREE: readonly TreeNode[] = PATHS.map(toNode);
