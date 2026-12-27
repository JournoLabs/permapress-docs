import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig, showGitHubLinks } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <span className="text-lg font-semibold tracking-[-0.02em]">{appName}</span>,
    },
    githubUrl: showGitHubLinks
      ? `https://github.com/${gitConfig.user}/${gitConfig.repo}`
      : undefined,
  };
}
