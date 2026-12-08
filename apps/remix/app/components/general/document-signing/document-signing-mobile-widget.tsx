import { Button } from '@documenso/ui/primitives/button';
import { Plural, Trans } from '@lingui/react/macro';
import { RecipientRole } from '@prisma/client';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import EnvelopeSignerForm from '../envelope-signing/envelope-signer-form';
import { EnvelopeSignerCompleteDialog } from '../envelope-signing/envelope-signing-complete-dialog';
import { useRequiredEnvelopeSigningContext } from './envelope-signing-provider';

export const DocumentSigningMobileWidget = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  const { recipientFieldsRemaining, recipient } = useRequiredEnvelopeSigningContext();

  const isAssistant = recipient.role === RecipientRole.ASSISTANT;

  useEffect(() => {
    if (isAssistant) {
      setIsExpanded(true);
    }
  }, [isAssistant]);

  return (
    <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-50 flex justify-center px-2 pb-2 sm:px-4 sm:pb-6">
      <div className="pointer-events-auto w-full max-w-[760px]">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
          <div className="flex items-center justify-between gap-4 p-3 sm:p-4">
            <div className="flex flex-1 items-center gap-3">
              {isAssistant && (
                <Button
                  variant="outline"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="flex h-8 w-8 items-center justify-center"
                  aria-label={isExpanded ? 'Collapse' : 'Expand'}
                >
                  {isExpanded ? (
                    <ChevronDownIcon className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronUpIcon className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
                  )}
                </Button>
              )}

              <p className="text-muted-foreground text-sm">
                {recipientFieldsRemaining.length === 0 ? (
                  <Trans>Ready to complete</Trans>
                ) : (
                  <Plural value={recipientFieldsRemaining.length} one="1 Field Remaining" other="# Fields Remaining" />
                )}
              </p>
            </div>

            <div className="min-w-28">
              <EnvelopeSignerCompleteDialog />
            </div>
          </div>

          {isAssistant && isExpanded && (
            <div className="slide-in-from-bottom-2 animate-in border-border border-t p-4 duration-200">
              <EnvelopeSignerForm />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
