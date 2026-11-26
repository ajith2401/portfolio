// src/app/cancellation-refund/page.js

import { CancellationRefund } from '@/components/legal/LegalPolicies';

export const metadata = {
  title: 'Cancellation & Refund Policy',
  description: 'Our policies regarding booking cancellations and refunds.',
  alternates: {
    canonical: 'https://www.ajithkumarr.com/cancellation-refund',
  },
};

export default function CancellationRefundPage() {
  return <CancellationRefund />;
}

