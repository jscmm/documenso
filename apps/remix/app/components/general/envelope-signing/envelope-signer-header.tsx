import { mapSecondaryIdToDocumentId } from '@documenso/lib/utils/envelope';
import { Button } from '@documenso/ui/primitives/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@documenso/ui/primitives/dropdown-menu';
import { Separator } from '@documenso/ui/primitives/separator';
import { Plural, Trans, useLingui } from '@lingui/react/macro';
import { EnvelopeType, RecipientRole } from '@prisma/client';
import { motion } from 'framer-motion';
import { BanIcon, DownloadCloudIcon, MoreVerticalIcon, PaperclipIcon } from 'lucide-react';

import { EnvelopeDownloadDialog } from '~/components/dialogs/envelope-download-dialog';
import { useEmbedSigningContext } from '~/components/embed/embed-signing-context';
import { BrandingLogo } from '~/components/general/branding-logo';
import { PublicLegalLinksDropdownMenuItems } from '~/components/general/public-legal-links';

import { BrandingLogoIcon } from '../branding-logo-icon';
import { DocumentSigningAttachmentsPopover } from '../document-signing/document-signing-attachments-popover';
import { DocumentSigningRejectDialog } from '../document-signing/document-signing-reject-dialog';
import { useRequiredEnvelopeSigningContext } from '../document-signing/envelope-signing-provider';
import { EnvelopeSignerCompleteDialog } from './envelope-signing-complete-dialog';

export const EnvelopeSignerHeader = () => {
  const { isDirectTemplate, envelopeData, envelope, recipientFieldsRemaining, requiredRecipientFields, recipient } =
    useRequiredEnvelopeSigningContext();

  const isEmbedSigning = useEmbedSigningContext() !== null;
  const hasCustomBrandingLogo = envelopeData.settings.brandingEnabled && Boolean(envelopeData.settings.brandingLogo);

  const progressPercent =
    requiredRecipientFields.length === 0
      ? 100
      : 100 - (100 / requiredRecipientFields.length) * recipientFieldsRemaining.length;

  return (
    <header className="embed--DocumentWidgetHeader sticky top-0 z-20 w-full border-border border-b bg-background">
      <nav className="flex max-w-screen flex-row items-center justify-between gap-4 px-4 py-3 md:px-6">
        <div className="flex min-w-0 flex-1 items-center space-x-3">
          {!isEmbedSigning &&
            (hasCustomBrandingLogo ? (
              <img
                src={`/api/branding/logo/team/${envelope.teamId}`}
                alt={`${envelope.team.name}'s Logo`}
                className="h-6 w-auto flex-shrink-0"
              />
            ) : (
              <div className="flex-shrink-0">
                <BrandingLogo className="hidden h-6 w-auto md:block" />
                <BrandingLogoIcon className="h-6 w-auto md:hidden" />
              </div>
            ))}

          {!isEmbedSigning && <Separator orientation="vertical" className="hidden h-6 md:block" />}

          <h1 title={envelope.title} className="min-w-0 truncate font-medium text-foreground text-sm md:text-base">
            {envelope.title}
          </h1>
        </div>

        <div className="flex flex-shrink-0 items-center space-x-2">
          {!isDirectTemplate && (
            <DocumentSigningAttachmentsPopover
              envelopeId={envelope.id}
              token={recipient.token}
              trigger={
                <Button variant="outline" size="sm" className="gap-1.5">
                  <PaperclipIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    <Trans>Attachments</Trans>
                  </span>
                </Button>
              }
            />
          )}

          <div className="hidden items-center space-x-2 lg:flex">
            {recipientFieldsRemaining.length > 0 && (
              <p className="mr-1 flex-shrink-0 text-muted-foreground text-sm">
                <Plural one="1 Field Remaining" other="# Fields Remaining" value={recipientFieldsRemaining.length} />
              </p>
            )}

            <div className="min-w-28">
              <EnvelopeSignerCompleteDialog />
            </div>
          </div>

          {!isDirectTemplate && <SignerActionsMenu />}
        </div>
      </nav>

      {recipient.role !== RecipientRole.VIEWER && recipient.role !== RecipientRole.ASSISTANT && (
        <div className="h-[3px] w-full bg-muted">
          <motion.div
            className="h-full bg-primary"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        </div>
      )}
    </header>
  );
};

const SignerActionsMenu = () => {
  const { t } = useLingui();
  const { envelope, recipient } = useRequiredEnvelopeSigningContext();

  const embedSigningContext = useEmbedSigningContext();

  const isEmbedSigning = embedSigningContext !== null;
  const { allowDocumentRejection = true, onDocumentRejected } = embedSigningContext || {};

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 w-9 p-0" aria-label={t`More actions`}>
          <MoreVerticalIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <EnvelopeDownloadDialog
          envelopeId={envelope.id}
          envelopeStatus={envelope.status}
          envelopeItems={envelope.envelopeItems}
          token={recipient.token}
          trigger={
            <DropdownMenuItem asChild onSelect={(e) => e.preventDefault()}>
              <div>
                <DownloadCloudIcon className="mr-2 h-4 w-4" />
                <Trans>Download PDF</Trans>
              </div>
            </DropdownMenuItem>
          }
        />

        {envelope.type === EnvelopeType.DOCUMENT && allowDocumentRejection && (
          <DocumentSigningRejectDialog
            documentId={mapSecondaryIdToDocumentId(envelope.secondaryId)}
            token={recipient.token}
            onRejected={
              onDocumentRejected &&
              ((reason) =>
                onDocumentRejected({
                  token: recipient.token,
                  documentId: mapSecondaryIdToDocumentId(envelope.secondaryId),
                  envelopeId: envelope.id,
                  recipientId: recipient.id,
                  reason,
                }))
            }
            trigger={
              <DropdownMenuItem asChild onSelect={(e) => e.preventDefault()}>
                <div className="text-destructive">
                  <BanIcon className="mr-2 h-4 w-4" />
                  <Trans>Reject Document</Trans>
                </div>
              </DropdownMenuItem>
            }
          />
        )}

        <PublicLegalLinksDropdownMenuItems includeLegalLinks={!isEmbedSigning} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
