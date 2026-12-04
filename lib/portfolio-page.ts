export type PortfolioPage = {
  added: string[];
  hidden: string[];
  /** Each inner list is one horizontal line in the popup. */
  popups: Record<string, string[][]>;
  galleries: Record<string, string[]>;
};

export function emptyPortfolioPage(): PortfolioPage {
  return { added: [], hidden: [], popups: {}, galleries: {} };
}
