import {
  APP_DESCRIPTION,
  APP_NAME,
  IS_CUSTOM_APP_BRANDING,
  NEXT_PUBLIC_WEBAPP_URL,
} from '@documenso/lib/constants/app';
import { i18n, type MessageDescriptor } from '@lingui/core';

export const appMetaTags = (title?: MessageDescriptor) => {
  const appName = APP_NAME();
  const isCustom = IS_CUSTOM_APP_BRANDING();
  const customDescription = APP_DESCRIPTION();

  const description =
    customDescription ??
    (isCustom
      ? `Sign and manage documents with ${appName}.`
      : 'Join Documenso, the open signing infrastructure, and get a 10x better signing experience. Pricing starts at $30/mo. forever! Sign in now and enjoy a faster, smarter, and more beautiful document signing process. Integrates with your favorite tools, customizable, and expandable. Support our mission and become a part of our open-source community.');

  const pageTitle = title ? `${i18n._(title)} - ${appName}` : appName;
  const ogTitle = isCustom ? pageTitle : 'Documenso - The Open Source DocuSign Alternative';

  return [
    {
      title: pageTitle,
    },
    {
      name: 'description',
      content: description,
    },
    ...(!isCustom
      ? [
          {
            name: 'keywords',
            content:
              'Documenso, open source, DocuSign alternative, document signing, open signing infrastructure, open-source community, fast signing, beautiful signing, smart templates',
          },
        ]
      : []),
    {
      name: 'author',
      content: isCustom ? appName : 'Documenso, Inc.',
    },
    {
      name: 'robots',
      content: 'index, follow',
    },
    {
      property: 'og:title',
      content: ogTitle,
    },
    {
      property: 'og:description',
      content: description,
    },
    {
      property: 'og:image',
      content: `${NEXT_PUBLIC_WEBAPP_URL()}/opengraph-image.jpg`,
    },
    {
      property: 'og:type',
      content: 'website',
    },
    {
      name: 'twitter:card',
      content: 'summary_large_image',
    },
    ...(!isCustom
      ? [
          {
            name: 'twitter:site',
            content: '@documenso',
          },
        ]
      : []),
    {
      name: 'twitter:description',
      content: description,
    },
    {
      name: 'twitter:image',
      content: `${NEXT_PUBLIC_WEBAPP_URL()}/opengraph-image.jpg`,
    },
  ];
};
