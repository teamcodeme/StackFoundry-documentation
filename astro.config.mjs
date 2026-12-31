// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import jdl from './src/grammars/jdl.json' with { type: 'json' };

// When the site gets a public address, set `site` here (it adds the sitemap and canonical links).
export default defineConfig({
  integrations: [
    starlight({
      title: 'StackFoundry',
      description: 'Turn one JDL or GDL schema into a secure application, and keep evolving it.',
      logo: { src: './src/assets/mark.svg', alt: '' },
      favicon: '/favicon.svg',
      customCss: ['./src/styles/theme.css'],
      social: [{ icon: 'github', label: 'StackFoundry on GitHub', href: 'https://github.com/teamcodeme/StackFoundry' }],
      editLink: { baseUrl: 'https://github.com/teamcodeme/StackFoundry-documentation/edit/main/' },
      expressiveCode: { shiki: { langs: [jdl] } },
      plugins: [starlightLinksValidator()],
      sidebar: [
        {
          label: 'Start here',
          items: ['start/introduction', 'start/installation', 'start/quick-start', 'start/concepts', 'start/status'],
        },
        {
          label: 'Write a schema',
          items: ['schema/jdl', 'schema/gdl', 'schema/choosing', 'schema/diagnostics', 'schema/ir'],
        },
        {
          label: 'Your generated project',
          items: ['project/layout', 'project/customise', 'project/regenerate', 'project/rest-api', 'project/typescript-sdk', 'project/postman', 'project/testing'],
        },
        {
          label: 'Guides',
          items: [
            { label: 'Access', items: ['guides/authentication', 'guides/access-policies', 'guides/multi-tenancy'] },
            { label: 'Features', items: ['guides/entity-features', 'guides/go-backend', 'guides/record-tools', 'guides/scheduled-jobs', 'guides/questions', 'guides/offline', 'guides/web-apps', 'guides/ionic', 'guides/search', 'guides/file-storage', 'guides/cache', 'guides/mongodb', 'guides/graphql', 'guides/grpc'] },
            { label: 'Events', items: ['guides/events', 'guides/event-consumers', 'guides/sagas'] },
            { label: 'Deployment', items: ['guides/docker', 'guides/microservices', 'guides/managed-gateway', 'guides/kubernetes', 'guides/serverless', 'guides/wso2', 'guides/observability'] },
          ],
        },
        {
          label: 'Operations',
          items: ['operations/security', 'operations/disaster-recovery', 'operations/failure-behaviour', 'operations/troubleshooting'],
        },
        {
          label: 'Reference',
          items: ['reference/cli', 'reference/configuration', 'reference/environment', 'reference/endpoints'],
        },
        { label: 'Project', items: ['about/roadmap', 'about/decisions', 'about/contributing'] },
      ],
    }),
  ],
});
