export type PolicySlug = 'privacy' | 'legal' | 'cookies';

export interface PolicySection {
  title: string;
  paragraphs: string[];
}

export interface PolicyContent {
  title: string;
  pageTitle: string;
  description: string;
  sections: PolicySection[];
}

export const policies: Record<PolicySlug, PolicyContent> = {
  privacy: {
    title: 'Privacy Policy',
    pageTitle: 'Privacy Policy | AUREX',
    description:
      'Draft privacy policy template for the AUREX website. Review and complete all business-specific details before publication.',
    sections: [
      {
        title: 'Information collected',
        paragraphs: [
          'The enquiry form displayed on this demo asks for a name, email address, optional telephone number, model of interest and message. Do not include sensitive personal information.',
          'The current form is a front-end demonstration. It displays a confirmation in the browser but is not connected to a submission service, so entries are not transmitted to AUREX by this form.',
        ],
      },
      {
        title: 'How information is used',
        paragraphs: [
          'If an enquiry service is connected before launch, form details may be used to respond to the request, discuss the selected model and manage follow-up requested by the visitor. The operator must state the actual purposes and applicable legal basis, and must not add unrelated marketing use without an appropriate basis.',
        ],
      },
      {
        title: 'Enquiry form data',
        paragraphs: [
          'No enquiry form data is sent to or stored by a website backend in the current demo. Before enabling submissions, replace this section with the actual processor, access, security and handling arrangements.',
        ],
      },
      {
        title: 'Cookies and analytics',
        paragraphs: [
          'A source-code review found no first-party cookie-writing code or analytics integration in this demo. External fonts and images are requested from their providers; see “Third-party services” below.',
        ],
      },
      {
        title: 'Data retention',
        paragraphs: [
          'The demo does not retain enquiry submissions. Before collecting information, specify an appropriate retention period, deletion process and any legal record-keeping requirements.',
        ],
      },
      {
        title: 'Third-party services',
        paragraphs: [
          'The site requests font files from Google Fonts and image assets from Pexels. Those providers may receive technical connection information when a visitor’s browser requests these resources. Review their current privacy terms and decide whether to self-host assets before publication.',
          'No analytics or advertising service is currently integrated. Update this notice if additional providers are introduced.',
        ],
      },
      {
        title: 'Your privacy rights',
        paragraphs: [
          'Depending on applicable law, people may have rights to request access to, correction or deletion of their information, restrict or object to certain processing, request a portable copy, withdraw consent, or complain to a supervisory authority. Replace this template with the rights and response process that apply to the operating business.',
        ],
      },
      {
        title: 'Contact',
        paragraphs: [
          'Privacy contact: [Insert privacy contact email address].',
          'Responsible business: [Insert full legal business name and postal address].',
        ],
      },
    ],
  },
  legal: {
    title: 'Legal Information',
    pageTitle: 'Legal Information | AUREX',
    description:
      'Draft legal information template for the AUREX website. Business-specific ownership and legal details require review before publication.',
    sections: [
      {
        title: 'Website operator and brand',
        paragraphs: [
          'AUREX is the brand name presented on this website. The operator’s legal identity has not been supplied. Add [Insert full legal business name], [Insert registered or principal business address] and any required registration details before publication. No registered company name or certification is represented here.',
        ],
      },
      {
        title: 'Intellectual property',
        paragraphs: [
          'AUREX names, marks, text, designs and other content may be protected by intellectual-property rights. Confirm the rights holder and permissions for every asset, including photography, fonts, model files and third-party material, before making ownership claims or permitting reuse.',
        ],
      },
      {
        title: 'Website content',
        paragraphs: [
          'Website information is provided for general presentation. Descriptions and content may be updated or removed. Nothing on this website is an offer to sell, a binding specification or professional advice unless a separate written agreement says otherwise.',
        ],
      },
      {
        title: 'Vehicle specifications',
        paragraphs: [
          'Vehicle names, performance figures, features, production numbers, prices and availability shown on this site are illustrative concepts and may not describe a production vehicle. Specifications can change and must be independently verified before being relied upon.',
        ],
      },
      {
        title: 'External links',
        paragraphs: [
          'Links to external websites are provided for convenience. The website operator does not control those sites and is not responsible for their content, availability or privacy practices.',
        ],
      },
      {
        title: 'Limitation of liability',
        paragraphs: [
          'To the extent permitted by applicable law, the operator excludes liability for loss arising from reliance on this demonstration website or its temporary unavailability. Nothing in this template excludes liability where exclusion is not lawful. Have this wording reviewed for the relevant jurisdiction.',
        ],
      },
      {
        title: 'Contact',
        paragraphs: [
          'Legal enquiries: [Insert legal contact email address].',
          'Website operator: [Insert full legal business name and postal address].',
        ],
      },
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    pageTitle: 'Cookie Policy | AUREX',
    description:
      'Draft cookie policy template for the AUREX website. Confirm actual cookies, browser storage and consent requirements before publication.',
    sections: [
      {
        title: 'What cookies are',
        paragraphs: [
          'Cookies are small text files that a website or service may store in a browser. Similar technologies can store or access information on a visitor’s device.',
        ],
      },
      {
        title: 'Essential cookies',
        paragraphs: [
          'The current source does not write first-party cookies, and no cookie-dependent sign-in, checkout or consent feature is configured. Recheck the deployed site and hosting services before describing any cookie as essential.',
        ],
      },
      {
        title: 'Analytics cookies',
        paragraphs: [
          'No analytics or audience-measurement tool is currently integrated, and this demo does not claim to use analytics cookies. Update this policy and obtain any required consent before adding such a service.',
        ],
      },
      {
        title: 'Preference cookies',
        paragraphs: [
          'No preference cookies are currently set by the site. If preferences or a consent manager are added later, list the technologies used, their purpose and expiry here.',
        ],
      },
      {
        title: 'Third-party cookies and resources',
        paragraphs: [
          'Google Fonts and Pexels image assets are requested from their respective providers. These requests are not described as analytics; consult the providers’ current terms for information about their own technologies and data practices.',
        ],
      },
      {
        title: 'Managing cookies',
        paragraphs: [
          'Visitors can review browser settings to block or remove cookies and other site data. Blocking third-party resources may affect font or image presentation. If consent controls are introduced, explain how to revisit or change those choices here.',
        ],
      },
    ],
  },
};

