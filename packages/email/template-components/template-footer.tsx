import { APP_COMPANY_DETAILS, APP_NAME, HIDE_POWERED_BY, IS_CUSTOM_APP_BRANDING } from '@documenso/lib/constants/app';
import { Trans } from '@lingui/react/macro';
import { Fragment } from 'react';

import { Link, Section, Text } from '../components';
import { useBranding } from '../providers/branding';
import { getSafeBrandingUrl } from '../utils/branding-url';

export type TemplateFooterProps = {
  isDocument?: boolean;
  reportUrl?: string;
};

export const TemplateFooter = ({ isDocument = true, reportUrl }: TemplateFooterProps) => {
  const branding = useBranding();

  const safeBrandingUrl = branding.brandingEnabled ? getSafeBrandingUrl(branding.brandingUrl) : null;
  const appCompanyDetails = APP_COMPANY_DETAILS();

  return (
    <Section>
      {reportUrl && (
        <Text className="my-4 text-base text-muted-foreground">
          <Trans>
            Did not expect this email?{' '}
            <Link className="text-primary" href={reportUrl}>
              Click here to report the sender
            </Link>
            . Never sign a document you don't recognize or weren't expecting.
          </Trans>
        </Text>
      )}

      {isDocument && !branding.brandingHidePoweredBy && !HIDE_POWERED_BY() && (
        <Text className="my-4 text-base text-muted-foreground">
          <Trans>
            This document was sent using{' '}
            <Link className="text-primary" href="https://documen.so/mail-footer">
              Documenso
            </Link>
            .
          </Trans>
        </Text>
      )}

      {branding.brandingEnabled && branding.brandingCompanyDetails && (
        <Text className="my-8 text-muted-foreground text-sm">
          {branding.brandingCompanyDetails.split('\n').map((line, idx) => {
            return (
              <Fragment key={idx}>
                {idx > 0 && <br />}
                {line}
              </Fragment>
            );
          })}
        </Text>
      )}

      {branding.brandingEnabled && safeBrandingUrl && (
        <Text className="my-8 text-muted-foreground text-sm">
          <Link href={safeBrandingUrl} target="_blank">
            {safeBrandingUrl}
          </Link>
        </Text>
      )}

      {!branding.brandingEnabled &&
        (appCompanyDetails ? (
          <Text className="my-8 text-muted-foreground text-sm">
            {appCompanyDetails
              .replace(/\\n/g, '\n')
              .split('\n')
              .map((line, idx) => (
                <Fragment key={idx}>
                  {idx > 0 && <br />}
                  {line}
                </Fragment>
              ))}
          </Text>
        ) : IS_CUSTOM_APP_BRANDING() ? (
          <Text className="my-8 text-muted-foreground text-sm">{APP_NAME()}</Text>
        ) : (
          <Text className="my-8 text-muted-foreground text-sm">
            Documenso, Inc.
            <br />
            2261 Market Street, #5211, San Francisco, CA 94114, USA
          </Text>
        ))}
    </Section>
  );
};

export default TemplateFooter;
