
// src/app/terms-conditions/page.js

import { TermsAndConditions } from "@/components/legal/LegalPolicies";

export const metadata = {
  title: 'Terms and Conditions',
  description: 'Understand the terms governing the use of our services.',
  alternates: {
    canonical: 'https://www.ajithkumarr.com/terms-conditions',
  },
};

export default function TermsConditionsPage() {
  return <TermsAndConditions />;
}
